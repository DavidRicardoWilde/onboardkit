import SwiftUI

/// The default: the screen dims, a ring lights the control, and a card beside
/// it carries an eyebrow, title, message, step dots and Next. Skip tour
/// floats on the dim. Best for first-run tours of two or three stops.
public struct SpotlightCardCoachMarkStyle: CoachMarkStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        SpotlightCardView(configuration: configuration)
    }
}

extension CoachMarkStyle where Self == SpotlightCardCoachMarkStyle {
    /// The dimmed spotlight with a card beside the control. The default.
    public static var spotlightCard: SpotlightCardCoachMarkStyle { SpotlightCardCoachMarkStyle() }
}

private struct SpotlightCardView: View {
    let configuration: CoachMarkStyleConfiguration
    @Environment(\.coachMarkTheme) private var theme
    @Environment(\.colorSchemeContrast) private var contrast
    /// The height measured for each step, so one left over from the previous
    /// step is never used for the next.
    @State private var measuredCardHeight = CoachMarkCardMeasurement()
    private var cardHeight: CGFloat { measuredCardHeight.height(forStep: configuration.index) }
    @State private var skipSize = CGSize(width: 96, height: 36)

    private let metrics = CoachMarkLayout.Metrics()

    var body: some View {
        if let layout = CoachMarkLayout(
            target: configuration.target, container: configuration.container, safeArea: configuration.safeArea,
            cardHeight: cardHeight, shape: configuration.step.shape,
            skipSize: configuration.showsSkip ? skipSize : nil, metrics: metrics
        ) {
            scene(layout)
        }
    }

    @ViewBuilder
    private func scene(_ layout: CoachMarkLayout) -> some View {
        let measured = cardHeight > 0
        CoachMarkDim(color: contrast == .increased ? theme.deepDim : theme.dim,
                     spot: layout.spotFrame, cornerRadius: layout.spotCornerRadius,
                     onTap: configuration.tapOutside)
        CoachMarkRing(spot: layout.spotFrame, cornerRadius: layout.spotCornerRadius,
                      color: theme.ring, width: theme.ringWidth)
        Color.clear
            .coachMarkArrow(layout, size: metrics.arrowSize, color: theme.surface)
            .opacity(measured ? 1 : 0)
        SpotlightCard(configuration: configuration)
            .environment(\.layoutDirection, configuration.contentLayoutDirection)
            .frame(width: layout.cardFrame.width)
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: {
                    measuredCardHeight.record($0, forStep: configuration.index)
                }
            // Outside the measuring modifier, so each step is measured afresh even
            // when it is the same size as the last.
            .id(configuration.index)
            .offset(x: layout.cardFrame.minX, y: layout.cardFrame.minY)
            // Hidden for the one pass before its height is known, so it never
            // flashes on the wrong side of the control.
            .opacity(measured ? 1 : 0)
        if let skipFrame = layout.skipFrame {
            Button(action: configuration.skip) {
                Text("coachMark.skipTour", bundle: .module)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 14)
                    .frame(minHeight: 36)
                    // Nearly opaque, so page text under the dim doesn't show
                    // through and look cut by the pill.
                    .background {
                        Capsule().fill(Color(red: 52 / 255, green: 44 / 255, blue: 68 / 255).opacity(0.96))
                            .overlay(Capsule().strokeBorder(Color.white.opacity(0.35), lineWidth: 1))
                    }
                    .contentShape(Capsule())
            }
            .buttonStyle(.plain)
            .environment(\.layoutDirection, configuration.contentLayoutDirection)
            .fixedSize()
            .onGeometryChange(for: CGSize.self) { $0.size } action: { skipSize = $0 }
            .offset(x: skipFrame.minX, y: skipFrame.minY)
            .opacity(measured ? 1 : 0)
            .accessibilityIdentifier("coachMark.skip")
        }
    }
}

/// The card: eyebrow and step dots, title, message, then Back, the step's
/// own action and Next.
private struct SpotlightCard: View {
    let configuration: CoachMarkStyleConfiguration
    @Environment(\.coachMarkTheme) private var theme

    var body: some View {
        let step = configuration.step
        VStack(alignment: .leading, spacing: 14) {
            if step.eyebrow != nil || configuration.isTour {
                HStack(alignment: .center) {
                    step.eyebrow?
                        .font(.caption.weight(.bold))
                        .textCase(.uppercase)
                        .tracking(0.72)
                        .foregroundStyle(configuration.accent)
                    Spacer(minLength: 8)
                    if configuration.isTour { CoachMarkStepDots(configuration: configuration) }
                }
            }
            step.title
                .font(.title3.weight(.bold))
                .foregroundStyle(.primary)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            step.message
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .lineSpacing(3)
                .fixedSize(horizontal: false, vertical: true)
            buttons
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(20)
        .background(theme.surface)
        .coachMarkAutoDismissBar(configuration, color: configuration.accent)
        .clipShape(RoundedRectangle(cornerRadius: theme.cornerRadius, style: .continuous))
        .background(
            RoundedRectangle(cornerRadius: theme.cornerRadius, style: .continuous)
                .fill(theme.surface)
                .shadow(color: .black.opacity(0.25), radius: 25, y: 20)
        )
        .accessibilityElement(children: .contain)
    }

    private var buttons: some View {
        HStack(spacing: 10) {
            if configuration.canGoBack {
                CoachMarkTextButton(title: Text("coachMark.back", bundle: .module), identifier: "coachMark.back",
                                    action: configuration.back)
            }
            if let action = configuration.step.action {
                CoachMarkActionButton(action: action, configuration: configuration,
                                      fill: theme.primaryFill, label: theme.primaryLabel)
                CoachMarkPrimaryButton(configuration: configuration, fill: Color.primary.opacity(0.08),
                                       label: .primary, expands: false)
                    .fixedSize(horizontal: true, vertical: false)
            } else {
                CoachMarkPrimaryButton(configuration: configuration, fill: theme.primaryFill,
                                       label: theme.primaryLabel)
            }
        }
    }
}
