import SwiftUI
import XCTest
@testable import OnboardKit

@MainActor
final class CoachMarkTourTests: XCTestCase {
    private let frame = CGRect(x: 100, y: 100, width: 44, height: 44)
    private var start = Date(timeIntervalSinceReferenceDate: 0)
    private var events: [CoachMarkEvent] = []

    private func makeTour(_ targets: [String] = ["a", "b", "c"],
                          timing: CoachMarkTiming = .default) -> (CoachMarkTour, InMemoryCoachMarkStore) {
        let store = InMemoryCoachMarkStore()
        let tour = CoachMarkTour(
            id: "test",
            steps: targets.map { CoachMarkStep(target: $0, title: "Title", message: "Message") },
            timing: timing,
            store: store
        )
        tour.onEvent = { [weak self] in self?.events.append($0) }
        tour.container = CGSize(width: 390, height: 844)
        return (tour, store)
    }

    private func tick(_ tour: CoachMarkTour, at seconds: TimeInterval, visible: Set<String> = ["a", "b", "c"]) {
        tour.update(now: start.addingTimeInterval(seconds)) { visible.contains($0.target) ? frame : nil }
    }

    func testShowsFirstVisibleStep() {
        let (tour, _) = makeTour()
        tour.start()
        XCTAssertEqual(tour.phase, .waiting)
        tick(tour, at: 0, visible: ["b", "c"])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 1)
        XCTAssertEqual(events.first, .stepShown(tour: "test", index: 1, target: "b"))
    }

    func testNextPassesOverMissingStepsAndFinishes() {
        let (tour, store) = makeTour()
        tour.start()
        tick(tour, at: 0, visible: ["a", "c"])
        tour.next()
        XCTAssertEqual(tour.index, 2)
        XCTAssertTrue(tour.isLastStep)
        tour.next()
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertTrue(store.hasSeen("test.v1"))
        XCTAssertEqual(events.last, .ended(tour: "test", reason: .finished, index: 2, duration: 0))
    }

    func testBackReturnsToPreviousVisibleStep() {
        let (tour, _) = makeTour()
        tour.start()
        tick(tour, at: 0)
        tour.next()
        tick(tour, at: 0.016)
        XCTAssertTrue(tour.canGoBack)
        tour.back()
        XCTAssertEqual(tour.index, 0)
        XCTAssertFalse(tour.canGoBack)
    }

    func testGivesUpWhenNoTargetAppearsAndIsNotRecordedAsSeen() {
        let (tour, store) = makeTour(timing: CoachMarkTiming(patience: .seconds(1)))
        tour.start()
        tick(tour, at: 0, visible: [])
        tick(tour, at: 0.5, visible: [])
        XCTAssertEqual(tour.phase, .waiting)
        tick(tour, at: 1.2, visible: [])
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertFalse(store.hasSeen("test.v1"))
        XCTAssertEqual(events.last, .ended(tour: "test", reason: .unavailable, index: 0, duration: 0))
    }

    func testShowDelayWaitsAfterTargetIsFound() {
        let (tour, _) = makeTour(timing: CoachMarkTiming(showDelay: .milliseconds(300)))
        tour.start()
        tick(tour, at: 0)
        XCTAssertEqual(tour.phase, .waiting)
        tick(tour, at: 0.35)
        XCTAssertEqual(tour.phase, .showing)
    }

    func testMinimumDwellBlocksNextUntilItRunsOut() {
        let (tour, _) = makeTour(timing: CoachMarkTiming(minimumDwell: .seconds(3)))
        tour.start()
        tick(tour, at: 0)
        XCTAssertFalse(tour.canAdvance)
        XCTAssertEqual(tour.dwellRemaining, 3)
        tick(tour, at: 1.2)
        XCTAssertEqual(tour.dwellRemaining, 2)
        XCTAssertEqual(tour.dwellProgress, 0.4, accuracy: 0.001)
        tour.next()
        XCTAssertEqual(tour.index, 0, "Next is ignored during the dwell")
        tick(tour, at: 3)
        XCTAssertTrue(tour.canAdvance)
        tour.next()
        XCTAssertEqual(tour.index, 1)
    }

    func testStepDwellOverridesTourDwell() {
        let store = InMemoryCoachMarkStore()
        let tour = CoachMarkTour(id: "dwell", steps: [
            CoachMarkStep(target: "a", title: "A", message: "A", minimumDwell: .zero),
            CoachMarkStep(target: "b", title: "B", message: "B")
        ], timing: CoachMarkTiming(minimumDwell: .seconds(2)), store: store)
        tour.container = CGSize(width: 390, height: 844)
        tour.start()
        tick(tour, at: 0)
        XCTAssertTrue(tour.canAdvance)
        tour.next()
        XCTAssertFalse(tour.canAdvance)
    }

    func testSkipIsAllowedDuringDwell() {
        let (tour, store) = makeTour(timing: CoachMarkTiming(minimumDwell: .seconds(5)))
        tour.start()
        tick(tour, at: 0)
        tour.skip()
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertTrue(store.hasSeen("test.v1"))
    }

    func testAutoDismissEndsWithTimedOut() {
        let (tour, _) = makeTour(timing: CoachMarkTiming(autoDismiss: .seconds(1)))
        tour.start()
        var time = 0.0
        tick(tour, at: time)
        XCTAssertEqual(tour.autoDismissProgress, 1)
        while tour.phase == .showing, time < 2 {
            time += 0.05
            tick(tour, at: time)
        }
        XCTAssertEqual(tour.phase, .idle)
        XCTAssertEqual(time, 1, accuracy: 0.06)
        if case .ended(_, let reason, _, _) = events.last {
            XCTAssertEqual(reason, .timedOut)
        } else {
            XCTFail("Expected an end event")
        }
    }

    func testAutoDismissPausesWhileTouchingAndIsOffForVoiceOver() {
        let (tour, _) = makeTour(timing: CoachMarkTiming(autoDismiss: .seconds(1)))
        tour.start()
        tick(tour, at: 0)
        tour.isTouching = true
        for step in 1...40 { tick(tour, at: Double(step) * 0.05) }
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.autoDismissProgress, 1)
        tour.isTouching = false
        tour.isVoiceOverRunning = true
        for step in 41...80 { tick(tour, at: Double(step) * 0.05) }
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertNil(tour.autoDismissProgress)
    }

    func testBackgroundGapDoesNotCountTowardAutoDismiss() {
        let (tour, _) = makeTour(timing: CoachMarkTiming(autoDismiss: .seconds(1)))
        tour.start()
        tick(tour, at: 0)
        tick(tour, at: 30)
        XCTAssertEqual(tour.phase, .showing)
    }

    func testStartIfNeededShowsOnceAndResetShowsAgain() {
        let (tour, _) = makeTour()
        XCTAssertTrue(tour.startIfNeeded())
        tick(tour, at: 0)
        tour.skip()
        XCTAssertFalse(tour.startIfNeeded())
        tour.reset()
        XCTAssertTrue(tour.startIfNeeded())
    }

    func testNewVersionShowsAgain() {
        let store = InMemoryCoachMarkStore()
        store.markSeen("test.v1")
        let tour = CoachMarkTour(id: "test", version: 2,
                                 steps: [CoachMarkStep(target: "a", title: "A", message: "A")], store: store)
        XCTAssertFalse(tour.hasBeenSeen)
    }

    func testTapOutsideSkipsATourAndClosesASingleCoachMark() {
        let (tour, _) = makeTour()
        tour.start()
        tick(tour, at: 0)
        tour.tapOutside()
        XCTAssertEqual(events.last.flatMap(reason), .skipped)

        let (single, _) = makeTour(["a"])
        single.start()
        tick(single, at: 0)
        single.tapOutside()
        XCTAssertEqual(events.last.flatMap(reason), .finished)
    }

    func testIgnoredOutsideTapKeepsTheTourOpen() {
        let (tour, _) = makeTour()
        tour.outsideTap = .ignore
        tour.start()
        tick(tour, at: 0)
        tour.tapOutside()
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertEqual(tour.index, 0)

        let (single, _) = makeTour(["a"])
        single.outsideTap = .ignore
        single.start()
        tick(single, at: 0)
        single.tapOutside()
        XCTAssertEqual(single.phase, .showing)
    }

    func testBackCanBeTurnedOff() {
        let (tour, _) = makeTour()
        tour.allowsBack = false
        tour.start()
        tick(tour, at: 0)
        tour.next()
        tick(tour, at: 0.016)
        XCTAssertFalse(tour.canGoBack)
        tour.back()
        XCTAssertEqual(tour.index, 1)
    }

    func testActionEndsTourThenRuns() {
        var ran = false
        let store = InMemoryCoachMarkStore()
        let tour = CoachMarkTour(id: "action", steps: [
            CoachMarkStep(target: "a", title: "A", message: "A", action: CoachMarkAction("Do it") { ran = true })
        ], store: store)
        tour.container = CGSize(width: 390, height: 844)
        tour.start()
        tick(tour, at: 0)
        tour.runAction()
        XCTAssertTrue(ran)
        XCTAssertEqual(tour.phase, .idle)
    }

    func testDisabledToursNeverStart() {
        CoachMarkTour.isEnabled = false
        defer { CoachMarkTour.isEnabled = true }
        let (tour, _) = makeTour()
        tour.start()
        XCTAssertEqual(tour.phase, .idle)
    }

    func testTargetScrolledAwayHidesWithoutEnding() {
        let (tour, _) = makeTour(["a"])
        tour.start()
        tick(tour, at: 0)
        XCTAssertTrue(tour.showsTarget)
        tick(tour, at: 0.016, visible: [])
        XCTAssertEqual(tour.phase, .showing)
        XCTAssertFalse(tour.showsTarget)
    }

    private func reason(_ event: CoachMarkEvent) -> CoachMarkEnd? {
        if case .ended(_, let reason, _, _) = event { return reason }
        return nil
    }
}
