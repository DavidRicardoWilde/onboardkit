import CoreGraphics

/// Where a coach mark draws its spotlight, card, arrow and Skip tour button,
/// worked out from the target's frame and the screen it is on.
///
/// Pure geometry with no UIKit or SwiftUI, so custom styles can reuse it and
/// every placement rule can be unit tested. Android's `CoachMarkLayout.kt`
/// follows the same rules with the same numbers.
///
/// All frames share one coordinate space: the full-screen overlay's, which is
/// the screen's. The spotlight sits just outside the target. The card goes
/// under it when it fits between the target and the bottom safe area, else
/// over it, else on the side with more room; it never leaves the safe area,
/// and the arrow sits on the card's edge under (or over) the target's centre,
/// clear of the card's corners. Skip tour sits in the top left corner
/// unless that covers the spotlight or the card, then in the top right
/// corner, and only when both are taken on the far side of the card, where
/// it would sit on the page's content.
public struct CoachMarkLayout: Equatable, Sendable {
    public struct Insets: Equatable, Sendable {
        public var top: CGFloat
        public var leading: CGFloat
        public var bottom: CGFloat
        public var trailing: CGFloat

        public init(top: CGFloat = 0, leading: CGFloat = 0, bottom: CGFloat = 0, trailing: CGFloat = 0) {
            self.top = top
            self.leading = leading
            self.bottom = bottom
            self.trailing = trailing
        }
    }

    public enum Edge: Equatable, Sendable {
        /// The card is under the target: the arrow sits on its top edge.
        case below
        /// The card is over the target: the arrow sits on its bottom edge.
        case above
    }

    /// Spacing, in points. The defaults are the spotlight card's.
    public struct Metrics: Equatable, Sendable {
        public var gutter: CGFloat = 20
        public var maxCardWidth: CGFloat = 360
        public var spotPadding: CGFloat = 8
        public var gap: CGFloat = 14
        public var arrowSize = CGSize(width: 16, height: 8)
        /// Keeps the arrow clear of the card's rounded corners.
        public var arrowInset: CGFloat = 28
        public var skipTop: CGFloat = 4
        public var skipSpacing: CGFloat = 12

        public init() {}
    }

    public let spotFrame: CGRect
    public let spotCornerRadius: CGFloat
    public let cardFrame: CGRect
    public let edge: Edge
    /// Centre of the arrow's base, on the card's edge.
    public let arrowBase: CGPoint
    public let skipFrame: CGRect?

    /// The card's width before its height is known.
    public static func cardWidth(container: CGSize, safeArea: Insets, metrics: Metrics = Metrics()) -> CGFloat {
        let room = container.width - safeArea.leading - safeArea.trailing - metrics.gutter * 2
        return max(0, min(metrics.maxCardWidth, room))
    }

    /// Nil when the target is empty or not on screen, so a coach mark never
    /// dims the screen with nothing to point at. Pass `skipSize` to place a
    /// Skip tour button, and `preferredEdge` to try one side first.
    public init?(
        target: CGRect,
        container: CGSize,
        safeArea: Insets,
        cardHeight: CGFloat,
        shape: CoachMarkSpotShape = .circle,
        preferredEdge: Edge = .below,
        skipSize: CGSize? = nil,
        metrics: Metrics = Metrics()
    ) {
        let screen = CGRect(origin: .zero, size: container)
        guard !target.isNull, !target.isInfinite, !target.isEmpty,
              container.width > 0, container.height > 0,
              screen.contains(CGPoint(x: target.midX, y: target.midY))
        else { return nil }

        let spot = Self.spotFrame(for: target, shape: shape, padding: metrics.spotPadding)
        spotFrame = spot
        spotCornerRadius = Self.cornerRadius(of: spot, shape: shape, padding: metrics.spotPadding)

        let width = Self.cardWidth(container: container, safeArea: safeArea, metrics: metrics)
        let minX = safeArea.leading + metrics.gutter
        let maxX = container.width - safeArea.trailing - metrics.gutter - width
        let x = Self.clamp(target.midX - width / 2, minX, max(minX, maxX))

        let reach = metrics.gap + metrics.arrowSize.height
        let lowest = container.height - safeArea.bottom - metrics.gutter
        let highest = safeArea.top + metrics.gutter
        let belowY = spot.maxY + reach
        let aboveY = spot.minY - reach - cardHeight
        let fitsBelow = belowY + cardHeight <= lowest
        let fitsAbove = aboveY >= highest

        let roomier: Edge = lowest - spot.maxY >= spot.minY - highest ? .below : .above
        let side: Edge
        switch preferredEdge {
        case .below: side = fitsBelow ? .below : fitsAbove ? .above : roomier
        case .above: side = fitsAbove ? .above : fitsBelow ? .below : roomier
        }
        let preferredY = side == .below ? belowY : aboveY
        let y = Self.clamp(preferredY, highest, max(highest, lowest - cardHeight))
        edge = side
        let card = CGRect(x: x, y: y, width: width, height: cardHeight)
        cardFrame = card

        let arrowX = Self.clamp(
            target.midX,
            card.minX + metrics.arrowInset,
            max(card.minX + metrics.arrowInset, card.maxX - metrics.arrowInset)
        )
        arrowBase = CGPoint(x: arrowX, y: side == .below ? card.minY : card.maxY)

        skipFrame = skipSize.map { size in
            let top = safeArea.top + metrics.skipTop
            let corners = [
                CGRect(origin: CGPoint(x: safeArea.leading + metrics.gutter, y: top), size: size),
                CGRect(origin: CGPoint(x: container.width - safeArea.trailing - metrics.gutter - size.width, y: top),
                       size: size)
            ]
            let spotZone = spot.insetBy(dx: -metrics.skipSpacing, dy: -metrics.skipSpacing)
            if let corner = corners.first(where: { !$0.intersects(spotZone) && !$0.intersects(card) }) {
                return corner
            }
            let beyond = side == .below ? card.maxY + metrics.skipSpacing
                                        : card.minY - metrics.skipSpacing - size.height
            let maxY = max(safeArea.top, container.height - safeArea.bottom - size.height)
            return CGRect(origin: CGPoint(x: card.minX, y: Self.clamp(beyond, safeArea.top, maxY)), size: size)
        }
    }

    /// The spotlight's frame around a target, for styles that draw only the spotlight.
    public static func spotFrame(for target: CGRect, shape: CoachMarkSpotShape, padding: CGFloat = 8) -> CGRect {
        switch shape {
        case .circle:
            let diameter = max(target.width, target.height) + padding
            return CGRect(x: target.midX - diameter / 2, y: target.midY - diameter / 2,
                          width: diameter, height: diameter)
        case .capsule, .roundedRect:
            return target.insetBy(dx: -padding / 2, dy: -padding / 2)
        }
    }

    /// The spotlight's corner radius for a frame made by `spotFrame(for:shape:padding:)`.
    public static func cornerRadius(of spot: CGRect, shape: CoachMarkSpotShape, padding: CGFloat = 8) -> CGFloat {
        switch shape {
        case .circle: spot.width / 2
        case .capsule: min(spot.width, spot.height) / 2
        case .roundedRect(let radius): radius + padding / 2
        }
    }

    private static func clamp(_ value: CGFloat, _ lower: CGFloat, _ upper: CGFloat) -> CGFloat {
        min(max(value, lower), upper)
    }
}

/// A card's measured height, kept with the step it was measured for.
///
/// A step never borrows another's height: its card stays hidden until it has
/// been measured itself, then shows. Resetting the height to zero when the
/// step changed instead raced with the measurement: when the reset landed
/// after the new card had reported its height, and that height didn't change
/// again, the card stayed hidden and the step showed only the dim and the
/// ring.
struct CoachMarkCardMeasurement: Equatable {
    private(set) var step = -1
    private(set) var height: CGFloat = 0

    /// The card's height for `step`, or 0 while that step's card hasn't been measured.
    func height(forStep step: Int) -> CGFloat {
        step == self.step ? height : 0
    }

    mutating func record(_ height: CGFloat, forStep step: Int) {
        self.step = step
        self.height = height
    }
}
