import SwiftUI

/// A deep dim with a soft-edged hole shaped to the target, and the
/// explanation set straight on the dark in large white type. Best for
/// explaining a region, a card or a row rather than one button.
public struct CutoutCoachMarkStyle: CoachMarkStyle {
    /// How soft the hole's edge is, in points.
    public var feather: CGFloat

    public init(feather: CGFloat = 10) {
        self.feather = feather
    }

    public func makeBody(configuration: Configuration) -> some View {
        CutoutView(configuration: configuration, feather: feather)
    }
}

extension CoachMarkStyle where Self == CutoutCoachMarkStyle {
    /// A soft-edged hole in a deep dim, with the text on the dark.
    public static var cutout: CutoutCoachMarkStyle { CutoutCoachMarkStyle() }
}

private struct CutoutView: View {
    let configuration: CoachMarkStyleConfiguration
    let feather: CGFloat
    @Environment(\.coachMarkTheme) private var theme
    /// The height measured for each step, so one left over from the previous
    /// step is never used for the next.
    @State private var measuredHeight = CoachMarkCardMeasurement()
    private var height: CGFloat { measuredHeight.height(forStep: configuration.index) }

    private var metrics: CoachMarkLayout.Metrics {
        var metrics = CoachMarkLayout.Metrics()
        metrics.gutter = 24
        metrics.maxCardWidth = 420
        metrics.spotPadding = 12
        metrics.gap = 28
        metrics.arrowSize = .zero
        return metrics
    }

    var body: some View {
        if let layout = CoachMarkLayout(
            target: configuration.target, container: configuration.container, safeArea: configuration.safeArea,
            cardHeight: height, shape: configuration.step.shape, metrics: metrics
        ) {
            let measured = height > 0
            CoachMarkDim(color: theme.deepDim, spot: layout.spotFrame, cornerRadius: layout.spotCornerRadius,
                         feather: feather, onTap: configuration.tapOutside)
            leader(layout)
                .opacity(measured ? 1 : 0)
            text
                .environment(\.layoutDirection, configuration.contentLayoutDirection)
                .frame(width: layout.cardFrame.width)
                .fixedSize(horizontal: false, vertical: true)
                .onGeometryChange(for: CGFloat.self) { $0.size.height } action: {
                    measuredHeight.record($0, forStep: configuration.index)
                }
                // Outside the measuring modifier, so each step is measured afresh even
                // when it is the same size as the last.
                .id(configuration.index)
                .offset(x: layout.cardFrame.minX, y: layout.cardFrame.minY)
                .opacity(measured ? 1 : 0)
        }
    }

    /// A hairline from the spotlight to the text.
    private func leader(_ layout: CoachMarkLayout) -> some View {
        let top = layout.edge == .below ? layout.spotFrame.maxY + 4 : layout.cardFrame.maxY + 4
        let bottom = layout.edge == .below ? layout.cardFrame.minY - 4 : layout.spotFrame.minY - 4
        let x = min(max(layout.spotFrame.minX + 24, layout.cardFrame.minX + 2), layout.cardFrame.maxX - 2)
        return Rectangle()
            .fill(Color.white.opacity(0.55))
            .frame(width: 1, height: max(0, bottom - top))
            .offset(x: x, y: top)
            .allowsHitTesting(false)
            .accessibilityHidden(true)
    }

    private var text: some View {
        let step = configuration.step
        return VStack(alignment: .leading, spacing: 12) {
            if configuration.isTour {
                configuration.positionText
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.white.opacity(0.7))
            } else if let eyebrow = step.eyebrow {
                eyebrow
                    .font(.footnote.weight(.semibold))
                    .foregroundStyle(.white.opacity(0.7))
            }
            step.title
                .font(.title2.weight(.bold))
                .foregroundStyle(.white)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            step.message
                .font(.body)
                .foregroundStyle(.white.opacity(0.82))
                .fixedSize(horizontal: false, vertical: true)
            if let progress = configuration.autoDismissProgress, configuration.autoDismissIndicator != .hidden {
                CoachMarkAutoDismissBar(progress: progress, color: .white.opacity(0.7))
                    .clipShape(Capsule())
            }
            HStack(spacing: 8) {
                if let action = step.action {
                    Button(action: configuration.runAction) {
                        action.title
                            .font(.body.weight(.semibold))
                            .foregroundStyle(Color(white: 0.1))
                            .padding(.horizontal, 20)
                            .frame(minHeight: 46)
                            .background(Capsule().fill(.white))
                    }
                    .buttonStyle(.plain)
                    .accessibilityIdentifier("coachMark.action")
                }
                CoachMarkPrimaryButton(configuration: configuration,
                                       fill: step.action == nil ? .white : .white.opacity(0.2),
                                       label: step.action == nil ? Color(white: 0.1) : .white,
                                       height: 46, expands: false, waitingLabel: .white)
                    .fixedSize()
                if configuration.canGoBack {
                    CoachMarkTextButton(title: Text("coachMark.back", bundle: .module), color: .white.opacity(0.75),
                                        identifier: "coachMark.back", action: configuration.back)
                }
                Spacer(minLength: 0)
                if configuration.showsSkip {
                    CoachMarkTextButton(title: Text("coachMark.skip", bundle: .module), color: .white.opacity(0.75),
                                        identifier: "coachMark.skip", action: configuration.skip)
                }
            }
            .padding(.top, 6)
        }
        // A soft second layer of dim behind the words, so busy content under
        // the text never competes with it.
        .background {
            RoundedRectangle(cornerRadius: 48, style: .continuous)
                .fill(theme.deepDim)
                .padding(-32)
                .blur(radius: 28)
                .allowsHitTesting(false)
                .accessibilityHidden(true)
        }
        .accessibilityElement(children: .contain)
    }
}
