import SwiftUI

/// Every task of a setup checklist, by section, for a sheet or a settings
/// page. Done tasks are ticked, locked ones say what they wait on, and the
/// rest open their screen.
///
/// ```swift
/// .sheet(isPresented: $showsSetupSheet) {
///     NavigationStack {
///         ScrollView { SetupChecklistList(setup) { item in open(item.id) } }
///             .navigationTitle("Set up")
///     }
/// }
/// ```
public struct SetupChecklistList: View {
    private let checklist: SetupChecklist
    private let showsHideButton: Bool
    private let onSelect: (SetupChecklistItem) -> Void
    @Environment(\.coachMarkTheme) private var theme

    /// - Parameter showsHideButton: Adds "Hide the setup card" at the end.
    public init(
        _ checklist: SetupChecklist,
        showsHideButton: Bool = true,
        onSelect: @escaping (SetupChecklistItem) -> Void
    ) {
        self.checklist = checklist
        self.showsHideButton = showsHideButton
        self.onSelect = onSelect
    }

    public var body: some View {
        let accent = theme.resolvedAccent
        VStack(alignment: .leading, spacing: 22) {
            ForEach(checklist.sections) { section in
                VStack(alignment: .leading, spacing: 8) {
                    if let title = section.title {
                        VStack(alignment: .leading, spacing: 2) {
                            title.font(.headline).accessibilityAddTraits(.isHeader)
                            if let note = section.note {
                                note.font(.subheadline).foregroundStyle(theme.secondaryStyle)
                            }
                        }
                        .padding(.horizontal, 4)
                    }
                    VStack(spacing: 0) {
                        ForEach(Array(section.items.enumerated()), id: \.element.id) { offset, item in
                            if offset > 0 { Divider().padding(.leading, 62) }
                            row(item, accent: accent)
                        }
                    }
                    .onboardingCard(theme, cornerRadius: 18)
                }
            }
            if showsHideButton, !checklist.isHiddenByUser {
                CoachMarkTextButton(title: Text("onboarding.checklist.hide", bundle: .module),
                                    identifier: "setupChecklist.list.hide", action: checklist.hide)
                    .frame(maxWidth: .infinity)
            }
        }
        .padding(16)
    }

    @ViewBuilder
    private func row(_ item: SetupChecklistItem, accent: Color) -> some View {
        let locked = checklist.isLocked(item)
        Button { onSelect(item) } label: {
            HStack(spacing: 12) {
                SetupChecklistMark(isDone: item.isDone, isSkipped: item.isSkipped, isLocked: locked, accent: accent)
                VStack(alignment: .leading, spacing: 2) {
                    item.title
                        .font(.body.weight(.semibold))
                        .foregroundStyle(item.isDone || locked ? theme.secondaryStyle : AnyShapeStyle(.primary))
                        .strikethrough(item.isDone, color: theme.secondaryText ?? .secondary)
                    if locked, let note = item.lockedNote {
                        note.font(.subheadline).foregroundStyle(theme.secondaryStyle)
                    } else if let detail = item.detail {
                        detail.font(.subheadline).foregroundStyle(theme.secondaryStyle)
                    }
                }
                .multilineTextAlignment(.leading)
                Spacer(minLength: 8)
                if item.isDone {
                    doneLabel(item)
                        .font(.caption.weight(.bold))
                        .foregroundStyle(item.isSkipped ? theme.secondaryText ?? .secondary : accent)
                } else if !locked {
                    Image(systemName: "chevron.forward")
                        .font(.footnote.weight(.bold))
                        .foregroundStyle(.tertiary)
                        .accessibilityHidden(true)
                }
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 12)
            .frame(minHeight: 56)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(item.isDone || locked)
        .accessibilityIdentifier("setupChecklist.item.\(item.id)")
        .accessibilityValue(item.isDone ? doneLabel(item)
                                        : locked ? Text("onboarding.locked", bundle: .module) : Text(verbatim: ""))
    }

    private func doneLabel(_ item: SetupChecklistItem) -> Text {
        item.isSkipped ? Text("onboarding.checklist.skipped", bundle: .module) : Text("coachMark.done", bundle: .module)
    }
}

/// The status circle at the start of a row: ticked, passed over, locked or open.
struct SetupChecklistMark: View {
    let isDone: Bool
    let isSkipped: Bool
    let isLocked: Bool
    let accent: Color

    var body: some View {
        ZStack {
            if isDone {
                Circle().fill(isSkipped ? Color.secondary.opacity(0.35) : accent)
                Image(systemName: isSkipped ? "minus" : "checkmark").font(.footnote.weight(.bold)).foregroundStyle(.white)
            } else if isLocked {
                Circle().fill(Color.primary.opacity(0.06))
                Image(systemName: "lock.fill").font(.caption2).foregroundStyle(.secondary)
            } else {
                Circle().strokeBorder(accent.opacity(0.6), style: StrokeStyle(lineWidth: 2, dash: [4, 3]))
            }
        }
        .frame(width: 26, height: 26)
        .padding(.horizontal, 7)
        .accessibilityHidden(true)
    }
}
