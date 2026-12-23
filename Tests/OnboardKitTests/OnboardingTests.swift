import SwiftUI
import XCTest
@testable import OnboardKit

@MainActor
final class SetupChecklistTests: XCTestCase {
    private func makeChecklist(store: CoachMarkStore = InMemoryCoachMarkStore()) -> SetupChecklist {
        SetupChecklist(id: "setup", items: [
            SetupChecklistItem(id: "baby", title: "Add your baby"),
            SetupChecklistItem(id: "family", title: "Create your family"),
            SetupChecklistItem(id: "invite", title: "Invite a caregiver", requires: "family"),
        ], store: store)
    }

    override func tearDown() {
        CoachMarkTour.isEnabled = true
        super.tearDown()
    }

    func testCountsProgressAndPicksNextUnlockedItem() {
        let checklist = makeChecklist()
        XCTAssertEqual(checklist.doneCount, 0)
        XCTAssertEqual(checklist.nextItem?.id, "baby")
        checklist.setDone("baby")
        XCTAssertEqual(checklist.doneCount, 1)
        XCTAssertEqual(checklist.progress, 1.0 / 3.0, accuracy: 0.0001)
        XCTAssertEqual(checklist.nextItem?.id, "family")
    }

    func testItemWaitsOnItsRequirement() {
        let checklist = makeChecklist()
        let invite = checklist.items[2]
        XCTAssertTrue(checklist.isLocked(invite))
        checklist.setDone("baby")
        checklist.setDone("family")
        XCTAssertFalse(checklist.isLocked(checklist.items[2]))
        XCTAssertEqual(checklist.nextItem?.id, "invite")
    }

    func testCompletionShowsOnceThenHides() {
        let store = InMemoryCoachMarkStore()
        let checklist = makeChecklist(store: store)
        XCTAssertEqual(checklist.cardState, .active)
        ["baby", "family", "invite"].forEach { checklist.setDone($0) }
        XCTAssertTrue(checklist.isComplete)
        XCTAssertEqual(checklist.cardState, .complete)
        checklist.acknowledgeCompletion()
        XCTAssertEqual(checklist.cardState, .hidden)
        // A new launch remembers it.
        let relaunched = makeChecklist(store: store)
        ["baby", "family", "invite"].forEach { relaunched.setDone($0) }
        XCTAssertEqual(relaunched.cardState, .hidden)
    }

    func testHideIsRememberedAndShowBringsItBack() {
        let store = InMemoryCoachMarkStore()
        let checklist = makeChecklist(store: store)
        checklist.hide()
        XCTAssertEqual(checklist.cardState, .hidden)
        XCTAssertEqual(makeChecklist(store: store).cardState, .hidden)
        checklist.show()
        XCTAssertEqual(checklist.cardState, .active)
    }

    func testNewVersionBringsTheCardBack() {
        let store = InMemoryCoachMarkStore()
        makeChecklist(store: store).hide()
        let next = SetupChecklist(id: "setup", version: 2,
                                  items: [SetupChecklistItem(id: "profile", title: "Add a profile")], store: store)
        XCTAssertEqual(next.cardState, .active)
    }

    func testSectionsFlattenInOrder() {
        let checklist = SetupChecklist(id: "journey", sections: [
            SetupChecklistSection(id: "now", title: "Now", items: [SetupChecklistItem(id: "a", title: "A")]),
            SetupChecklistSection(id: "later", title: "Later", items: [SetupChecklistItem(id: "b", title: "B")]),
        ], store: InMemoryCoachMarkStore())
        XCTAssertEqual(checklist.items.map(\.id), ["a", "b"])
        checklist.setDone("b")
        XCTAssertTrue(checklist.sections[1].items[0].isDone)
    }

    func testSkippedItemCountsAsDoneUntilItIsSetAgain() {
        let checklist = SetupChecklist(id: "setup", items: [
            SetupChecklistItem(id: "a", title: "A", isDone: true, isSkipped: true),
            SetupChecklistItem(id: "b", title: "B"),
        ], store: InMemoryCoachMarkStore())
        XCTAssertEqual(checklist.doneCount, 1)
        XCTAssertEqual(checklist.nextItem?.id, "b")
        checklist.setDone("a")
        XCTAssertTrue(checklist.items[0].isDone)
        XCTAssertFalse(checklist.items[0].isSkipped)
    }

    func testDisabledToursHideTheCard() {
        CoachMarkTour.isEnabled = false
        XCTAssertEqual(makeChecklist().cardState, .hidden)
    }
}

@MainActor
final class FirstUseGuideTests: XCTestCase {
    func testAdvancesAndNeverMovesBack() {
        let guide = FirstUseGuide(id: "kicks", steps: ["One", "Two", "Three"], store: InMemoryCoachMarkStore())
        XCTAssertTrue(guide.isActive)
        guide.advance()
        XCTAssertEqual(guide.currentStep, 1)
        guide.advance(to: 0)
        XCTAssertEqual(guide.currentStep, 1)
        guide.advance(to: 9)
        XCTAssertEqual(guide.currentStep, 3)
        XCTAssertTrue(guide.isActive)
    }

    func testFinishIsRemembered() {
        let store = InMemoryCoachMarkStore()
        let guide = FirstUseGuide(id: "kicks", steps: ["One"], store: store)
        guide.finish()
        XCTAssertFalse(guide.isActive)
        XCTAssertFalse(FirstUseGuide(id: "kicks", steps: ["One"], store: store).isActive)
        XCTAssertTrue(FirstUseGuide(id: "kicks", version: 2, steps: ["One"], store: store).isActive)
        guide.reset()
        XCTAssertTrue(guide.isActive)
        XCTAssertEqual(guide.currentStep, 0)
    }
}

@MainActor
final class NudgeTests: XCTestCase {
    private let start = Date(timeIntervalSinceReferenceDate: 0)
    private let day: TimeInterval = 86_400

    func testWaitsForItsCondition() {
        let nudge = Nudge(id: "backup", store: InMemoryNudgeStore())
        XCTAssertFalse(nudge.isDue(when: false, now: start))
        XCTAssertTrue(nudge.isDue(when: true, now: start))
    }

    func testDeclineSnoozesThenStopsAsking() {
        let nudge = Nudge(id: "backup", maxDeclines: 2, snooze: .seconds(7 * 86_400), store: InMemoryNudgeStore())
        nudge.decline(now: start)
        XCTAssertFalse(nudge.isDue(when: true, now: start.addingTimeInterval(6 * day)))
        XCTAssertTrue(nudge.isDue(when: true, now: start.addingTimeInterval(7 * day)))
        nudge.decline(now: start.addingTimeInterval(7 * day))
        XCTAssertFalse(nudge.isDue(when: true, now: start.addingTimeInterval(100 * day)))
    }

    func testAcceptEndsItAndIsRemembered() {
        let store = InMemoryNudgeStore()
        Nudge(id: "backup", store: store).accept()
        XCTAssertFalse(Nudge(id: "backup", store: store).isDue(when: true, now: start))
        let nudge = Nudge(id: "backup", store: store)
        nudge.reset()
        XCTAssertTrue(nudge.isDue(when: true, now: start))
    }

    func testUserDefaultsStoreRoundTrips() throws {
        let defaults = try XCTUnwrap(UserDefaults(suiteName: "NudgeTests"))
        defaults.removePersistentDomain(forName: "NudgeTests")
        let store = UserDefaultsNudgeStore(defaults: defaults)
        let record = NudgeRecord(declines: 1, lastDeclined: start, accepted: false)
        store.save(record, for: "backup.v1")
        XCTAssertEqual(store.record(for: "backup.v1"), record)
        store.reset("backup.v1")
        XCTAssertEqual(store.record(for: "backup.v1"), NudgeRecord())
    }
}

@MainActor
final class GuidancePacerTests: XCTestCase {
    func testAllowsOnePerSession() {
        let pacer = GuidancePacer(maxPerSession: 1)
        XCTAssertTrue(pacer.claim("hint"))
        XCTAssertTrue(pacer.claim("hint"))
        XCTAssertFalse(pacer.claim("tour"))
        pacer.startSession()
        XCTAssertTrue(pacer.claim("tour"))
    }

    func testPausedAllowsNothingNew() {
        let pacer = GuidancePacer()
        pacer.isPaused = true
        XCTAssertFalse(pacer.hasRoom)
        XCTAssertFalse(pacer.claim("hint"))
        pacer.isPaused = false
        XCTAssertTrue(pacer.claim("hint"))
    }

    func testTourStartsOnlyWithRoom() {
        let pacer = GuidancePacer()
        XCTAssertTrue(pacer.claim("other"))
        let tour = CoachMarkTour(id: "hint", steps: [CoachMarkStep(target: "a", title: "T", message: "M")],
                                 store: InMemoryCoachMarkStore())
        XCTAssertFalse(tour.startIfNeeded(pacer: pacer))
        pacer.startSession()
        XCTAssertTrue(tour.startIfNeeded(pacer: pacer))
        XCTAssertEqual(tour.phase, .waiting)
    }
}
