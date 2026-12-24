import SwiftUI

/// How `SetupChecklistCard` lays out a checklist in progress.
public enum SetupChecklistCardStyle: Sendable {
    /// Compact: progress and the next task only. The default.
    case nextTask
    /// Every task in order, with a Start button on the next one.
    case allTasks
}

/// The setup checklist as a card on a home screen: progress, the next task,
/// and a way to see them all. When every task is done it thanks the person
/// once, then disappears.
///
/// ```swift
/// SetupChecklistCard(setup) { item in
///     open(item.id)
/// } onShowAll: {
///     showsSetupSheet = true
/// }
/// ```
///
/// Pass `style: .allTasks` to list every task on the card instead of only
/// the next one.
///
/// The card draws nothing when the checklist is hidden or finished, so it can
/// sit in a `VStack` or a `List` section unconditionally.
public struct SetupChecklistCard: View {
    private let checklist: SetupChecklist
    private let title: Text?
    private let completionTitle: Text?
    private let completionMessage: Text?
    private let onSelect: (SetupChecklistItem) -> Void
    private let onShowAll: (() -> Void)?
    private let allowsHiding: Bool
    private let style: SetupChecklistCardStyle
    private let eyebrow: Text?
    @Environment(\.coachMarkTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    /// - Parameters:
    ///   - title: The card's heading; "Finish setting up" if nil.
    ///   - completionTitle: The thank-you heading; "You're all set" if nil.
    ///   - completionMessage: A line under the thank-you heading. Optional.
    ///   - onSelect: Opens the screen that does a task.
    ///   - onShowAll: Opens the full list, usually `SetupChecklistList` in a sheet.
    ///     Without it the card has no "See all" button.
    ///   - allowsHiding: Whether the card has a close button that hides it for
    ///     good. Turn it off when setup must be finished, or when the app decides
    ///     itself when the card shows.
    ///   - style: The next task only, or every task.
    ///   - eyebrow: The small line over the heading in `.allTasks`; "Get started" if nil.
    ///     `.nextTask` shows the done count there.
    public init(
        _ checklist: SetupChecklist,
        title: LocalizedStringKey? = nil,
        completionTitle: LocalizedStringKey? = nil,
        completionMessage: LocalizedStringKey? = nil,
        allowsHiding: Bool = true,
        style: SetupChecklistCardStyle = .nextTask,
        eyebrow: LocalizedStringKey? = nil,
        onSelect: @escaping (SetupChecklistItem) -> Void,
        onShowAll: (() -> Void)? = nil
    ) {
        self.allowsHiding = allowsHiding
        self.style = style
        self.eyebrow = eyebrow.map { Text($0) }
        self.checklist = checklist
        self.title = title.map { Text($0) }
        self.completionTitle = completionTitle.map { Text($0) }
        self.completionMessage = completionMessage.map { Text($0) }
        self.onSelect = onSelect
        self.onShowAll = onShowAll
    }

    public var body: some View {
        Group {
            switch checklist.cardState {
            case .active:
                switch style {
                case .nextTask: progressCard
                case .allTasks:
                    SetupChecklistFullCard(checklist: checklist, title: title, eyebrow: eyebrow, onSelect: onSelect,
                                           onShowAll: onShowAll, hideButton: allowsHiding ? hideButton : nil)
                        .transition(.opacity)
                }
            case .complete: completeCard
            case .hidden: EmptyView()
            }
        }
        .animation(reduceMotion ? nil : .snappy, value: checklist.cardState)
    }

    private var accent: Color { theme.resolvedAccent }

    private var progressCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("onboarding.checklist.progress \(checklist.doneCount) \(checklist.count)", bundle: .module)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(accent)
                    (title ?? Text("onboarding.checklist.title", bundle: .module))
                        .font(.title3.weight(.bold))
                        .accessibilityAddTraits(.isHeader)
                }
                Spacer(minLength: 8)
                if allowsHiding { hideButton }
            }
            SetupChecklistProgressBar(checklist: checklist, accent: accent)
            if let next = checklist.nextItem {
                Button { onSelect(next) } label: {
                    HStack(spacing: 12) {
                        OnboardingIconTile(systemImage: next.systemImage ?? "circle.dashed", accent: accent)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(next.isStarted ? LocalizedStringKey("onboarding.checklist.continue")
                                                : LocalizedStringKey("onboarding.checklist.nextUp"),
                                 bundle: .module)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(theme.secondaryStyle)
                            next.title
                                .font(.body.weight(.semibold))
                                .foregroundStyle(.primary)
                            if let detail = next.detail {
                                detail.font(.subheadline).foregroundStyle(theme.secondaryStyle)
                            }
                        }
                        .multilineTextAlignment(.leading)
                        Spacer(minLength: 8)
                        Image(systemName: "chevron.forward")
                            .font(.footnote.weight(.bold))
                            .foregroundStyle(.tertiary)
                            .accessibilityHidden(true)
                    }
                    .padding(12)
                    .background(accent.opacity(0.08), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("setupChecklist.next")
            }
            if let onShowAll {
                CoachMarkTextButton(title: Text("onboarding.checklist.seeAll \(checklist.count)", bundle: .module),
                                    color: accent, identifier: "setupChecklist.showAll", action: onShowAll)
                    .padding(.leading, -8)
                    .padding(.vertical, -8)
            }
        }
        .padding(18)
        .onboardingCard(theme)
        .accessibilityElement(children: .contain)
        .transition(.opacity)
    }

    private var hideButton: some View {
        Button(action: checklist.hide) {
            Image(systemName: "xmark")
                .font(.footnote.weight(.bold))
                .foregroundStyle(theme.secondaryStyle)
                .frame(width: 30, height: 30)
                .background(Color.primary.opacity(0.06), in: Circle())
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .padding(.trailing, -8)
        .accessibilityLabel(Text("onboarding.checklist.hide", bundle: .module))
        .accessibilityIdentifier("setupChecklist.hide")
    }

    private var completeCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 12) {
                Image(systemName: "checkmark")
                    .font(.headline.weight(.bold))
                    .foregroundStyle(.white)
                    .frame(width: 40, height: 40)
                    .background(accent, in: Circle())
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 2) {
                    (completionTitle ?? Text("onboarding.checklist.allSet", bundle: .module))
                        .font(.title3.weight(.bold))
                        .accessibilityAddTraits(.isHeader)
                    if let completionMessage {
                        completionMessage.font(.subheadline).foregroundStyle(theme.secondaryStyle)
                    }
                }
            }
            VStack(alignment: .leading, spacing: 6) {
                ForEach(checklist.items) { item in
                    Label {
                        item.title.font(.subheadline)
                    } icon: {
                        Image(systemName: "checkmark.circle.fill").foregroundStyle(accent)
                    }
                }
            }
            OnboardingPrimaryButton(title: Text("coachMark.gotIt", bundle: .module),
                                    identifier: "setupChecklist.acknowledge",
                                    action: checklist.acknowledgeCompletion)
        }
        .padding(18)
        .onboardingCard(theme)
        .accessibilityElement(children: .contain)
        .sensoryFeedback(.success, trigger: checklist.cardState) { _, new in new == .complete }
        .transition(reduceMotion ? .opacity : .opacity.combined(with: .scale(scale: 0.97)))
    }
}

/// One segment per task, filled for the tasks that are done.
struct SetupChecklistProgressBar: View {
    let checklist: SetupChecklist
    let accent: Color

    var body: some View {
        HStack(spacing: 4) {
            ForEach(checklist.items) { item in
                Capsule()
                    .fill(item.isDone ? accent : Color.primary.opacity(0.12))
                    .frame(height: 6)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("onboarding.checklist.progress \(checklist.doneCount) \(checklist.count)",
                                 bundle: .module))
    }
}
