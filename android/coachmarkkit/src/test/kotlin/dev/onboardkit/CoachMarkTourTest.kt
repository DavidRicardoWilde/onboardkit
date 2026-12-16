package dev.onboardkit

import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds

class CoachMarkTourTest {
    private val frame = Rect(100f, 100f, 144f, 144f)
    private val events = mutableListOf<CoachMarkEvent>()

    private fun makeTour(
        targets: List<String> = listOf("a", "b", "c"),
        timing: CoachMarkTiming = CoachMarkTiming(),
        store: CoachMarkStore = InMemoryCoachMarkStore(),
    ): CoachMarkTour {
        val tour = CoachMarkTour(
            id = "test",
            steps = targets.map { CoachMarkStep(target = it, title = "Title", message = "Message") },
            store = store,
            timing = timing,
        )
        tour.onEvent = { events += it }
        tour.container = Size(390f, 844f)
        return tour
    }

    private fun CoachMarkTour.tick(seconds: Double, visible: Set<String> = setOf("a", "b", "c")) {
        update((seconds * 1e9).toLong()) { if (it.target in visible) frame else null }
    }

    private val lastReason get() = (events.last() as? CoachMarkEvent.Ended)?.reason

    @After
    fun enableTours() {
        CoachMarkTour.isEnabled = true
    }

    @Test
    fun showsFirstVisibleStep() {
        val tour = makeTour()
        tour.start()
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        tour.tick(0.0, setOf("b", "c"))
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(1, tour.index)
        assertEquals(CoachMarkEvent.StepShown("test", 1, "b"), events.first())
    }

    @Test
    fun nextPassesOverMissingStepsAndFinishes() {
        val store = InMemoryCoachMarkStore()
        val tour = makeTour(store = store)
        tour.start()
        tour.tick(0.0, setOf("a", "c"))
        tour.next()
        assertEquals(2, tour.index)
        assertTrue(tour.isLastStep)
        tour.next()
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertTrue(store.hasSeen("test.v1"))
        assertEquals(CoachMarkEvent.Ended("test", CoachMarkEnd.Finished, 2, Duration.ZERO), events.last())
    }

    @Test
    fun backReturnsToPreviousVisibleStep() {
        val tour = makeTour()
        tour.start()
        tour.tick(0.0)
        tour.next()
        tour.tick(0.016)
        assertTrue(tour.canGoBack)
        tour.back()
        assertEquals(0, tour.index)
        assertFalse(tour.canGoBack)
    }

    @Test
    fun givesUpWhenNoTargetAppearsAndIsNotRecordedAsSeen() {
        val store = InMemoryCoachMarkStore()
        val tour = makeTour(timing = CoachMarkTiming(patience = 1.seconds), store = store)
        tour.start()
        tour.tick(0.0, emptySet())
        tour.tick(0.5, emptySet())
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        tour.tick(1.2, emptySet())
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertFalse(store.hasSeen("test.v1"))
        assertEquals(CoachMarkEvent.Ended("test", CoachMarkEnd.Unavailable, 0, Duration.ZERO), events.last())
    }

    @Test
    fun showDelayWaitsAfterTargetIsFound() {
        val tour = makeTour(timing = CoachMarkTiming(showDelay = 300.milliseconds))
        tour.start()
        tour.tick(0.0)
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        tour.tick(0.35)
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
    }

    @Test
    fun minimumDwellBlocksNextUntilItRunsOut() {
        val tour = makeTour(timing = CoachMarkTiming(minimumDwell = 3.seconds))
        tour.start()
        tour.tick(0.0)
        assertFalse(tour.canAdvance)
        assertEquals(3, tour.dwellRemaining)
        tour.tick(1.2)
        assertEquals(2, tour.dwellRemaining)
        assertEquals(0.4, tour.dwellProgress, 0.001)
        tour.next()
        assertEquals("Next is ignored during the dwell", 0, tour.index)
        tour.tick(3.0)
        assertTrue(tour.canAdvance)
        tour.next()
        assertEquals(1, tour.index)
    }

    @Test
    fun stepDwellOverridesTourDwell() {
        val tour = CoachMarkTour(
            id = "dwell",
            steps = listOf(
                CoachMarkStep(target = "a", title = "A", message = "A", minimumDwell = Duration.ZERO),
                CoachMarkStep(target = "b", title = "B", message = "B"),
            ),
            store = InMemoryCoachMarkStore(),
            timing = CoachMarkTiming(minimumDwell = 2.seconds),
        )
        tour.container = Size(390f, 844f)
        tour.start()
        tour.tick(0.0)
        assertTrue(tour.canAdvance)
        tour.next()
        assertFalse(tour.canAdvance)
    }

    @Test
    fun skipIsAllowedDuringDwell() {
        val store = InMemoryCoachMarkStore()
        val tour = makeTour(timing = CoachMarkTiming(minimumDwell = 5.seconds), store = store)
        tour.start()
        tour.tick(0.0)
        tour.skip()
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertTrue(store.hasSeen("test.v1"))
    }

    @Test
    fun autoDismissEndsWithTimedOut() {
        val tour = makeTour(timing = CoachMarkTiming(autoDismiss = 1.seconds))
        tour.start()
        var time = 0.0
        tour.tick(time)
        assertEquals(1.0, tour.autoDismissProgress!!, 0.0)
        while (tour.phase == CoachMarkTour.Phase.Showing && time < 2) {
            time += 0.05
            tour.tick(time)
        }
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertEquals(1.0, time, 0.06)
        assertEquals(CoachMarkEnd.TimedOut, lastReason)
    }

    @Test
    fun autoDismissPausesWhileTouchingAndIsOffForTalkBack() {
        val tour = makeTour(timing = CoachMarkTiming(autoDismiss = 1.seconds))
        tour.start()
        tour.tick(0.0)
        tour.isTouching = true
        for (step in 1..40) tour.tick(step * 0.05)
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(1.0, tour.autoDismissProgress!!, 0.0)
        tour.isTouching = false
        tour.isAccessibilityRunning = true
        for (step in 41..80) tour.tick(step * 0.05)
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertNull(tour.autoDismissProgress)
    }

    @Test
    fun backgroundGapDoesNotCountTowardAutoDismiss() {
        val tour = makeTour(timing = CoachMarkTiming(autoDismiss = 1.seconds))
        tour.start()
        tour.tick(0.0)
        tour.tick(30.0)
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
    }

    @Test
    fun startIfNeededShowsOnceAndResetShowsAgain() {
        val tour = makeTour()
        assertTrue(tour.startIfNeeded())
        tour.tick(0.0)
        tour.skip()
        assertFalse(tour.startIfNeeded())
        tour.reset()
        assertTrue(tour.startIfNeeded())
    }

    @Test
    fun newVersionShowsAgain() {
        val store = InMemoryCoachMarkStore()
        store.markSeen("test.v1")
        val tour = CoachMarkTour(
            id = "test",
            steps = listOf(CoachMarkStep(target = "a", title = "A", message = "A")),
            store = store,
            version = 2,
        )
        assertFalse(tour.hasBeenSeen)
    }

    @Test
    fun tapOutsideSkipsATourAndClosesASingleCoachMark() {
        val tour = makeTour()
        tour.start()
        tour.tick(0.0)
        tour.tapOutside()
        assertEquals(CoachMarkEnd.Skipped, lastReason)

        val single = makeTour(listOf("a"))
        single.start()
        single.tick(0.0)
        single.tapOutside()
        assertEquals(CoachMarkEnd.Finished, lastReason)
    }

    @Test
    fun ignoredOutsideTapKeepsTheTourOpen() {
        val tour = makeTour()
        tour.outsideTap = CoachMarkOutsideTap.Ignore
        tour.start()
        tour.tick(0.0)
        tour.tapOutside()
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(0, tour.index)

        val single = makeTour(listOf("a"))
        single.outsideTap = CoachMarkOutsideTap.Ignore
        single.start()
        single.tick(0.0)
        single.tapOutside()
        assertEquals(CoachMarkTour.Phase.Showing, single.phase)
    }

    @Test
    fun backCanBeTurnedOff() {
        val tour = makeTour()
        tour.allowsBack = false
        tour.start()
        tour.tick(0.0)
        tour.next()
        tour.tick(0.016)
        assertFalse(tour.canGoBack)
        tour.back()
        assertEquals(1, tour.index)
    }

    @Test
    fun actionEndsTourThenRuns() {
        var ran = false
        val tour = CoachMarkTour(
            id = "action",
            steps = listOf(
                CoachMarkStep(target = "a", title = "A", message = "A", action = CoachMarkAction("Do it") { ran = true }),
            ),
            store = InMemoryCoachMarkStore(),
        )
        tour.container = Size(390f, 844f)
        tour.start()
        tour.tick(0.0)
        tour.runAction()
        assertTrue(ran)
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
    }

    @Test
    fun disabledToursNeverStart() {
        CoachMarkTour.isEnabled = false
        val tour = makeTour()
        tour.start()
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
    }

    @Test
    fun targetScrolledAwayHidesWithoutEnding() {
        val tour = makeTour(listOf("a"))
        tour.start()
        tour.tick(0.0)
        assertTrue(tour.showsTarget)
        tour.tick(0.016, emptySet())
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertFalse(tour.showsTarget)
    }
}
