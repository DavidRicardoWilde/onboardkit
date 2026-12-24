package dev.onboardkit

import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext

/**
 * A short list of setup tasks a person can finish in any order, for people
 * who skipped onboarding or saved it for later.
 *
 * Your app owns whether each task is done; the checklist owns the rest:
 * progress, what's next, whether the card was hidden, and thanking the person
 * once when everything is done. Draw it with [SetupChecklistCard] on a home
 * screen and [SetupChecklistList] in a sheet.
 *
 * ```kotlin
 * val setup = rememberSetupChecklist(
 *     id = "setup",
 *     items = listOf(
 *         SetupChecklistItem("baby", "Add your baby", isDone = hasBaby),
 *         SetupChecklistItem("family", "Create your family", isDone = hasFamily),
 *         SetupChecklistItem("invite", "Invite a caregiver", requires = "family", lockedNote = "Needs a family first"),
 *     ),
 * )
 * ```
 */
@Stable
public class SetupChecklist(
    /** Names the checklist in the store. */
    public val id: String,
    sections: List<SetupChecklistSection>,
    public var store: CoachMarkStore,
    /** Bump to bring back a card that was hidden or finished, such as when new tasks appear. */
    public val version: Int = 1,
) {
    /** What the card should show. */
    public enum class CardState {
        /** Some tasks are left: the progress card. */
        Active,

        /** Everything is done and hasn't been acknowledged: the thank-you card. */
        Complete,

        /** Hidden by the person, or done and acknowledged: draw nothing. */
        Hidden,
    }

    public var sections: List<SetupChecklistSection> by mutableStateOf(sections)

    public var isHiddenByUser: Boolean by mutableStateOf(store.hasSeen(hiddenKey))
        private set
    public var hasAcknowledgedCompletion: Boolean by mutableStateOf(store.hasSeen(completeKey))
        private set

    private val hiddenKey: String get() = "$id.v$version.hidden"
    private val completeKey: String get() = "$id.v$version.complete"

    /** Every task, in order, across the sections. */
    public val items: List<SetupChecklistItem> get() = sections.flatMap { it.items }
    public val count: Int get() = items.size
    public val doneCount: Int get() = items.count { it.isDone }

    /** From 0 to 1. */
    public val progress: Double get() = if (count == 0) 1.0 else doneCount.toDouble() / count
    public val isComplete: Boolean get() = doneCount == count

    /** The first task that isn't done and isn't waiting on another. */
    public val nextItem: SetupChecklistItem? get() = items.firstOrNull { !it.isDone && !isLocked(it) }

    /** Whether [item] waits on a task that isn't done yet. */
    public fun isLocked(item: SetupChecklistItem): Boolean {
        val requirement = item.requires ?: return false
        return items.firstOrNull { it.id == requirement }?.let { !it.isDone } ?: false
    }

    public val cardState: CardState
        get() = when {
            !CoachMarkTour.isEnabled || isHiddenByUser -> CardState.Hidden
            isComplete -> if (hasAcknowledgedCompletion) CardState.Hidden else CardState.Complete
            else -> CardState.Active
        }

    /** Marks a task done or not done. Call it whenever your data changes. */
    public fun setDone(itemId: String, isDone: Boolean = true) {
        if (items.none { it.id == itemId && (it.isDone != isDone || it.isSkipped) }) return
        sections = sections.map { section ->
            section.copy(items = section.items.map { if (it.id == itemId) it.copy(isDone = isDone, isSkipped = false) else it })
        }
    }

    /** Hides the card until [show] or a new version. Tasks keep their state. */
    public fun hide() {
        store.markSeen(hiddenKey)
        isHiddenByUser = true
    }

    /** Brings a hidden card back, such as from a Settings row. */
    public fun show() {
        store.reset(hiddenKey)
        isHiddenByUser = false
    }

    /** The person saw the thank-you card: hide the checklist for good. */
    public fun acknowledgeCompletion() {
        store.markSeen(completeKey)
        hasAcknowledgedCompletion = true
    }

    /** Forgets hidden and acknowledged, for a debug menu. */
    public fun reset() {
        store.reset(hiddenKey)
        store.reset(completeKey)
        isHiddenByUser = false
        hasAcknowledgedCompletion = false
    }

    public companion object {
        /** A checklist of one untitled section. */
        public fun of(
            id: String,
            items: List<SetupChecklistItem>,
            store: CoachMarkStore,
            version: Int = 1,
        ): SetupChecklist = SetupChecklist(id, listOf(SetupChecklistSection("main", items = items)), store, version)
    }
}

/**
 * One setup task.
 *
 * @param detail A line under the title, such as "Under a minute".
 * @param requires The id of a task that must be done first. Until then this one is locked.
 * @param lockedNote Shown in place of [detail] while locked, such as "Needs a family first".
 * @param isStarted Begun but not finished, so the card offers to continue it rather than start it.
 * @param isSkipped Passed over rather than done. Set it along with [isDone]: the task counts as done,
 * but is marked with a grey dash in place of the tick.
 */
@Immutable
public data class SetupChecklistItem(
    val id: String,
    val title: String,
    val detail: String? = null,
    val icon: ImageVector? = null,
    val isDone: Boolean = false,
    val requires: String? = null,
    val lockedNote: String? = null,
    val isStarted: Boolean = false,
    val isSkipped: Boolean = false,
)

/**
 * A group of tasks with an optional heading, such as a stage of a journey.
 *
 * @param note A line under the heading, such as "We'll bring these up when the baby arrives".
 */
@Immutable
public data class SetupChecklistSection(
    val id: String,
    val title: String? = null,
    val note: String? = null,
    val items: List<SetupChecklistItem>,
)

/**
 * Remembers a [SetupChecklist] of one untitled section. Pass the items with
 * their current `isDone` on every composition; the checklist follows them.
 */
@Composable
public fun rememberSetupChecklist(
    id: String,
    items: List<SetupChecklistItem>,
    version: Int = 1,
    store: CoachMarkStore? = null,
): SetupChecklist = rememberSetupChecklist(id, listOf(SetupChecklistSection("main", items = items)), version, store)

/** Remembers a [SetupChecklist] in sections, such as "Now" and "When your baby arrives". */
@Composable
@JvmName("rememberSetupChecklistSections")
public fun rememberSetupChecklist(
    id: String,
    sections: List<SetupChecklistSection>,
    version: Int = 1,
    store: CoachMarkStore? = null,
): SetupChecklist {
    val context = LocalContext.current
    val checklist = remember(id, version) {
        SetupChecklist(id, sections, store ?: SharedPreferencesCoachMarkStore.from(context), version)
    }
    SideEffect {
        if (checklist.sections != sections) checklist.sections = sections
        if (store != null) checklist.store = store
    }
    return checklist
}
