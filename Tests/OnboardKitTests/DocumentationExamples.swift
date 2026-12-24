import SwiftUI
import XCTest
@testable import OnboardKit

// Compiles the README's Swift snippets against the public API, so a change
// that breaks them fails the build. Nothing here is run.

private struct QuickStartView: View {
    @State private var tour = CoachMarkTour(id: "lists", steps: [
        CoachMarkStep(target: "switcher",
                      title: "Switch lists here",
                      message: "Each list is one part of your plan."),
        CoachMarkStep(target: "add",
                      title: "Add a list",
                      message: "Start a list for anything you track each week.",
                      shape: .capsule)
    ])

    var body: some View {
        NavigationStack {
            Text("Lists")
                .toolbar {
                    Button("Lists", systemImage: "square.stack") { }
                        .coachMarkTarget("switcher")
                    Button("Add", systemImage: "plus") { }
                        .coachMarkTarget("add")
                }
        }
        .coachMarkTour(tour)
        .coachMarkStyle(.cutout)
        .coachMarkTheme(CoachMarkTheme(
            dim: .black.opacity(0.6),
            accent: .orange,
            primaryFill: .orange,
            primaryLabel: .white,
            cornerRadius: 20
        ))
        .onAppear { tour.startIfNeeded() }
    }
}

private struct SettingsView: View {
    @State private var tour = CoachMarkTour(id: "settings", steps: [])

    var body: some View {
        ScrollViewReader { proxy in
            List {
                Toggle("Back up every night", isOn: .constant(false))
                    .id("backup")
                    .coachMarkTarget("backup")
            }
            .coachMarkTour(tour)
            .onAppear {
                tour.steps = [
                    CoachMarkStep(target: "backup",
                                  title: "Back up your plans",
                                  message: "Copies go to iCloud every night.",
                                  shape: .roundedRect(cornerRadius: 10),
                                  prepare: { proxy.scrollTo("backup", anchor: .center) })
                ]
                tour.startIfNeeded()
            }
        }
    }
}

private struct InlineTipView: View {
    let tour: CoachMarkTour
    let tipDismissed: Bool

    var body: some View {
        VStack {
            CoachMarkInlineTip(id: "lists.new",
                               title: "Your other lists live up here",
                               message: "Tap the stack to switch lists.",
                               actionTitle: "Show me") { tour.start() }
            Button("Lists", systemImage: "square.stack") { }
                .coachMarkBeacon(!tipDismissed)
        }
    }
}

private struct BannerStyle: CoachMarkStyle {
    func makeBody(configuration: Configuration) -> some View {
        VStack {
            Spacer()
            HStack {
                configuration.step.title
                Spacer()
                Button(action: configuration.next) { configuration.closingTitle }
                    .disabled(!configuration.canAdvance)
            }
            .padding()
            .background(.thinMaterial)
        }
    }
}

@MainActor
final class DocumentationExamplesTests: XCTestCase {
    func testReadmeSnippetsBuild() {
        let step = CoachMarkStep(target: "backup",
                                 eyebrow: "Keep it safe",
                                 title: "Back up your plans",
                                 message: "Copies go to iCloud every night.",
                                 shape: .roundedRect(cornerRadius: 14),
                                 action: CoachMarkAction("Turn on backup") { })
        let tour = CoachMarkTour(id: "lists", steps: [step], timing: CoachMarkTiming(
            autoDismiss: .seconds(8),
            autoDismissIndicator: .ring,
            minimumDwell: .seconds(2),
            showDelay: .milliseconds(400),
            patience: .seconds(3)
        ), store: InMemoryCoachMarkStore())
        tour.onEvent = { event in
            switch event {
            case let .stepShown(tour, index, target):
                _ = (tour, index, target)
            case let .ended(tour, reason, index, duration):
                _ = (tour, "\(reason)", index, duration)
            }
        }
        let calm = CoachMarkTour(id: "lists", steps: [step], outsideTap: .ignore, allowsBack: false)
        XCTAssertEqual(calm.outsideTap, .ignore)
        _ = QuickStartView()
        _ = InlineTipView(tour: tour, tipDismissed: false)
        _ = Text("").coachMarkStyle(BannerStyle())
        _ = CutoutCoachMarkStyle(feather: 16)
        XCTAssertFalse(tour.hasBeenSeen)
    }
}

// MARK: Onboarding patterns

private enum Stage: Hashable { case pregnant, born }

private struct SetupChecklistExample: View {
    @State private var setup = SetupChecklist(id: "setup", items: [
        SetupChecklistItem(id: "profile", title: "Add a profile", systemImage: "person.crop.circle.badge.plus"),
        SetupChecklistItem(id: "family", title: "Create your family", detail: "Under a minute", systemImage: "person.2",
                           isStarted: true),
        SetupChecklistItem(id: "invite", title: "Invite a caregiver", systemImage: "envelope",
                           requires: "family", lockedNote: "Needs a family first")
    ])
    @State private var showsSetup = false
    let hasFamily: Bool

    var body: some View {
        ScrollView {
            SetupChecklistCard(setup) { item in open(item.id) } onShowAll: { showsSetup = true }
            SetupChecklistCard(setup, allowsHiding: false) { item in open(item.id) }
            SetupChecklistCard(setup, style: .allTasks) { item in open(item.id) }
            Text("Feed")
        }
        .sheet(isPresented: $showsSetup) {
            ScrollView { SetupChecklistList(setup) { item in open(item.id) } }
        }
        .onChange(of: hasFamily, initial: true) { setup.setDone("family", hasFamily) }
    }

    private func open(_ id: String) {}
}

private struct FirstUseGuideExample: View {
    @State private var guide = FirstUseGuide(id: "kicks", steps: [
        "Lie on your side, somewhere quiet",
        "Tap the circle each time you feel a move",
        "Tap Finish when you're done"
    ])

    var body: some View {
        VStack {
            FirstUseGuideView(guide, title: "Your first count")
            Button("Tap") { guide.advance(to: 2) }
            Button("Save") { guide.finish() }
        }
    }
}

private struct NudgeExample: View {
    @State private var backup = Nudge(id: "backup", maxDeclines: 2, snooze: .seconds(7 * 86_400))
    @State private var showsBackup = false
    let records: [Int]
    let backupOn: Bool

    var body: some View {
        NudgeCard(backup, when: records.count >= 10 && !backupOn, systemImage: "icloud",
                  title: "\(records.count) records, only on this iPhone",
                  message: "Turn on backup so a lost or new phone doesn't lose them.",
                  actionTitle: "Back up now",
                  footnote: "Asks once more after a week, then only in Settings.") { showsBackup = true }
    }
}

private struct PacerExample: View {
    @State private var hint = CoachMarkTour(id: "hint", steps: [
        CoachMarkStep(target: "card", title: "Hold any card to move it", message: "Put the ones you use most at the top.")
    ])

    var body: some View {
        Text("Card")
            .coachMarkTarget("card")
            .coachMarkTour(hint)
            .task { hint.startIfNeeded(pacer: .shared) }
    }
}

private struct ScreensExample: View {
    @State private var stage: Stage?
    @State private var confirmsSkip = false

    var body: some View {
        OnboardingPage(eyebrow: "Step 1", title: "Where are you in the journey?",
                       actionTitle: "Continue", isActionEnabled: stage != nil, action: next,
                       secondaryTitle: "Explore the app first", secondaryAction: { confirmsSkip = true }) {
            OnboardingChoiceList([
                OnboardingChoice(id: Stage.pregnant, title: "Pregnant", detail: "Week by week", systemImage: "heart"),
                OnboardingChoice(id: Stage.born, title: "Baby is here", systemImage: "figure.and.child.holdinghands",
                                 badge: "Most people")
            ], selection: $stage)
        }
        .sheet(isPresented: $confirmsSkip) {
            SkipConfirmationView(title: "Explore first? Sure.",
                                 consequences: [SkipConsequence(id: "backup", systemImage: "icloud.slash",
                                                                title: "Backup is off",
                                                                detail: "Records stay only on this iPhone.")],
                                 continueTitle: "Quick start", onContinue: quickStart, onSkip: enterApp)
                .presentationDetents([.medium])
        }
    }

    private var others: some View {
        VStack {
            MilestoneView(title: "First feed logged", message: "Next time it's one tap from Home.",
                          actionTitle: "Invite family", action: invite,
                          secondaryTitle: "Just me for now", secondaryAction: close)
            TeachingEmptyState(systemImage: "book", title: "Moments worth sharing",
                               message: "Write a line, add a photo, mark a first.",
                               actionTitle: "Write the first entry", action: compose)
        }
    }

    private func next() {}
    private func quickStart() {}
    private func enterApp() {}
    private func invite() {}
    private func close() {}
    private func compose() {}
}
