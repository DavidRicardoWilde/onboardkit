import SwiftUI

/// The ring stays on the control while the explanation moves into a sheet at
/// the bottom of the screen, at thumb height, with segmented progress. When
/// the control is low on the screen the sheet comes from the top instead.
/// Best for steps with more to say, or one-handed use on large phones.
public struct SheetCoachMarkStyle: CoachMarkStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        SheetView(configuration: configuration)
    }
}

extension CoachMarkStyle where Self == SheetCoachMarkStyle {
    /// A ring on the control and the explanation in a sheet.
    public static var sheet: SheetCoachMarkStyle { SheetCoachMarkStyle() }
}

private struct SheetView: View {
    let configuration: CoachMarkStyleConfiguration
    @Environment(\.coachMarkTheme) private var theme
    /// The height measured for each step, so one left over from the previous
    /// step is never used for the next.
    @State private var measuredHeight = CoachMarkCardMeasurement()
    private var height: CGFloat { measuredHeight.height(forStep: configuration.index) }

    private let radius: CGFloat = 28
    private let maxWidth: CGFloat = 560

    var body: some View {
        let spot = CoachMarkLayout.spotFrame(for: configuration.target, shape: configuration.step.shape)
        let spotRadius = CoachMarkLayout.cornerRadius(of: spot, shape: configuration.step.shape)
        let container = configuration.container
        // From the top only when a bottom sheet would cover the control.
        let fromTop = height > 0 && spot.maxY + 16 > container.height - height
        let width = min(container.width, maxWidth)
        let measured = height > 0

        CoachMarkDim(color: theme.dim.opacity(0.75), spot: spot, cornerRadius: spotRadius,
                     onTap: configuration.tapOutside)
        CoachMarkRing(spot: spot, cornerRadius: spotRadius, color: theme.ring, width: theme.ringWidth)
        sheet(fromTop: fromTop)
            .environment(\.layoutDirection, configuration.contentLayoutDirection)
            .frame(width: width)
            .fixedSize(horizontal: false, vertical: true)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: {
                    measuredHeight.record($0, forStep: configuration.index)
                }
            // Outside the measuring modifier, so each step is measured afresh even
            // when it is the same size as the last.
            .id(configuration.index)
            .offset(x: (container.width - width) / 2, y: fromTop ? 0 : container.height - height)
            .opacity(measured ? 1 : 0)
    }

    private func sheet(fromTop: Bool) -> some View {
        let step = configuration.step
        let shape = UnevenRoundedRectangle(
            topLeadingRadius: fromTop ? 0 : radius, bottomLeadingRadius: fromTop ? radius : 0,
            bottomTrailingRadius: fromTop ? radius : 0, topTrailingRadius: fromTop ? 0 : radius,
            style: .continuous
        )
        return VStack(alignment: .leading, spacing: 14) {
            Capsule()
                .fill(Color.primary.opacity(0.18))
                .frame(width: 36, height: 5)
                .frame(maxWidth: .infinity)
                .accessibilityHidden(true)
            if configuration.isTour { CoachMarkSegments(configuration: configuration) }
            step.eyebrow?
                .font(.caption.weight(.bold))
                .textCase(.uppercase)
                .tracking(0.72)
                .foregroundStyle(configuration.accent)
            step.title
                .font(.title2.weight(.bold))
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityAddTraits(.isHeader)
            step.message
                .font(.body)
                .foregroundStyle(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            VStack(spacing: 6) {
                if let action = step.action {
                    CoachMarkActionButton(action: action, configuration: configuration,
                                          fill: theme.primaryFill, label: theme.primaryLabel)
                    CoachMarkPrimaryButton(configuration: configuration, fill: Color.primary.opacity(0.08),
                                           label: .primary)
                } else {
                    CoachMarkPrimaryButton(configuration: configuration, fill: theme.primaryFill,
                                           label: theme.primaryLabel)
                }
                HStack {
                    if configuration.canGoBack {
                        CoachMarkTextButton(title: Text("coachMark.back", bundle: .module), identifier: "coachMark.back",
                                            action: configuration.back)
                    }
                    Spacer(minLength: 0)
                    if configuration.showsSkip {
                        CoachMarkTextButton(title: Text("coachMark.skipTour", bundle: .module),
                                            identifier: "coachMark.skip", action: configuration.skip)
                    }
                }
            }
            .padding(.top, 4)
        }
        .padding(.horizontal, 24)
        .padding(.top, fromTop ? configuration.safeArea.top + 8 : 10)
        .padding(.bottom, fromTop ? 16 : max(configuration.safeArea.bottom, 16))
        .background(theme.surface)
        .coachMarkAutoDismissBar(configuration, color: configuration.accent)
        .clipShape(shape)
        .shadow(color: .black.opacity(0.2), radius: 24, y: fromTop ? 10 : -10)
        .accessibilityElement(children: .contain)
    }
}
