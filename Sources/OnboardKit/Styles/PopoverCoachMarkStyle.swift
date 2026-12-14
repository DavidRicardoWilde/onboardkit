import SwiftUI

/// A small bubble pointing at the control, with no dim and nothing blocked.
/// Best for a single hint while the user keeps working, often with
/// auto-dismiss.
public struct PopoverCoachMarkStyle: CoachMarkStyle {
    public init() {}

    public var blocksInteraction: Bool { false }

    public func makeBody(configuration: Configuration) -> some View {
        PopoverView(configuration: configuration)
    }
}

extension CoachMarkStyle where Self == PopoverCoachMarkStyle {
    /// A bubble pointing at the control, with no dim.
    public static var popover: PopoverCoachMarkStyle { PopoverCoachMarkStyle() }
}

private struct PopoverView: View {
    let configuration: CoachMarkStyleConfiguration
    @Environment(\.coachMarkTheme) private var theme
    /// The height measured for each step, so one left over from the previous
    /// step is never used for the next.
    @State private var measuredHeight = CoachMarkCardMeasurement()
    private var height: CGFloat { measuredHeight.height(forStep: configuration.index) }

    private var metrics: CoachMarkLayout.Metrics {
        var metrics = CoachMarkLayout.Metrics()
        metrics.gutter = 16
        metrics.maxCardWidth = 300
        metrics.spotPadding = 0
        metrics.gap = 6
        metrics.arrowSize = CGSize(width: 18, height: 9)
        metrics.arrowInset = 22
        return metrics
    }

    var body: some View {
        if let layout = CoachMarkLayout(
            target: configuration.target, container: configuration.container, safeArea: configuration.safeArea,
            cardHeight: height, shape: configuration.step.shape, metrics: metrics
        ) {
            let measured = height > 0
            Color.clear
                .coachMarkArrow(layout, size: metrics.arrowSize, color: theme.primaryFill)
                .opacity(measured ? 1 : 0)
            bubble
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
                .onChange(of: layout.cardFrame) { _, frame in configuration.setInteractiveFrame(frame) }
                .onAppear { configuration.setInteractiveFrame(layout.cardFrame) }
        }
    }

    private var bubble: some View {
        let step = configuration.step
        return VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                (step.title.bold() + Text(verbatim: " ") + step.message)
                    .font(.subheadline)
                    .fixedSize(horizontal: false, vertical: true)
                    .frame(maxWidth: .infinity, alignment: .leading)
                closeButton
            }
            if configuration.isTour {
                HStack {
                    configuration.positionText
                        .font(.footnote)
                        .opacity(0.7)
                    Spacer()
                    if configuration.canGoBack {
                        CoachMarkTextButton(title: Text("coachMark.back", bundle: .module),
                                            color: theme.primaryLabel.opacity(0.75), identifier: "coachMark.back",
                                            action: configuration.back)
                    }
                    Button(action: configuration.next) {
                        Group {
                            if configuration.canAdvance {
                                configuration.closingTitle
                            } else {
                                Text("coachMark.nextIn \(configuration.dwellRemaining)", bundle: .module)
                            }
                        }
                        .font(.subheadline.weight(.bold))
                        .monospacedDigit()
                        .foregroundStyle(configuration.canAdvance ? configuration.accent : theme.primaryLabel.opacity(0.6))
                        .frame(minHeight: 44)
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
                    .disabled(!configuration.canAdvance)
                    .accessibilityIdentifier("coachMark.next")
                }
            }
        }
        .foregroundStyle(theme.primaryLabel)
        .padding(.leading, 16)
        .padding(.trailing, 10)
        .padding(.vertical, 12)
        .background(theme.primaryFill)
        .coachMarkAutoDismissBar(configuration, color: configuration.accent, drawsRing: true)
        .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
        .shadow(color: .black.opacity(0.22), radius: 18, y: 10)
        .accessibilityElement(children: .contain)
    }

    private var closeButton: some View {
        Button {
            if configuration.isTour { configuration.skip() } else { configuration.tapOutside() }
        } label: {
            ZStack {
                if configuration.autoDismissIndicator == .ring, let progress = configuration.autoDismissProgress {
                    Circle()
                        .trim(from: 0, to: progress)
                        .stroke(configuration.accent, style: StrokeStyle(lineWidth: 2, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .frame(width: 24, height: 24)
                }
                Image(systemName: "xmark")
                    .font(.caption.weight(.bold))
                    .opacity(0.75)
            }
            .frame(width: 32, height: 32)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(Text("coachMark.close", bundle: .module))
        .accessibilityIdentifier("coachMark.close")
    }
}
