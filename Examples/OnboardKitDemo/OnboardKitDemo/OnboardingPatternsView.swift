import OnboardKit
import SwiftUI

/// Every onboarding component on one sample home screen, with buttons for
/// the full-screen ones. Nothing is remembered between launches.
struct OnboardingPatternsView: View {
    private enum Stage: Hashable { case pregnant, born, caregiver }
    private enum Screen: String, Identifiable {
        case page, skip, milestone
        var id: Self { self }
    }

    @State private var setup = SetupChecklist(id: "demo.setup", items: [
        SetupChecklistItem(id: "profile", title: "Add a profile", detail: "Name and birthday",
                           systemImage: "person.crop.circle.badge.plus"),
        SetupChecklistItem(id: "family", title: "Create your family", detail: "Under a minute",
                           systemImage: "person.2"),
        SetupChecklistItem(id: "invite", title: "Invite a caregiver", detail: "Send a link",
                           systemImage: "envelope", requires: "family", lockedNote: "Needs a family first"),
        SetupChecklistItem(id: "backup", title: "Turn on backup", detail: "Keeps records if you change phones",
                           systemImage: "icloud"),
    ], store: InMemoryCoachMarkStore())
    @State private var cardStyle = SetupChecklistCardStyle.nextTask
    @State private var guide = FirstUseGuide(id: "demo.guide", steps: [
        "Find somewhere quiet",
        "Tap the circle each time you feel a move",
        "Tap Finish when you're done",
    ], store: InMemoryCoachMarkStore())
    @State private var nudge = Nudge(id: "demo.backup", store: InMemoryNudgeStore())
    @State private var records = 0
    @State private var taps = 0
    @State private var stage: Stage?
    @State private var screen: Screen?
    @State private var showsChecklist = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                Picker("Setup card style", selection: $cardStyle) {
                    Text("Next task").tag(SetupChecklistCardStyle.nextTask)
                    Text("All tasks").tag(SetupChecklistCardStyle.allTasks)
                }
                .pickerStyle(.segmented)
                SetupChecklistCard(setup, completionMessage: "Everyone now sees the same record.",
                                   style: cardStyle) { item in
                    setup.setDone(item.id)
                } onShowAll: {
                    showsChecklist = true
                }

                NudgeCard(nudge, when: records >= 3, systemImage: "icloud",
                          title: "\(records) records, only on this phone",
                          message: "Turn on backup so a lost or new phone doesn't lose them.",
                          actionTitle: "Back up now",
                          footnote: "Asks once more after a week, then only in Settings.") {
                    setup.setDone("backup")
                }
                Button("Log a record (\(records))") { records += 1 }
                    .buttonStyle(.bordered)

                header("Learn by doing")
                FirstUseGuideView(guide, title: "Your first count")
                HStack {
                    Button("Tap (\(taps))") {
                        taps += 1
                        guide.advance(to: 2)
                    }
                    .buttonStyle(.borderedProminent)
                    Button("Finish") { guide.finish() }
                        .buttonStyle(.bordered)
                        .disabled(taps == 0)
                    Button("Reset") {
                        taps = 0
                        guide.reset()
                    }
                }
                .onAppear { guide.advance(to: 1) }

                header("Empty state that teaches")
                TeachingEmptyState(systemImage: "book", title: "Moments worth sharing",
                                   message: "Write a line, add a photo, mark a first.",
                                   actionTitle: "Write the first entry", action: {},
                                   secondaryTitle: "Create a family to share", secondaryAction: {},
                                   footnote: "Entries stay private until you create a family.")
                    .onboardingDemoCard()

                header("Full screen")
                Button("Two paths with a choice") { screen = .page }
                Button("Before you skip") { screen = .skip }
                Button("First win") { screen = .milestone }
                Button("Reset everything", role: .destructive) {
                    setup.reset()
                    for item in setup.items { setup.setDone(item.id, false) }
                    nudge.reset()
                    records = 0
                }
            }
            .padding()
        }
        .background(Color(.systemGroupedBackground))
        .navigationTitle("Onboarding")
        .sheet(isPresented: $showsChecklist) {
            NavigationStack {
                ScrollView {
                    SetupChecklistList(setup) { item in setup.setDone(item.id) }
                }
                .navigationTitle("Set up")
                .navigationBarTitleDisplayMode(.inline)
            }
            .presentationDetents([.medium, .large])
        }
        .sheet(item: $screen) { screen in
            switch screen {
            case .page:
                OnboardingPage(eyebrow: "Step 1", title: "Where are you in the journey?",
                               message: "Home fills with the cards that fit, and changes with you later.",
                               actionTitle: "Set up · about 2 min", isActionEnabled: stage != nil,
                               action: { self.screen = nil },
                               secondaryTitle: "Explore the app first", secondaryAction: { self.screen = .skip },
                               footnote: "Home keeps a short setup list until you're done.") {
                    OnboardingChoiceList([
                        OnboardingChoice(id: Stage.pregnant, title: "Pregnant", detail: "Week by week support",
                                         systemImage: "heart"),
                        OnboardingChoice(id: Stage.born, title: "Baby is here", detail: "Feeds, sleep and diapers",
                                         systemImage: "figure.and.child.holdinghands", badge: "Most people"),
                        OnboardingChoice(id: Stage.caregiver, title: "Caregiver", detail: "Join through an invite",
                                         systemImage: "person.badge.key"),
                    ], selection: $stage)
                }
            case .skip:
                SkipConfirmationView(
                    title: "Explore first? Sure.",
                    message: "Here's what waits until you finish. You can do each from Home later.",
                    consequences: [
                        SkipConsequence(id: "profile", systemImage: "person.crop.circle.badge.questionmark",
                                        title: "No profile yet", detail: "Records need someone to belong to."),
                        SkipConsequence(id: "family", systemImage: "person.2.slash", title: "No family",
                                        detail: "Your partner won't see what you log."),
                        SkipConsequence(id: "backup", systemImage: "icloud.slash", title: "Backup is off",
                                        detail: "Records stay only on this phone."),
                    ],
                    continueTitle: "Quick start · 30 seconds", onContinue: { self.screen = .page },
                    skipTitle: "Explore anyway", onSkip: { self.screen = nil })
                .presentationDetents([.medium, .large])
            case .milestone:
                MilestoneView(title: "First feed logged",
                              message: "That's the whole loop. Next time it's one tap from Home.",
                              actionTitle: "Invite family", action: { self.screen = nil },
                              secondaryTitle: "Just me for now", secondaryAction: { self.screen = nil }) {
                    Label("Bottle · 90 ml · 10:40", systemImage: "drop")
                        .font(.subheadline.weight(.semibold))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(Color.primary.opacity(0.06), in: Capsule())
                }
            }
        }
    }

    private func header(_ title: String) -> some View {
        Text(title).font(.footnote.weight(.semibold)).foregroundStyle(.secondary).textCase(.uppercase)
            .padding(.top, 8)
    }
}

private extension View {
    func onboardingDemoCard() -> some View {
        background(Color(.secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 22))
    }
}
