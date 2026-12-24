import SwiftUI

/// The `.allTasks` card: a heading with a count, one progress bar, and every
/// task in order. The next one has a Start (or Continue) button.
struct SetupChecklistFullCard<HideButton: View>: View {
    let checklist: SetupChecklist
    let title: Text?
    let eyebrow: Text?
    let onSelect: (SetupChecklistItem) -> Void
    let onShowAll: (() -> Void)?
    let hideButton: HideButton?
    @Environment(\.coachMarkTheme) private var theme
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            header
            progressBar
            ForEach(checklist.items) { row($0) }
            if let onShowAll {
                CoachMarkTextButton(title: Text("onboarding.checklist.seeAll \(checklist.count)", bundle: .module),
                                    color: accent, identifier: "setupChecklist.showAll", action: onShowAll)
                    .padding(.leading, -8)
                    .padding(.vertical, -8)
            }
        }
        .padding(20)
        .onboardingCard(theme, cornerRadius: 28, castsShadow: false)
        .accessibilityElement(children: .contain)
    }

    private var accent: Color { theme.resolvedAccent }

    private var header: some View {
        HStack(alignment: .top, spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                (eyebrow ?? Text("onboarding.checklist.getStarted", bundle: .module))
                    .font(.caption.weight(.bold))
                    .tracking(0.8)
                    .textCase(.uppercase)
                    .foregroundStyle(accent)
                (title ?? Text("onboarding.checklist.title", bundle: .module))
                    .font(.title2.weight(.bold))
                    .foregroundStyle(.primary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 0)
            Text("onboarding.checklist.count \(checklist.doneCount) \(checklist.count)", bundle: .module)
                .font(.footnote.weight(.semibold))
                .monospacedDigit()
                .foregroundStyle(theme.secondaryStyle)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(Capsule().fill(Color(uiColor: .systemGray5)))
                .accessibilityLabel(Text("onboarding.checklist.progress \(checklist.doneCount) \(checklist.count)",
                                         bundle: .module))
            if let hideButton {
                // The 44 pt target keeps its size without making the header taller.
                hideButton.padding(.vertical, -8)
            }
        }
    }

    /// The count above says the same, so this is hidden from VoiceOver.
    private var progressBar: some View {
        GeometryReader { proxy in
            ZStack(alignment: .leading) {
                Capsule().fill(theme.secondaryStyle.opacity(0.16))
                Capsule().fill(accent).frame(width: proxy.size.width * checklist.progress)
            }
        }
        .frame(height: 6)
        .accessibilityHidden(true)
    }

    private func row(_ item: SetupChecklistItem) -> some View {
        let isNext = item.id == checklist.nextItem?.id
        let isLocked = checklist.isLocked(item)
        let isQuiet = !isNext && !item.isDone && !item.isStarted
        // At accessibility sizes the button goes under the words, not beside them.
        let layout = typeSize.isAccessibilitySize ? AnyLayout(VStackLayout(alignment: .leading, spacing: 12))
                                                  : AnyLayout(HStackLayout(spacing: 8))
        return HStack(spacing: 14) {
            SetupChecklistStatusMark(item: item, isNext: isNext, isLocked: isLocked)
            layout {
                VStack(alignment: .leading, spacing: 2) {
                    item.title
                        .font(.callout.weight(.semibold))
                        .foregroundStyle(isQuiet ? theme.secondaryStyle : AnyShapeStyle(.primary))
                    if let line = isLocked ? item.lockedNote ?? item.detail : item.detail {
                        line.font(.footnote).foregroundStyle(theme.secondaryStyle)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: .leading)
                .accessibilityElement(children: .combine)
                .accessibilityValue(status(of: item, isLocked: isLocked))
                if isNext { startButton(item) }
            }
        }
    }

    private func status(of item: SetupChecklistItem, isLocked: Bool) -> Text {
        if item.isDone {
            return item.isSkipped ? Text("onboarding.checklist.skipped", bundle: .module)
                                  : Text("coachMark.done", bundle: .module)
        }
        if isLocked { return Text("onboarding.locked", bundle: .module) }
        return item.isStarted ? Text("onboarding.checklist.inProgress", bundle: .module) : Text(verbatim: "")
    }

    private func startButton(_ item: SetupChecklistItem) -> some View {
        Button { onSelect(item) } label: {
            Text(item.isStarted ? LocalizedStringKey("onboarding.checklist.continueButton")
                                : LocalizedStringKey("onboarding.checklist.start"), bundle: .module)
                .font(.subheadline.weight(.semibold))
                .foregroundStyle(theme.primaryLabel)
                .padding(.horizontal, 18)
                .padding(.vertical, 9)
                .background(Capsule().fill(theme.primaryFill))
                // Taller to the touch than it looks.
                .padding(.vertical, 5)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .padding(.vertical, -5)
        .accessibilityIdentifier("setupChecklist.next")
    }
}

/// The circle at the start of a row: ticked, passed over, locked, begun or open.
private struct SetupChecklistStatusMark: View {
    let item: SetupChecklistItem
    /// The next task's circle takes the accent; later ones stay neutral.
    let isNext: Bool
    let isLocked: Bool
    @Environment(\.coachMarkTheme) private var theme
    @ScaledMetric(relativeTo: .body) private var diameter: CGFloat = 26

    var body: some View {
        let accent = theme.resolvedAccent
        let lineWidth = max(1.5, diameter / 13)
        ZStack {
            if item.isDone {
                Circle().fill(item.isSkipped ? AnyShapeStyle(theme.secondaryStyle.opacity(0.35)) : AnyShapeStyle(theme.done ?? accent))
                glyph(item.isSkipped ? "minus" : "checkmark").foregroundStyle(.white)
            } else if isLocked {
                Circle().fill(theme.secondaryStyle.opacity(0.16))
                glyph("lock.fill").foregroundStyle(theme.secondaryStyle)
            } else if item.isStarted {
                Circle().strokeBorder(accent, lineWidth: lineWidth)
            } else {
                Circle().strokeBorder(isNext ? AnyShapeStyle(accent) : AnyShapeStyle(theme.secondaryStyle.opacity(0.55)),
                                      style: StrokeStyle(lineWidth: lineWidth, dash: [diameter / 7, diameter / 9]))
            }
        }
        .frame(width: diameter, height: diameter)
        .accessibilityHidden(true)
    }

    private func glyph(_ name: String) -> some View {
        Image(systemName: name).font(.system(size: diameter * 0.44, weight: .bold))
    }
}
