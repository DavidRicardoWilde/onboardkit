import Observation
import SwiftUI

/// A short list of setup tasks a person can finish in any order, for people
/// who skipped onboarding or saved it for later.
///
/// Your app owns whether each task is done; the checklist owns the rest:
/// progress, what's next, whether the card was hidden, and thanking the
/// person once when everything is done. Draw it with `SetupChecklistCard`
/// on a home screen and `SetupChecklistList` in a sheet.
///
/// ```swift
/// @State private var setup = SetupChecklist(id: "setup", items: [
///     SetupChecklistItem(id: "baby", title: "Add your baby", systemImage: "person.crop.circle.badge.plus"),
///     SetupChecklistItem(id: "family", title: "Create your family", systemImage: "person.2"),
///     SetupChecklistItem(id: "invite", title: "Invite a caregiver", systemImage: "envelope",
///                        requires: "family", lockedNote: "Needs a family first"),
/// ])
///
/// // Whenever your data changes:
/// setup.setDone("family", hasFamily)
/// ```
@MainActor
@Observable
public final class SetupChecklist {
    /// What the card should show.
    public enum CardState: Equatable, Sendable {
        /// Some tasks are left: the progress card.
        case active
        /// Everything is done and hasn't been acknowledged: the thank-you card.
        case complete
        /// Hidden by the person, or done and acknowledged: draw nothing.
        case hidden
    }

    /// Names the checklist in the store.
    public let id: String
    /// Bump to bring back a card that was hidden or finished, such as when the
    /// person's situation changes and new tasks appear.
    public let version: Int
    public var sections: [SetupChecklistSection]
    @ObservationIgnored public var store: CoachMarkStore

    public private(set) var isHiddenByUser: Bool
    public private(set) var hasAcknowledgedCompletion: Bool

    /// A checklist of one untitled section.
    public convenience init(
        id: String,
        version: Int = 1,
        items: [SetupChecklistItem],
        store: CoachMarkStore = UserDefaultsCoachMarkStore.standard
    ) {
        self.init(id: id, version: version, sections: [SetupChecklistSection(id: "main", items: items)], store: store)
    }

    /// A checklist in sections, such as "Now" and "When your baby arrives".
    public init(
        id: String,
        version: Int = 1,
        sections: [SetupChecklistSection],
        store: CoachMarkStore = UserDefaultsCoachMarkStore.standard
    ) {
        self.id = id
        self.version = version
        self.sections = sections
        self.store = store
        isHiddenByUser = store.hasSeen("\(id).v\(version).hidden")
        hasAcknowledgedCompletion = store.hasSeen("\(id).v\(version).complete")
    }

    // MARK: Progress

    /// Every task, in order, across the sections.
    public var items: [SetupChecklistItem] { sections.flatMap(\.items) }
    public var count: Int { items.count }
    public var doneCount: Int { items.filter(\.isDone).count }
    /// From 0 to 1.
    public var progress: Double { count == 0 ? 1 : Double(doneCount) / Double(count) }
    public var isComplete: Bool { doneCount == count }

    /// The first task that isn't done and isn't waiting on another.
    public var nextItem: SetupChecklistItem? {
        items.first { !$0.isDone && !isLocked($0) }
    }

    /// Whether `item` waits on a task that isn't done yet.
    public func isLocked(_ item: SetupChecklistItem) -> Bool {
        guard let requirement = item.requires else { return false }
        return items.first { $0.id == requirement }.map { !$0.isDone } ?? false
    }

    public var cardState: CardState {
        if !CoachMarkTour.isEnabled || isHiddenByUser { return .hidden }
        if isComplete { return hasAcknowledgedCompletion ? .hidden : .complete }
        return .active
    }

    // MARK: Changing it

    /// Marks a task done or not done, and no longer skipped. Call it whenever your data changes.
    public func setDone(_ itemID: String, _ isDone: Bool = true) {
        for section in sections.indices {
            if let row = sections[section].items.firstIndex(where: { $0.id == itemID }),
               sections[section].items[row].isDone != isDone || sections[section].items[row].isSkipped {
                sections[section].items[row].isDone = isDone
                sections[section].items[row].isSkipped = false
            }
        }
    }

    /// Hides the card until `show()` or a new version. Tasks keep their state.
    public func hide() {
        store.markSeen(hiddenKey)
        isHiddenByUser = true
    }

    /// Brings a hidden card back, such as from a Settings row.
    public func show() {
        store.reset(hiddenKey)
        isHiddenByUser = false
    }

    /// The person saw the thank-you card: hide the checklist for good.
    public func acknowledgeCompletion() {
        store.markSeen(completeKey)
        hasAcknowledgedCompletion = true
    }

    /// Forgets hidden and acknowledged, for a debug menu.
    public func reset() {
        store.reset(hiddenKey)
        store.reset(completeKey)
        isHiddenByUser = false
        hasAcknowledgedCompletion = false
    }

    private var hiddenKey: String { "\(id).v\(version).hidden" }
    private var completeKey: String { "\(id).v\(version).complete" }
}

/// One setup task.
public struct SetupChecklistItem: Identifiable {
    public var id: String
    public var title: Text
    /// A line under the title, such as "Under a minute".
    public var detail: Text?
    public var systemImage: String?
    public var isDone: Bool
    /// Begun but not finished, so the card offers to continue it rather than start it.
    public var isStarted: Bool
    /// Passed over rather than done. Set it along with `isDone`: the task counts
    /// as done, but is marked with a grey dash in place of the tick.
    public var isSkipped: Bool
    /// The id of a task that must be done first. Until then this one is locked.
    public var requires: String?
    /// Shown in place of `detail` while locked, such as "Needs a family first".
    public var lockedNote: Text?

    public init(
        id: String,
        title: LocalizedStringKey,
        detail: LocalizedStringKey? = nil,
        systemImage: String? = nil,
        isDone: Bool = false,
        isStarted: Bool = false,
        requires: String? = nil,
        lockedNote: LocalizedStringKey? = nil,
        isSkipped: Bool = false
    ) {
        self.init(id: id, title: Text(title), detail: detail.map { Text($0) }, systemImage: systemImage,
                  isDone: isDone, isStarted: isStarted, requires: requires, lockedNote: lockedNote.map { Text($0) },
                  isSkipped: isSkipped)
    }

    /// Builds a task from `Text` values, for text that is already localized or styled.
    public init(
        id: String,
        title: Text,
        detail: Text?,
        systemImage: String? = nil,
        isDone: Bool = false,
        isStarted: Bool = false,
        requires: String? = nil,
        lockedNote: Text? = nil,
        isSkipped: Bool = false
    ) {
        self.id = id
        self.title = title
        self.detail = detail
        self.systemImage = systemImage
        self.isDone = isDone
        self.isStarted = isStarted
        self.requires = requires
        self.lockedNote = lockedNote
        self.isSkipped = isSkipped
    }
}

/// A group of tasks with an optional heading, such as a stage of a journey.
public struct SetupChecklistSection: Identifiable {
    public var id: String
    public var title: Text?
    /// A line under the heading, such as "We'll bring these up when the baby arrives".
    public var note: Text?
    public var items: [SetupChecklistItem]

    public init(id: String, title: LocalizedStringKey? = nil, note: LocalizedStringKey? = nil,
                items: [SetupChecklistItem]) {
        self.init(id: id, title: title.map { Text($0) }, note: note.map { Text($0) }, items: items)
    }

    public init(id: String, title: Text?, note: Text?, items: [SetupChecklistItem]) {
        self.id = id
        self.title = title
        self.note = note
        self.items = items
    }
}
