package dev.onboardkit

import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds
import kotlin.time.Duration.Companion.seconds

/** A step's `prepare`: when it runs, when it is skipped, and how the tour waits for the control it brings on screen. */
class CoachMarkPreparationTest {
    private val frame = Rect(100f, 100f, 144f, 144f)
    private val events = mutableListOf<CoachMarkEvent>()

    /** Work handed to the main thread and not run yet. */
    private val scheduled = mutableListOf<() -> Unit>()
    private val prepared = mutableListOf<String>()

    /** Steps named in [targets]; those in [preparing] scroll themselves into view. */
    private fun makeTour(
        targets: List<String> = listOf("a", "b", "c"),
        preparing: Set<String>,
        patience: Duration = 3.seconds,
        store: CoachMarkStore = InMemoryCoachMarkStore(),
    ): CoachMarkTour {
        val steps = targets.map { target ->
            CoachMarkStep(
                target = target,
                title = "Title",
                message = "Message",
                prepare = if (target in preparing) ({ prepared += target }) else null,
            )
        }
        val tour = CoachMarkTour("test", steps, store, timing = CoachMarkTiming(patience = patience))
        tour.schedulePreparation = { scheduled += it }
        tour.onEvent = { events += it }
        tour.container = Size(390f, 844f)
        return tour
    }

    /** The main thread's next turn. */
    private fun runMainLoop() {
        val work = scheduled.toList()
        scheduled.clear()
        work.forEach { it() }
    }

    private fun CoachMarkTour.tick(seconds: Double, visible: Set<String>) {
        update((seconds * 1e9).toLong()) { if (it.target in visible) frame else null }
    }

    @Test
    fun prepareRunsOnALaterTurnNotInsideStart() {
        val tour = makeTour(preparing = setOf("a"))
        tour.start()
        assertEquals(emptyList<String>(), prepared)
        assertEquals(1, scheduled.size)
        runMainLoop()
        assertEquals(listOf("a"), prepared)
    }

    @Test
    fun prepareIsSkippedWhenTheTourEndedFirst() {
        val tour = makeTour(preparing = setOf("a"))
        tour.start()
        tour.cancel()
        runMainLoop()
        assertEquals(emptyList<String>(), prepared)
    }

    @Test
    fun prepareIsSkippedWhenTheTourMovedOnFirst() {
        val tour = makeTour(preparing = setOf("b", "c"))
        tour.start()
        tour.tick(0.0, setOf("a"))
        tour.next()
        assertEquals(1, tour.index)
        tour.skip()
        tour.start()
        runMainLoop()
        assertEquals(emptyList<String>(), prepared)
    }

    @Test
    fun prepareIsSkippedForAnEarlierRunOfTheSameStep() {
        val tour = makeTour(preparing = setOf("a"))
        tour.start()
        tour.cancel()
        tour.start()
        runMainLoop()
        assertEquals(listOf("a"), prepared)
    }

    @Test
    fun aStepThatPreparesItselfIsWaitedForInsteadOfPassedOver() {
        val tour = makeTour(preparing = setOf("b"))
        tour.start()
        tour.tick(0.0, setOf("a", "c"))
        assertEquals(0, tour.index)
        assertFalse(tour.isLastStep)
        tour.next()
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        assertEquals(1, tour.index)
        assertTrue(tour.isBetweenSteps)
        assertFalse(tour.showsTarget)
        runMainLoop()
        assertEquals(listOf("b"), prepared)
        tour.tick(0.3, setOf("a", "c"))
        assertEquals(1, tour.index)
        tour.tick(0.6, setOf("b"))
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(1, tour.index)
        assertFalse(tour.isBetweenSteps)
        assertTrue(tour.showsTarget)
    }

    @Test
    fun aStepWithoutPrepareGivesWayToALaterOneOnScreen() {
        val tour = makeTour(preparing = emptySet())
        tour.start()
        tour.tick(0.0, setOf("c"))
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(2, tour.index)
    }

    @Test
    fun theFirstStepCanPrepareItself() {
        val tour = makeTour(preparing = setOf("a"))
        tour.start()
        tour.tick(0.0, setOf("b"))
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        assertEquals(0, tour.index)
        assertFalse(tour.isBetweenSteps)
        runMainLoop()
        tour.tick(0.2, setOf("a", "b"))
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(0, tour.index)
    }

    @Test
    fun aPreparedStepWhoseControlNeverAppearsMovesOnAfterPatience() {
        val tour = makeTour(preparing = setOf("b"), patience = 1.seconds)
        tour.start()
        tour.tick(0.0, setOf("a", "c"))
        tour.next()
        tour.tick(0.5, setOf("a", "c"))
        assertEquals(1, tour.index)
        tour.tick(1.2, setOf("a", "c"))
        tour.tick(1.25, setOf("a", "c"))
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(2, tour.index)
    }

    @Test
    fun givingUpOnTheLastStepFinishesATourThatShowedSomething() {
        val store = InMemoryCoachMarkStore()
        val tour = makeTour(listOf("a", "b"), preparing = setOf("b"), patience = 1.seconds, store = store)
        tour.start()
        tour.tick(0.0, setOf("a"))
        tour.next()
        tour.tick(1.2, setOf("a"))
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertFalse(tour.isBetweenSteps)
        assertTrue(store.hasSeen("test.v1"))
        assertEquals(
            CoachMarkEvent.Ended(tour = "test", reason = CoachMarkEnd.Finished, index = 1, duration = 1200.milliseconds),
            events.last(),
        )
    }

    @Test
    fun givingUpBeforeAnythingShowedIsUnavailable() {
        val store = InMemoryCoachMarkStore()
        val tour = makeTour(listOf("a"), preparing = setOf("a"), patience = 1.seconds, store = store)
        tour.start()
        runMainLoop()
        tour.tick(0.0, emptySet())
        tour.tick(1.2, emptySet())
        assertEquals(CoachMarkTour.Phase.Idle, tour.phase)
        assertFalse(store.hasSeen("test.v1"))
        assertEquals(CoachMarkEnd.Unavailable, (events.last() as CoachMarkEvent.Ended).reason)
    }

    @Test
    fun backWaitsForAStepThatPreparesItself() {
        val tour = makeTour(preparing = setOf("a"))
        tour.start()
        runMainLoop()
        tour.tick(0.0, setOf("a", "b"))
        tour.next()
        assertEquals(CoachMarkTour.Phase.Showing, tour.phase)
        assertEquals(1, tour.index)
        tour.tick(0.1, setOf("b"))
        assertTrue(tour.canGoBack)
        tour.back()
        assertEquals(CoachMarkTour.Phase.Waiting, tour.phase)
        assertEquals(0, tour.index)
        runMainLoop()
        assertEquals(listOf("a", "a"), prepared)
    }
}
