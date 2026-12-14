import SwiftUI
import XCTest
@testable import OnboardKit

/// A step's `prepare`: when it runs, when it is skipped, and how the tour
/// waits for the control it brings on screen.
@MainActor
final class CoachMarkPreparationTests: XCTestCase {
    private let frame = CGRect(x: 100, y: 100, width: 44, height: 44)
    private let start = Date(timeIntervalSinceReferenceDate: 0)
    /// Work handed to the main loop and not run yet.
    private var scheduled: [@MainActor () -> Void] = []
    private var prepared: [String] = []
    private var events: [CoachMarkEvent] = []

    /// Steps "a", "b", "c"; those named in `preparing` scroll themselves into view.
    private func makeTour(_ targets: [String] = ["a", "b", "c"], preparing: Set<String>,
                          patience: Duration = .seconds(3)) -> (CoachMarkTour, InMemoryCoachMarkStore) {
        let store = InMemoryCoachMarkStore()
        let steps: [CoachMarkStep] = targets.map { target in
            var prepare: (@MainActor () -> Void)?
            if preparing.contains(target) {
                prepare = { [weak self] in self?.prepared.append(target) }
            }
            return CoachMarkStep(target: target, title: "Title", message: "Message", prepare: prepare)
        }
        let tour = CoachMarkTour(id: "test", steps: steps, timing: CoachMarkTiming(patience: patience), store: store)
        tour.schedulePreparation = { [weak self] work in self?.scheduled.append(work) }
        tour.onEvent = { [weak self] in self?.events.append($0) }
        tour.container = CGSize(width: 390, height: 844)
        return (tour, store)
    }

    /// The main loop's next turn.
    private func runMainLoop() {
        let work = scheduled
        scheduled = []
        work.forEach { $0() }
    }

    private func tick(_ tour: CoachMarkTour, at seconds: TimeInterval, visible: Set<String>) {
        tour.update(now: start.addingTimeInterval(seconds)) { visible.contains($0.target) ? frame : nil }
    }

    func testPrepareRunsOnALaterTurnNotInsideStart() {
        let (tour, _) = makeTour(preparing: ["a"])
        tour.start()
        XCTAssertEqual(prepared, [], "start can be called inside a view update, where a scroll asserts")
        XCTAssertEqual(scheduled.count, 1)
        runMainLoop()
        XCTAssertEqual(prepared, ["a"])
    }

    func testPrepareIsSkippedWhenTheTourEndedFirst() {
        let (tour, _) = makeTour(preparing: ["a"])
        tour.start()
        tour.cancel()
        runMainLoop()
        XCTAssertEqual(prepared, [])
    }

    func testPrepareIsSkippedWhenTheTourMovedOnFirst() {
        let (tour, _) = makeTour(preparing: ["b", "c"])
        tour.start()
        tick(tour, at: 0, visible: ["a"])
        tour.next()
        XCTAssertEqual(tour.index, 1)
        tour.skip()
        tour.start()
        runMainLoop()
        XCTAssertEqual(prepared, [], "b's scroll belongs to the run that was skipped")
    }

    func testPrepareIsSkippedForAnEarlierRunOfTheSameStep() {
        let (tour, _) = makeTour(preparing: ["a"])
        tour.start()
        tour.cancel()
        tour.start()
        runMainLoop()
        XCTAssertEqual(prepared, ["a"], "only the second run's scroll")
    }

    func testAStepThatPreparesItselfIsWaitedForInsteadOfPassedOver() {
        let (tour, _) = makeTour(preparing: ["b"])
        tour.start()
        tick(tour, at: 0, visible: ["a", "c"])
        XCTAssertEqual(tour.index, 0)
        XCTAssertFalse(tour.isLastStep)
        tour.next()
        XCTAssertEqual(tour.phase, .waiting)
        XCTAssertEqual(tour.index, 1)
        XCTAssertTrue(tour.isBetweenSteps)
        XCTAssertFalse(tour.showsTarget)
        runMainLoop()
        XCTAssertEqual(prepared, ["b"])
        tick(tour, at: 0.3, visible: ["a", "c"])
        XCTAssertEqual(tour.index, 1, "a step that prepares itself doesn't give way to one on screen")
        tick(tour, at: 0.6, visible: ["b"])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 1)
        XCTAssertFalse(tour.isBetweenSteps)
        XCTAssertTrue(tour.showsTarget)
    }

    func testAStepWithoutPrepareGivesWayToALaterOneOnScreen() {
        let (tour, _) = makeTour(preparing: [])
        tour.start()
        tick(tour, at: 0, visible: ["c"])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 2)
    }

    func testTheFirstStepCanPrepareItself() {
        let (tour, _) = makeTour(preparing: ["a"])
        tour.start()
        tick(tour, at: 0, visible: ["b"])
        XCTAssertEqual(tour.phase, .waiting)
        XCTAssertEqual(tour.index, 0)
        XCTAssertFalse(tour.isBetweenSteps, "nothing has shown yet, so nothing is dimmed")
        runMainLoop()
        tick(tour, at: 0.2, visible: ["a", "b"])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 0)
    }

    func testAPreparedStepWhoseControlNeverAppearsMovesOnAfterPatience() {
        let (tour, _) = makeTour(preparing: ["b"], patience: .seconds(1))
        tour.start()
        tick(tour, at: 0, visible: ["a", "c"])
        tour.next()
        tick(tour, at: 0.5, visible: ["a", "c"])
        XCTAssertEqual(tour.index, 1)
        tick(tour, at: 1.2, visible: ["a", "c"])
        tick(tour, at: 1.25, visible: ["a", "c"])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 2)
    }

    func testGivingUpOnTheLastStepFinishesATourThatShowedSomething() {
        let (tour, store) = makeTour(["a", "b"], preparing: ["b"], patience: .seconds(1))
        tour.start()
        tick(tour, at: 0, visible: ["a"])
        tour.next()
        tick(tour, at: 1.2, visible: ["a"])
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertFalse(tour.isBetweenSteps)
        XCTAssertTrue(store.hasSeen("test.v1"))
        XCTAssertEqual(events.last, .ended(tour: "test", reason: .finished, index: 1, duration: 1.2))
    }

    func testGivingUpBeforeAnythingShowedIsUnavailable() {
        let (tour, store) = makeTour(["a"], preparing: ["a"], patience: .seconds(1))
        tour.start()
        runMainLoop()
        tick(tour, at: 0, visible: [])
        tick(tour, at: 1.2, visible: [])
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertFalse(store.hasSeen("test.v1"))
        XCTAssertEqual(events.last, .ended(tour: "test", reason: .unavailable, index: 0, duration: 0))
    }

    func testBackWaitsForAStepThatPreparesItself() {
        let (tour, _) = makeTour(preparing: ["a"])
        tour.start()
        runMainLoop()
        tick(tour, at: 0, visible: ["a", "b"])
        tour.next()
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 1)
        tick(tour, at: 0.1, visible: ["b"])
        XCTAssertTrue(tour.canGoBack)
        tour.back()
        XCTAssertEqual(tour.phase, .waiting)
        XCTAssertEqual(tour.index, 0)
        runMainLoop()
        XCTAssertEqual(prepared, ["a", "a"])
    }
}
