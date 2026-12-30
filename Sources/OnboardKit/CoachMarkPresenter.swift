import SwiftUI
import UIKit

extension View {
    /// Shows `tour` over everything while it runs.
    ///
    /// It draws in its own window, so it works the same from a sheet, a
    /// popover or a full-screen page, covers the status bar and the sheet's
    /// header, and isn't clipped by the view it is applied to. It follows its
    /// control every frame through scrolling, rotation and sheet animations.
    /// Until a step's control is on screen it shows nothing and blocks no
    /// touches. Between steps, while a step's `prepare` brings its control
    /// into view, a style that blocks the screen keeps it dimmed and
    /// untouchable.
    public func coachMarkTour(_ tour: CoachMarkTour) -> some View {
        modifier(CoachMarkTourModifier(tour: tour))
    }
}

/// Carries the host's environment into the overlay's window, which doesn't inherit it.
private struct CoachMarkTourModifier: ViewModifier {
    let tour: CoachMarkTour
    @Environment(\.coachMarkStyle) private var style
    @Environment(\.coachMarkTheme) private var theme
    @Environment(\.locale) private var locale
    @Environment(\.layoutDirection) private var layoutDirection
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize
    @Environment(\.colorScheme) private var colorScheme

    func body(content: Content) -> some View {
        content.background {
            CoachMarkPresenter(tour: tour, isPresented: tour.isPresented, blocksInteraction: style.blocksInteraction,
                               makeOverlay: makeOverlay)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
    }

    private func makeOverlay() -> AnyView {
        AnyView(
            CoachMarkOverlay(tour: tour, style: style, contentLayoutDirection: layoutDirection)
                .environment(\.coachMarkTheme, theme)
                .environment(\.locale, locale)
                .environment(\.dynamicTypeSize, dynamicTypeSize)
                .environment(\.colorScheme, colorScheme)
        )
    }
}

/// The overlay's content: whatever the style draws for the current step.
struct CoachMarkOverlay: View {
    let tour: CoachMarkTour
    let style: AnyCoachMarkStyle
    let contentLayoutDirection: LayoutDirection
    @Environment(\.coachMarkTheme) private var theme

    var body: some View {
        ZStack(alignment: .topLeading) {
            if tour.showsTarget, let target = tour.target {
                style.makeBody(CoachMarkStyleConfiguration(
                    tour: tour, target: target, accent: tour.step.accent ?? theme.accent ?? .accentColor,
                    contentLayoutDirection: contentLayoutDirection
                ))
            } else if tour.isBetweenSteps, style.blocksInteraction {
                // While the next step's control scrolls into view the page
                // stays dimmed, and a tap on it does nothing.
                theme.dim
                    .contentShape(Rectangle())
                    .onTapGesture {}
                    .accessibilityHidden(true)
            }
        }
        .frame(width: tour.container.width, height: tour.container.height, alignment: .topLeading)
        // Frames are physical screen points, so lay out left to right; styles
        // turn text back to the reader's direction.
        .environment(\.layoutDirection, .leftToRight)
        // Pinned to the window's corner: a fixed frame alone is centred in the
        // room it is given, off by half the difference when insets are uneven.
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .ignoresSafeArea()
        .accessibilityElement(children: .contain)
        .accessibilityAddTraits(style.blocksInteraction ? .isModal : [])
        .accessibilityAction(.escape) { tour.skip() }
        .onChange(of: tour.index) { _, _ in UIAccessibility.post(notification: .screenChanged, argument: nil) }
    }
}

/// Opens and closes the overlay's window as the tour starts and ends.
struct CoachMarkPresenter: UIViewRepresentable {
    let tour: CoachMarkTour
    let isPresented: Bool
    let blocksInteraction: Bool
    let makeOverlay: () -> AnyView

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> UIView {
        let view = UIView()
        view.isUserInteractionEnabled = false
        return view
    }

    func updateUIView(_ view: UIView, context: Context) {
        let coordinator = context.coordinator
        coordinator.tour = tour
        coordinator.wantsPresented = isPresented
        if isPresented {
            // Built on the next turn of the main loop, not inside this view
            // update: an overlay hosting controller created during an update
            // could miss every redraw after its first pass, leaving the card
            // hidden with only the dim and the ring on screen.
            let tour = tour, blocksInteraction = blocksInteraction, makeOverlay = makeOverlay
            Task { @MainActor [weak view] in
                guard let view, coordinator.wantsPresented else { return }
                coordinator.present(from: view, tour: tour, blocksInteraction: blocksInteraction,
                                    makeOverlay: makeOverlay)
            }
        } else {
            coordinator.close()
        }
    }

    static func dismantleUIView(_ view: UIView, coordinator: Coordinator) {
        // Also a tour asked for but not built yet, so it never stays
        // "presented" with nothing on screen to end it.
        coordinator.wantsPresented = false
        coordinator.tour?.cancel()
        coordinator.close()
    }

    @MainActor
    final class Coordinator: NSObject {
        /// The tour last passed in, presented or not.
        var tour: CoachMarkTour?
        /// The latest `isPresented`, so a deferred `present` that lands after
        /// the tour ended does nothing.
        var wantsPresented = false
        private var window: CoachMarkWindow?
        private weak var hostWindow: UIWindow?
        private var displayLink: CADisplayLink?
        private var isRevealed = false
        private var isRetrying = false

        func present(from view: UIView, tour: CoachMarkTour, blocksInteraction: Bool,
                     makeOverlay: @escaping () -> AnyView) {
            guard window == nil else { return }
            // The host's view may not be in its window on the first pass: try
            // once more on the next turn of the main loop.
            guard let host = view.window, let scene = host.windowScene else {
                guard !isRetrying else { return }
                isRetrying = true
                Task { @MainActor [weak self, weak view] in
                    guard let self else { return }
                    self.isRetrying = false
                    guard self.wantsPresented, tour.isPresented else { return }
                    guard let view, view.window != nil else {
                        // Still not on screen: end it unrecorded, so it isn't
                        // left running with nothing drawn and shows next time.
                        tour.cancel()
                        return
                    }
                    self.present(from: view, tour: tour, blocksInteraction: blocksInteraction,
                                 makeOverlay: makeOverlay)
                }
                return
            }
            hostWindow = host
            let window = CoachMarkWindow(windowScene: scene)
            window.tour = tour
            window.blocksInteraction = blocksInteraction
            window.windowLevel = .alert + 1
            window.overrideUserInterfaceStyle = host.overrideUserInterfaceStyle
            window.tintColor = host.tintColor
            window.backgroundColor = .clear
            let controller = Self.makeController(rootView: makeOverlay())
            window.rootViewController = controller
            // Invisible, and letting touches through, until a step shows.
            window.alpha = 0
            window.isHidden = false
            self.window = window
            isRevealed = false
            tick()
            let link = CADisplayLink(target: self, selector: #selector(tick))
            link.add(to: .main, forMode: .common)
            displayLink = link
        }

        /// Hosts the overlay in window coordinates: styles get the safe area as
        /// a value, so SwiftUI must not inset the overlay by it as well.
        static func makeController<Root: View>(rootView: Root) -> UIHostingController<Root> {
            let controller = UIHostingController(rootView: rootView)
            controller.safeAreaRegions = []
            controller.view.backgroundColor = .clear
            return controller
        }

        func close() {
            displayLink?.invalidate()
            displayLink = nil
            guard let window else { return }
            self.window = nil
            let host = hostWindow
            let wasKey = window.isKeyWindow
            UIView.animate(withDuration: 0.2, animations: { window.alpha = 0 }, completion: { _ in
                window.isHidden = true
                window.rootViewController = nil
                if wasKey { host?.makeKey() }
                UIAccessibility.post(notification: .screenChanged, argument: nil)
            })
        }

        @objc private func tick() {
            guard let window, let tour else { return }
            if tour.container != window.bounds.size { tour.container = window.bounds.size }
            let insets = window.safeAreaInsets
            let safeArea = CoachMarkLayout.Insets(top: insets.top, leading: insets.left,
                                                  bottom: insets.bottom, trailing: insets.right)
            if tour.safeArea != safeArea { tour.safeArea = safeArea }
            tour.isAppActive = UIApplication.shared.applicationState == .active
            tour.isVoiceOverRunning = UIAccessibility.isVoiceOverRunning
            let windows = window.windowScene?.windows.sorted { lhs, _ in lhs.isKeyWindow } ?? []
            tour.update(now: Date()) { step in
                CoachMarkTargets.shared.frame(of: step.target, in: window, searching: windows)
            }
            if !isRevealed, tour.phase == .showing { reveal(window) }
        }

        private func reveal(_ window: CoachMarkWindow) {
            isRevealed = true
            if window.blocksInteraction { window.makeKey() }
            let reduceMotion = UIAccessibility.isReduceMotionEnabled
            UIView.animate(withDuration: reduceMotion ? 0.15 : 0.25) { window.alpha = 1 }
            UIAccessibility.post(notification: .screenChanged, argument: nil)
        }
    }
}

/// Lets touches through while there is nothing to point at, and outside the
/// coach mark for styles that don't block the screen. Tells the tour while a
/// finger is down, so auto-dismiss can wait.
private final class CoachMarkWindow: UIWindow {
    weak var tour: CoachMarkTour?
    var blocksInteraction = true

    override func hitTest(_ point: CGPoint, with event: UIEvent?) -> UIView? {
        guard let tour else { return nil }
        // Between steps the page stays untouchable, even where nothing is drawn.
        if blocksInteraction, tour.isBetweenSteps {
            return super.hitTest(point, with: event) ?? rootViewController?.view
        }
        guard tour.showsTarget else { return nil }
        if !blocksInteraction {
            guard let frame = tour.interactiveFrame, frame.contains(point) else { return nil }
        }
        return super.hitTest(point, with: event)
    }

    override func sendEvent(_ event: UIEvent) {
        if event.type == .touches, let touches = event.allTouches {
            tour?.isTouching = touches.contains { $0.phase != .ended && $0.phase != .cancelled }
        }
        super.sendEvent(event)
    }
}
