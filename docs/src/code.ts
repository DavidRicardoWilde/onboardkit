// Code samples shared by every language. Each has a SwiftUI and/or a Compose version;
// when it has both, the page shows a tab for each. Keep them in step with the README.

export interface Sample {
  swift?: string;
  kotlin?: string;
  swiftFile?: string;
  kotlinFile?: string;
  /** For a sample that is neither, such as a shell command. */
  plain?: { label: string; code: string; kind?: string };
}

export const samples = {
  install: {
    swiftFile: 'Package.swift',
    swift: `dependencies: [
    .package(url: "https://github.com/DavidRicardoWilde/onboardkit.git", .upToNextMinor(from: "0.5.0"))
],
targets: [
    .target(
        name: "MyApp",
        dependencies: [.product(name: "OnboardKit", package: "onboardkit")]
    )
]`,
    kotlinFile: 'settings.gradle.kts · app/build.gradle.kts',
    kotlin: `// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
        maven("https://jitpack.io")
    }
}

// app/build.gradle.kts
dependencies {
    implementation("com.github.DavidRicardoWilde:onboardkit:0.5.0")
}`,
  },
  quickStart: {
    swiftFile: 'ListsView.swift',
    swift: `import SwiftUI
import OnboardKit

struct ListsView: View {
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
            ListContent()
                .toolbar {
                    Button("Lists", systemImage: "square.stack") { }
                        .coachMarkTarget("switcher")
                    Button("Add", systemImage: "plus") { }
                        .coachMarkTarget("add")
                }
        }
        .coachMarkTour(tour)
        .onAppear { tour.startIfNeeded() }
    }
}`,
    kotlinFile: 'ListsScreen.kt',
    kotlin: `@Composable
fun ListsScreen() {
    val tour = rememberCoachMarkTour(
        id = "lists",
        steps = listOf(
            CoachMarkStep(target = "switcher", title = "Switch lists here",
                          message = "Each list is one part of your plan."),
            CoachMarkStep(target = "add", title = "Add a list",
                          message = "Start a list for anything you track each week.",
                          shape = CoachMarkSpotShape.Capsule),
        ),
    )
    LaunchedEffect(Unit) { tour.startIfNeeded() }

    Box(Modifier.fillMaxSize()) {
        ListContent(
            switcherModifier = Modifier.coachMarkTarget("switcher"),
            addModifier = Modifier.coachMarkTarget("add"),
        )
        CoachMarkHost(tour)
    }
}`,
  },
  runDemo: {
    plain: {
      label: 'TERMINAL',
      code: `# iOS: open in Xcode and run on an iPhone simulator
open Examples/OnboardKitDemo/OnboardKitDemo.xcodeproj

# Android: install on a running emulator
cd android
./gradlew :demo:installDebug`,
    },
  },
  agentSkill: {
    plain: {
      label: 'Terminal · Claude Code',
      code: `# Any agent that reads Agent Skills: Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI…
npx skills add DavidRicardoWilde/onboardkit

# Claude Code, as a plugin (type it in Claude Code)
/plugin install onboardkit --marketplace DavidRicardoWilde/onboardkit`,
    },
  },
  agentPrompt: {
    plain: {
      label: 'Prompt',
      kind: 'PROMPT',
      code: `Add OnboardKit (https://github.com/DavidRicardoWilde/onboardkit) to this app.
Read https://davidricardowilde.github.io/onboardkit/llms-full.txt first and follow it.

Build a first-run tour of <the screen> with these steps:
1. <control> – <what it does, in one sentence>
2. <control> – <what it does, in one sentence>

Show it once, keep the default style, localize the text the way the rest of the app does,
and build the project when you are done.`,
    },
  },
  agentsMd: {
    plain: {
      label: 'AGENTS.md',
      kind: 'MARKDOWN',
      code: `## Coach marks
This app uses OnboardKit for coach marks, feature tours and inline tips.
Before adding or changing one, read https://davidricardowilde.github.io/onboardkit/llms-full.txt
Keep tour ids stable; raise a tour's version to show a changed tour again.`,
    },
  },
  step: {
    swift: `CoachMarkStep(target: "backup",
              eyebrow: "Keep it safe",
              title: "Back up your plans",
              message: "Copies go to iCloud every night.",
              shape: .roundedRect(cornerRadius: 14),
              action: CoachMarkAction("Turn on backup") { settings.backup = true })`,
    kotlin: `CoachMarkStep(
    target = "backup",
    eyebrow = "Keep it safe",
    title = "Back up your plans",
    message = "Copies go to Drive every night.",
    shape = CoachMarkSpotShape.RoundedRect(14.dp),
    action = CoachMarkAction("Turn on backup") { settings.backup = true },
)`,
  },
  styles: {
    swift: `.coachMarkTour(tour)
.coachMarkStyle(.spotlightCard)   // the default
.coachMarkStyle(.popover)
.coachMarkStyle(.sheet)
.coachMarkStyle(.cutout)          // or CutoutCoachMarkStyle(feather: 16)`,
    kotlin: `CoachMarkHost(tour, style = CoachMarkStyle.SpotlightCard)   // the default
CoachMarkHost(tour, style = CoachMarkStyle.Popover)
CoachMarkHost(tour, style = CoachMarkStyle.Sheet)
CoachMarkHost(tour, style = CoachMarkStyle.Cutout(feather = 16.dp))`,
  },
  timing: {
    swift: `let tour = CoachMarkTour(id: "lists", steps: steps, timing: CoachMarkTiming(
    autoDismiss: .seconds(8),          // ends the tour after 8 s on one step
    autoDismissIndicator: .ring,       // .bar (default), .ring or .hidden
    minimumDwell: .seconds(2),         // Next counts down "Next in 2" first
    showDelay: .milliseconds(400),     // waits after the control appears
    patience: .seconds(3)              // gives up if no control appears
))`,
    kotlin: `val tour = rememberCoachMarkTour(
    id = "lists",
    steps = steps,
    timing = CoachMarkTiming(
        autoDismiss = 8.seconds,
        autoDismissIndicator = CoachMarkProgressIndicator.Ring,
        minimumDwell = 2.seconds,
        showDelay = 400.milliseconds,
        patience = 3.seconds,
    ),
)`,
  },
  once: {
    swift: `tour.startIfNeeded()        // first visit only
tour.start()                // always, from the first step
tour.start(at: 2)           // from the third step
tour.reset()                // forget it was seen

// Show it to everyone again after the feature changes
CoachMarkTour(id: "lists", version: 2, steps: steps)`,
    kotlin: `tour.startIfNeeded()        // first visit only
tour.start()                // always, from the first step
tour.start(step = 2)        // from the third step
tour.reset()                // forget it was seen

// Show it to everyone again after the feature changes
rememberCoachMarkTour(id = "lists", version = 2, steps = steps)`,
  },
  store: {
    swift: `final class AccountCoachMarkStore: CoachMarkStore {
    let account: Account
    init(account: Account) { self.account = account }

    func hasSeen(_ key: String) -> Bool { account.seenTips.contains(key) }
    func markSeen(_ key: String) { account.seenTips.insert(key) }
    func reset(_ key: String) { account.seenTips.remove(key) }
    func resetAll() { account.seenTips.removeAll() }
}

CoachMarkTour(id: "lists", steps: steps, store: AccountCoachMarkStore(account: account))`,
    kotlin: `class AccountCoachMarkStore(private val account: Account) : CoachMarkStore {
    override fun hasSeen(key: String) = key in account.seenTips
    override fun markSeen(key: String) { account.seenTips += key }
    override fun reset(key: String) { account.seenTips -= key }
}

rememberCoachMarkTour(id = "lists", steps = steps, store = AccountCoachMarkStore(account))`,
  },
  events: {
    swift: `tour.onEvent = { event in
    switch event {
    case let .stepShown(tour, index, target):
        analytics.log("coach_mark_step", ["tour": tour, "index": index, "target": target])
    case let .ended(tour, reason, index, duration):
        analytics.log("coach_mark_end", ["tour": tour, "reason": "\\(reason)",
                                         "index": index, "seconds": duration])
    }
}`,
    kotlin: `tour.onEvent = { event ->
    when (event) {
        is CoachMarkEvent.StepShown -> analytics.log("coach_mark_step", event.index)
        is CoachMarkEvent.Ended -> analytics.log("coach_mark_end", event.reason, event.duration)
    }
}`,
  },
  inline: {
    swift: `VStack {
    CoachMarkInlineTip(id: "lists.new",
                       title: "Your other lists live up here",
                       message: "Tap the stack to switch lists.",
                       actionTitle: "Show me") { tour.start() }
    ListContent()
}

Button("Lists", systemImage: "square.stack") { }
    .coachMarkBeacon(!tipDismissed)`,
    kotlin: `CoachMarkInlineTip(
    id = "lists.new",
    title = "Your other lists live up here",
    message = "Tap the stack to switch lists.",
    actionLabel = "Show me",
    onAction = { tour.start() },
)

IconButton(onClick = {}, modifier = Modifier.coachMarkBeacon(active = true)) {
    Icon(Icons.Filled.List, contentDescription = "Switch lists")
}`,
  },
  checklist: {
    swift: `@State private var setup = SetupChecklist(id: "setup", items: [
    SetupChecklistItem(id: "profile", title: "Add a profile", systemImage: "person.crop.circle.badge.plus"),
    SetupChecklistItem(id: "family", title: "Create your family", detail: "Under a minute", systemImage: "person.2"),
    SetupChecklistItem(id: "invite", title: "Invite a caregiver", systemImage: "envelope",
                       requires: "family", lockedNote: "Needs a family first")
])

var body: some View {
    ScrollView {
        SetupChecklistCard(setup) { item in open(item.id) } onShowAll: { showsSetup = true }
        Feed()
    }
    .sheet(isPresented: $showsSetup) {
        ScrollView { SetupChecklistList(setup) { item in open(item.id) } }
    }
    .onChange(of: hasFamily, initial: true) { setup.setDone("family", hasFamily) }
}`,
    kotlin: `val setup = rememberSetupChecklist(
    id = "setup",
    items = listOf(
        SetupChecklistItem("profile", "Add a profile", icon = Icons.Outlined.Face, isDone = hasProfile),
        SetupChecklistItem("family", "Create your family", detail = "Under a minute", isDone = hasFamily),
        SetupChecklistItem("invite", "Invite a caregiver", isDone = hasInvited,
            requires = "family", lockedNote = "Needs a family first"),
    ),
)

SetupChecklistCard(setup, onSelect = { open(it.id) }, onShowAll = { showSetup = true })

if (showSetup) {
    ModalBottomSheet(onDismissRequest = { showSetup = false }) {
        SetupChecklistList(setup, onSelect = { open(it.id) })
    }
}`,
  },
  firstUse: {
    swift: `@State private var guide = FirstUseGuide(id: "kicks", steps: [
    "Lie on your side, somewhere quiet",
    "Tap the circle each time you feel a move",
    "Tap Finish when you're done",
])

VStack {
    FirstUseGuideView(guide, title: "Your first count")
    KickCounter(onTap: { guide.advance(to: 2) }, onSave: { guide.finish() })
}`,
    kotlin: `val guide = rememberFirstUseGuide(
    id = "kicks",
    steps = listOf(
        "Lie on your side, somewhere quiet",
        "Tap the circle each time you feel a move",
        "Tap Finish when you're done",
    ),
)

Column {
    FirstUseGuideView(guide, title = "Your first count")
    KickCounter(onTap = { guide.advanceTo(2) }, onSave = { guide.finish() })
}`,
  },
  nudge: {
    swift: `@State private var backup = Nudge(id: "backup", maxDeclines: 2, snooze: .seconds(7 * 86_400))

NudgeCard(backup, when: records.count >= 10 && !backupOn, systemImage: "icloud",
          title: "\\(records.count) records, only on this iPhone",
          message: "Turn on backup so a lost or new phone doesn't lose them.",
          actionTitle: "Back up now",
          footnote: "Asks once more after a week, then only in Settings.") {
    showsBackup = true
}`,
    kotlin: `val backup = rememberNudge(id = "backup", maxDeclines = 2, snooze = 7.days)

NudgeCard(
    nudge = backup,
    condition = records.size >= 10 && !backupOn,
    title = "\${records.size} records, only on this phone",
    message = "Turn on backup so a lost or new phone doesn't lose them.",
    actionLabel = "Back up now",
    onAction = { showBackup = true },
    icon = Icons.Outlined.Warning,
    footnote = "Asks once more after a week, then only in Settings.",
)`,
  },
  pacer: {
    swift: `// At most one tour, hint or nudge per visit, app-wide.
.task { holdToMoveHint.startIfNeeded(pacer: .shared) }

// Nothing new while a timer runs.
GuidancePacer.shared.isPaused = timer.isRunning

// Before a nudge or a guide of your own:
if GuidancePacer.shared.claim("backup") { showsBackupNudge = true }

// When the app comes back to the foreground:
GuidancePacer.shared.startSession()`,
    kotlin: `// At most one tour, hint or nudge per visit, app-wide.
LaunchedEffect(Unit) { holdToMoveHint.startIfNeeded(GuidancePacer.shared) }

// Nothing new while a timer runs.
GuidancePacer.shared.isPaused = timer.isRunning

// Before a nudge or a guide of your own:
if (GuidancePacer.shared.claim("backup")) showBackupNudge = true

// When the app comes back to the foreground:
GuidancePacer.shared.startSession()`,
  },
  screens: {
    swift: `OnboardingPage(eyebrow: "Step 1", title: "Where are you in the journey?",
               actionTitle: "Continue", isActionEnabled: stage != nil, action: next,
               secondaryTitle: "Explore the app first", secondaryAction: { confirmsSkip = true }) {
    OnboardingChoiceList([
        OnboardingChoice(id: Stage.pregnant, title: "Pregnant", detail: "Week by week", systemImage: "heart"),
        OnboardingChoice(id: Stage.born, title: "Baby is here", systemImage: "figure.and.child.holdinghands",
                         badge: "Most people"),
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

MilestoneView(title: "First feed logged", message: "Next time it's one tap from Home.",
              actionTitle: "Invite family", action: invite,
              secondaryTitle: "Just me for now", secondaryAction: close)

TeachingEmptyState(systemImage: "book", title: "Moments worth sharing",
                   message: "Write a line, add a photo, mark a first.",
                   actionTitle: "Write the first entry", action: compose)`,
    kotlin: `OnboardingPage(
    eyebrow = "Step 1",
    title = "Where are you in the journey?",
    actionLabel = "Continue", actionEnabled = stage != null, onAction = ::next,
    secondaryLabel = "Explore the app first", onSecondary = { confirmSkip = true },
) {
    OnboardingChoiceList(
        choices = listOf(
            OnboardingChoice(Stage.Pregnant, "Pregnant", detail = "Week by week"),
            OnboardingChoice(Stage.Born, "Baby is here", badge = "Most people"),
        ),
        selection = stage,
        onSelect = { stage = it },
    )
}

SkipConfirmation(
    title = "Explore first? Sure.",
    consequences = listOf(
        SkipConsequence("backup", Icons.Outlined.Warning, "Backup is off", "Records stay only on this phone."),
    ),
    continueLabel = "Quick start", onContinue = ::quickStart, onSkip = ::enterApp,
)

Milestone(title = "First feed logged", actionLabel = "Invite family", onAction = ::invite)

TeachingEmptyState(
    icon = Icons.Outlined.Create,
    title = "Moments worth sharing",
    message = "Write a line, add a photo, mark a first.",
    actionLabel = "Write the first entry", onAction = ::compose,
)`,
  },
  theme: {
    swift: `ContentView()
    .coachMarkTheme(CoachMarkTheme(
        dim: .black.opacity(0.6),
        accent: .orange,
        primaryFill: .orange,
        primaryLabel: .white,
        cornerRadius: 20
    ))`,
    kotlin: `CompositionLocalProvider(
    LocalCoachMarkTheme provides CoachMarkTheme(accent = Orange, primaryFill = Orange),
) {
    AppContent()
}

// or for one host
CoachMarkHost(tour, theme = CoachMarkTheme(accent = Orange))`,
  },
  custom: {
    swift: `struct BannerStyle: CoachMarkStyle {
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

ContentView().coachMarkStyle(BannerStyle())`,
    kotlin: `object BannerStyle : CoachMarkStyle {
    @Composable
    override fun Content(scope: CoachMarkStyleScope) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            Row(Modifier.background(MaterialTheme.colorScheme.surface).padding(16.dp)) {
                Text(scope.step.title)
                Button(onClick = scope::next, enabled = scope.canAdvance) {
                    Text(scope.primaryLabel())
                }
            }
        }
    }
}

CoachMarkHost(tour, style = BannerStyle)`,
  },
  testing: {
    swift: `// In the app's startup, for UI tests and screenshot runs
CoachMarkTour.isEnabled = !ProcessInfo.processInfo.arguments.contains("-uiTesting")

// In unit tests: a fresh store every time
CoachMarkTour(id: "lists", steps: steps, store: InMemoryCoachMarkStore())`,
    kotlin: `// In instrumented tests and screenshot runs
CoachMarkTour.isEnabled = false

// In unit tests: a fresh store every time
CoachMarkTour("lists", steps, InMemoryCoachMarkStore())`,
  },
} satisfies Record<string, Sample>;

export type SampleKey = keyof typeof samples;
