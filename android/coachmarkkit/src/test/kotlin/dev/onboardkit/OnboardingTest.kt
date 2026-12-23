package dev.onboardkit

import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.time.Duration.Companion.days

class SetupChecklistTest {
    private fun makeChecklist(store: CoachMarkStore = InMemoryCoachMarkStore()) = SetupChecklist.of(
        id = "setup",
        items = listOf(
            SetupChecklistItem("baby", "Add your baby"),
            SetupChecklistItem("family", "Create your family"),
            SetupChecklistItem("invite", "Invite a caregiver", requires = "family"),
        ),
        store = store,
    )

    @After
    fun enableTours() {
        CoachMarkTour.isEnabled = true
    }

    @Test
    fun countsProgressAndPicksNextUnlockedItem() {
        val checklist = makeChecklist()
        assertEquals(0, checklist.doneCount)
        assertEquals("baby", checklist.nextItem?.id)
        checklist.setDone("baby")
        assertEquals(1, checklist.doneCount)
        assertEquals(1.0 / 3.0, checklist.progress, 0.0001)
        assertEquals("family", checklist.nextItem?.id)
    }

    @Test
    fun itemWaitsOnItsRequirement() {
        val checklist = makeChecklist()
        assertTrue(checklist.isLocked(checklist.items[2]))
        checklist.setDone("baby")
        checklist.setDone("family")
        assertFalse(checklist.isLocked(checklist.items[2]))
        assertEquals("invite", checklist.nextItem?.id)
    }

    @Test
    fun skippedItemCountsAsDoneUntilItIsSetAgain() {
        val checklist = SetupChecklist.of(
            id = "setup",
            items = listOf(
                SetupChecklistItem("a", "A", isDone = true, isSkipped = true),
                SetupChecklistItem("b", "B"),
            ),
            store = InMemoryCoachMarkStore(),
        )
        assertEquals(1, checklist.doneCount)
        assertEquals("b", checklist.nextItem?.id)
        checklist.setDone("a")
        assertTrue(checklist.items[0].isDone)
        assertFalse(checklist.items[0].isSkipped)
    }

    @Test
    fun completionShowsOnceThenHides() {
        val store = InMemoryCoachMarkStore()
        val checklist = makeChecklist(store)
        assertEquals(SetupChecklist.CardState.Active, checklist.cardState)
        listOf("baby", "family", "invite").forEach { checklist.setDone(it) }
        assertTrue(checklist.isComplete)
        assertEquals(SetupChecklist.CardState.Complete, checklist.cardState)
        checklist.acknowledgeCompletion()
        assertEquals(SetupChecklist.CardState.Hidden, checklist.cardState)
        val relaunched = makeChecklist(store)
        listOf("baby", "family", "invite").forEach { relaunched.setDone(it) }
        assertEquals(SetupChecklist.CardState.Hidden, relaunched.cardState)
    }

    @Test
    fun hideIsRememberedAndShowBringsItBack() {
        val store = InMemoryCoachMarkStore()
        val checklist = makeChecklist(store)
        checklist.hide()
        assertEquals(SetupChecklist.CardState.Hidden, checklist.cardState)
        assertEquals(SetupChecklist.CardState.Hidden, makeChecklist(store).cardState)
        checklist.show()
        assertEquals(SetupChecklist.CardState.Active, checklist.cardState)
    }

    @Test
    fun newVersionBringsTheCardBack() {
        val store = InMemoryCoachMarkStore()
        makeChecklist(store).hide()
        val next = SetupChecklist.of("setup", listOf(SetupChecklistItem("profile", "Add a profile")), store, version = 2)
        assertEquals(SetupChecklist.CardState.Active, next.cardState)
    }

    @Test
    fun sectionsFlattenInOrder() {
        val checklist = SetupChecklist(
            id = "journey",
            sections = listOf(
                SetupChecklistSection("now", "Now", items = listOf(SetupChecklistItem("a", "A"))),
                SetupChecklistSection("later", "Later", items = listOf(SetupChecklistItem("b", "B"))),
            ),
            store = InMemoryCoachMarkStore(),
        )
        assertEquals(listOf("a", "b"), checklist.items.map { it.id })
        checklist.setDone("b")
        assertTrue(checklist.sections[1].items[0].isDone)
    }

    @Test
    fun disabledToursHideTheCard() {
        CoachMarkTour.isEnabled = false
        assertEquals(SetupChecklist.CardState.Hidden, makeChecklist().cardState)
    }
}

class FirstUseGuideTest {
    @Test
    fun advancesAndNeverMovesBack() {
        val guide = FirstUseGuide("kicks", listOf("One", "Two", "Three"), InMemoryCoachMarkStore())
        assertTrue(guide.isActive)
        guide.advance()
        assertEquals(1, guide.currentStep)
        guide.advanceTo(0)
        assertEquals(1, guide.currentStep)
        guide.advanceTo(9)
        assertEquals(3, guide.currentStep)
        assertTrue(guide.isActive)
    }

    @Test
    fun finishIsRemembered() {
        val store = InMemoryCoachMarkStore()
        val guide = FirstUseGuide("kicks", listOf("One"), store)
        guide.finish()
        assertFalse(guide.isActive)
        assertFalse(FirstUseGuide("kicks", listOf("One"), store).isActive)
        assertTrue(FirstUseGuide("kicks", listOf("One"), store, version = 2).isActive)
        guide.reset()
        assertTrue(guide.isActive)
        assertEquals(0, guide.currentStep)
    }
}

class NudgeTest {
    private val day = 86_400_000L

    @Test
    fun waitsForItsCondition() {
        val nudge = Nudge("backup", InMemoryNudgeStore())
        assertFalse(nudge.isDue(false, now = 0))
        assertTrue(nudge.isDue(true, now = 0))
    }

    @Test
    fun declineSnoozesThenStopsAsking() {
        val nudge = Nudge("backup", InMemoryNudgeStore(), maxDeclines = 2, snooze = 7.days)
        nudge.decline(now = 0)
        assertFalse(nudge.isDue(true, now = 6 * day))
        assertTrue(nudge.isDue(true, now = 7 * day))
        nudge.decline(now = 7 * day)
        assertFalse(nudge.isDue(true, now = 100 * day))
    }

    @Test
    fun acceptEndsItAndIsRemembered() {
        val store = InMemoryNudgeStore()
        Nudge("backup", store).accept()
        assertFalse(Nudge("backup", store).isDue(true, now = 0))
        val nudge = Nudge("backup", store)
        nudge.reset()
        assertTrue(nudge.isDue(true, now = 0))
    }
}

class GuidancePacerTest {
    @Test
    fun allowsOnePerSession() {
        val pacer = GuidancePacer(maxPerSession = 1)
        assertTrue(pacer.claim("hint"))
        assertTrue(pacer.claim("hint"))
        assertFalse(pacer.claim("tour"))
        pacer.startSession()
        assertTrue(pacer.claim("tour"))
    }

    @Test
    fun pausedAllowsNothingNew() {
        val pacer = GuidancePacer()
        pacer.isPaused = true
        assertFalse(pacer.hasRoom)
        assertFalse(pacer.claim("hint"))
        pacer.isPaused = false
        assertTrue(pacer.claim("hint"))
    }

    @Test
    fun tourStartsOnlyWithRoom() {
        val pacer = GuidancePacer()
        assertTrue(pacer.claim("other"))
        val tour = CoachMarkTour(
            id = "hint",
            steps = listOf(CoachMarkStep(target = "a", title = "T", message = "M")),
            store = InMemoryCoachMarkStore(),
        )
        assertFalse(tour.startIfNeeded(pacer))
        pacer.startSession()
        assertTrue(tour.startIfNeeded(pacer))
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
    }
}
