# OnboardKit

Coach marks, feature tours and the rest of onboarding for SwiftUI and Jetpack Compose.

OnboardKit points at a control, says what it does, and gets out of the way. The tour
logic (which step is showing, when Next unlocks, when to give up, whether the user has
seen it) is separate from how a step is drawn. Every step is drawn by a `CoachMarkStyle`:
pick one of the four built in, or write your own.

- **Four overlay styles, one API.** A spotlight with a card beside the control, a popover
  bubble that blocks nothing, a ring with a sheet at the screen's edge, or a soft-edged
  cutout with large type on the dark. Switch with one line.
- **An inline tip too.** `CoachMarkInlineTip` takes its place in your layout instead of
  covering the screen, and `coachMarkBeacon` pulses on the control it talks about.
- **The rest of onboarding.** A setup checklist that follows the person around, a
  first-use guide beside the real controls, just-in-time nudges that take no for an
  answer, a first-win screen, choice lists, an honest skip, and empty states that teach.
  See [Onboarding patterns](#onboarding-patterns).
- **Timing you choose.** Auto-dismiss after a number of seconds, with a draining bar or a
  ring. A minimum time before Next, shown as a countdown on the button. A delay before
  showing, so the screen can settle.
- **Shows once.** A tour remembers it was seen, by id and version. Bump the version when
  the feature changes and it shows again.
- **Waits for its controls.** A step whose control is not on screen is skipped. If none
  appear, the tour ends quietly and is not marked as seen.
- **Steps that do things.** Give a step its own button, such as "Turn on backup", and the
  tour does the setup rather than only pointing at it.
- **Events for analytics.** Each step shown, and how and when the tour ended.
- **Accessible.** VoiceOver and TalkBack read the step and position. Reduce Motion is
  honoured, and the text scales with the user's font size.
- **Localized** into English, Simplified and Traditional Chinese, Japanese, Korean and
  Spanish.

**iOS:** iOS 17+, Swift 5.10+, no dependencies beyond SwiftUI.
**Android:** API 24+, Kotlin 2.0, Jetpack Compose (BOM 2024.12 or later).

## Contents

- [Documentation website](#documentation-website)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Use with AI coding agents](#use-with-ai-coding-agents)
- [Running the examples](#running-the-examples)
- [Steps](#steps)
- [Styles](#styles)
- [Timing](#timing)
- [Showing once](#showing-once)
- [Events](#events)
- [Inline tips](#inline-tips)
- [Onboarding patterns](#onboarding-patterns)
- [Theming](#theming)
- [Writing your own style](#writing-your-own-style)
- [Accessibility](#accessibility)
- [Localization](#localization)
- [Testing your code](#testing-your-code)
- [Architecture](#architecture)
- [License](#license)

## Documentation website

Live docs: [davidricardowilde.github.io/onboardkit](https://davidricardowilde.github.io/onboardkit/) (English, Simplified and Traditional Chinese, Japanese, Korean, and Spanish), with screenshots of every style on both platforms.

To run the Astro site locally from `docs/`:

```sh
cd docs
npm install
npm run dev
```

Run `npm run build` to type-check and generate the static site in `docs/dist/`.

## Installation

### Swift Package Manager

```swift
// Package.swift
dependencies: [
    .package(url: "https://github.com/DavidRicardoWilde/onboardkit.git", .upToNextMinor(from: "0.5.0"))
],
targets: [
    .target(
        name: "MyApp",
        dependencies: [.product(name: "OnboardKit", package: "onboardkit")]
    )
]
```

In Xcode, use **File › Add Package Dependencies…**, enter
`https://github.com/DavidRicardoWilde/onboardkit`, and add the `OnboardKit` library
to your app target.

Releases follow [semantic versioning](https://semver.org). Before 1.0 a minor release may
change the API, so `.upToNextMinor(from:)` is the safe requirement.

### Gradle

The Android library is built from this repository by [JitPack](https://jitpack.io).
Add the repository, then the dependency:

```kotlin
// settings.gradle.kts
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
}
```

To work on the library and an app side by side, include the module directly instead:

```kotlin
// settings.gradle.kts
include(":coachmarkkit")
project(":coachmarkkit").projectDir = file("../onboardkit/android/coachmarkkit")
```

## Quick start

Mark each control with an id, describe the steps, and attach the tour to the screen.

### SwiftUI

```swift
import SwiftUI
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
}
```

### Jetpack Compose

```kotlin
@Composable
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
}
```

The first step waits until its control is on screen, dims everything else, and shows a
card beside it. Next moves on, Skip tour ends it, and the tour is remembered as seen.

## Use with AI coding agents

OnboardKit ships an [Agent Skill](skills/onboardkit/SKILL.md): instructions that teach
a coding agent the API and the mistakes to avoid, on both platforms. Agent Skills are an
open format read by Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and others.
Install it from your app's folder:

```sh
npx skills add DavidRicardoWilde/onboardkit
```

In Claude Code you can install it as a plugin instead:

```
/plugin install onboardkit --marketplace DavidRicardoWilde/onboardkit
```

Agents that read the web need no install. The docs site publishes
[`llms.txt`](https://davidricardowilde.github.io/onboardkit/llms.txt) and
[`llms-full.txt`](https://davidricardowilde.github.io/onboardkit/llms-full.txt), the
skill, its API reference and this README in one file. Paste this into your agent to start:

```text
Add OnboardKit (https://github.com/DavidRicardoWilde/onboardkit) to this app.
Read https://davidricardowilde.github.io/onboardkit/llms-full.txt first and follow it.

Build a first-run tour of <the screen> with these steps:
1. <control> – <what it does, in one sentence>
2. <control> – <what it does, in one sentence>

Show it once, keep the default style, localize the text the way the rest of the app does,
and build the project when you are done.
```

The [AI agents page](https://davidricardowilde.github.io/onboardkit/ai-agents/) of the
docs has the same guide in every language, and lines to add to your app's `AGENTS.md`.

## Running the examples

**iOS.** Open `Examples/OnboardKitDemo/OnboardKitDemo.xcodeproj` in Xcode 16 or later,
choose an iPhone simulator, and run. The demo uses this checkout as a local package, so
library changes appear on the next build. Its settings screen switches between the styles
and every timing option, and shows the events as they arrive.

**Android.** Open the `android/` folder in Android Studio and run the `demo`
configuration, or from the command line:

```sh
cd android
./gradlew :demo:installDebug
```

The Android demo has the same settings screen and sample page as the iOS one.

## Steps

| Property | Default | Meaning |
| --- | --- | --- |
| `target` | — | The id given to `coachMarkTarget` on the control. |
| `title` | — | The headline. |
| `message` | — | One or two sentences on what the control does. |
| `eyebrow` | `nil` | A short label over the title, such as "New". |
| `shape` | circle | The spotlight's shape: circle, capsule, or rounded rectangle with a corner radius. |
| `accent` | the theme's | Colours the eyebrow, step dots and progress for this step. |
| `action` | `nil` | A button of the step's own. Tapping it ends the tour, then runs the action. |
| `minimumDwell` | the tour's | This step's minimum time before Next. |
| `prepare` | `nil` | Brings the control on screen before the step shows, such as a scroll to it. |

```swift
CoachMarkStep(target: "backup",
              eyebrow: "Keep it safe",
              title: "Back up your plans",
              message: "Copies go to iCloud every night.",
              shape: .roundedRect(cornerRadius: 14),
              action: CoachMarkAction("Turn on backup") { settings.backup = true })
```

A tour with one step is a single coach mark: it shows **Got it** instead of Next and
leaves out the step dots and Skip.

Steps whose control is not on screen when the tour reaches them are passed over, and Back
returns only to steps that were shown. If no step's control appears within the
`patience` time, the tour ends with `.unavailable` and is not marked as seen.

### Controls further down a scrolling page

Give a step `prepare` to scroll its control into view. The tour runs it on a later turn
of the main loop, never inside a view update (where `ScrollViewProxy.scrollTo` asserts),
and skips it if the tour has ended or moved on by then. It then waits up to `patience`
for the control instead of passing the step over; between steps the blocking styles keep
the screen dimmed and take every touch, so the page can't be used half way through a
tour. If the control never appears, the tour moves on to the next step, or finishes.

```swift
struct SettingsView: View {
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
```

```kotlin
val listState = rememberLazyListState()
val scope = rememberCoroutineScope()
val tour = rememberCoachMarkTour(
    id = "settings",
    steps = listOf(
        CoachMarkStep(
            target = "backup",
            title = "Back up your plans",
            message = "Copies go to iCloud every night.",
            prepare = { scope.launch { listState.animateScrollToItem(backupRow) } },
        ),
    ),
)
```

## Styles

```swift
.coachMarkTour(tour)
.coachMarkStyle(.spotlightCard)   // the default
.coachMarkStyle(.popover)
.coachMarkStyle(.sheet)
.coachMarkStyle(.cutout)          // or CutoutCoachMarkStyle(feather: 16)
```

```kotlin
CoachMarkHost(tour, style = CoachMarkStyle.SpotlightCard)   // the default
CoachMarkHost(tour, style = CoachMarkStyle.Popover)
CoachMarkHost(tour, style = CoachMarkStyle.Sheet)
CoachMarkHost(tour, style = CoachMarkStyle.Cutout(feather = 16.dp))
```

| Style | Looks like | Blocks the app | Best for |
| --- | --- | --- | --- |
| Spotlight card | A dim with a ring around the control and a card beside it, with an arrow. | Yes | A first-run tour of a screen. |
| Popover | A small bubble pointing at the control, with no dim. | No | A light hint the user can ignore and keep working. |
| Sheet | A ring on the control and the explanation in a sheet at the bottom, or the top when the control is low. | Yes | Longer text, or controls near the screen's edge. |
| Cutout | A deep dim with a soft-edged hole and large white type set on the dark. | Yes | A region, card or row rather than one button. |
| Inline tip | A card in your layout and a pulsing beacon on the control. | No | Something new on a screen the user already knows. |

In the blocking styles, a tap on the dim skips a tour or closes a single coach mark. The
back gesture on Android and the escape gesture on iOS skip too. With a popover, the rest of the app keeps working while the bubble shows.

## Timing

```swift
let tour = CoachMarkTour(id: "lists", steps: steps, timing: CoachMarkTiming(
    autoDismiss: .seconds(8),          // ends the tour after 8 s with no interaction
    autoDismissIndicator: .ring,       // .bar (default), .ring or .hidden
    minimumDwell: .seconds(2),         // Next counts down "Next in 2" first
    showDelay: .milliseconds(400),     // waits after the control appears
    patience: .seconds(3)              // gives up if no control appears
))
```

```kotlin
CoachMarkTiming(
    autoDismiss = 8.seconds,
    autoDismissIndicator = CoachMarkProgressIndicator.Ring,
    minimumDwell = 2.seconds,
    showDelay = 400.milliseconds,
    patience = 3.seconds,
)
```

| Option | Default | Meaning |
| --- | --- | --- |
| `autoDismiss` | `nil` | Ends the tour with `.timedOut` after this long on one step. Each new step starts the clock again, and it pauses while a finger is on the screen. |
| `autoDismissIndicator` | bar | How the time left is drawn: a bar that drains along the foot, a ring around the close button where the style has one, or nothing. |
| `minimumDwell` | zero | Next stays disabled for this long on each step, filling as it counts down. Skip always works. A step's own `minimumDwell` overrides it. |
| `showDelay` | zero | A pause after the control is found, so a screen that is still animating can settle. |
| `patience` | 3 s | How long to wait for any step's control before ending with `.unavailable`. |

The clocks pause while the app is in the background, and with VoiceOver or TalkBack
running auto-dismiss is turned off so a step never leaves mid-sentence.

### Taps on the dim and Back

A tap on the dim skips a tour, or closes a single coach mark. When people often tap
the page underneath by mistake, keep the tour open instead; Next, Done, the step's
action and Skip tour stay the ways out. Back can be turned off too, for short tours
whose cards already carry a step action beside Next.

```swift
let tour = CoachMarkTour(id: "lists", steps: steps, outsideTap: .ignore, allowsBack: false)
```

```kotlin
val tour = rememberCoachMarkTour("lists", steps, outsideTap = CoachMarkOutsideTap.Ignore, allowsBack = false)
```

## Showing once

`startIfNeeded()` starts the tour unless it has been seen, and returns whether it started.
`start()` starts it regardless, which suits a "Show me around" button. A tour is
recorded as seen when it is finished, skipped, timed out, or ended by its action; not when
it is cancelled or its controls never appeared.

```swift
tour.startIfNeeded()        // first visit only
tour.start()                // always, from the first step
tour.start(at: 2)           // from the third step
tour.reset()                // forget it was seen
```

The seen state is keyed by `id` and `version`. Raise `version` when the feature changes
and everyone sees the tour again.

On iOS the state lives in `UserDefaults.standard` with the prefix `coachMarkKit.seen.`.
On Android it lives in a `SharedPreferences` file named `coachMarkKit`. To keep it
somewhere else, such as your account settings, pass a `store` that conforms to
`CoachMarkStore`. `InMemoryCoachMarkStore` keeps nothing between launches.

## Events

```swift
tour.onEvent = { event in
    switch event {
    case let .stepShown(tour, index, target):
        analytics.log("coach_mark_step", ["tour": tour, "index": index, "target": target])
    case let .ended(tour, reason, index, duration):
        analytics.log("coach_mark_end", ["tour": tour, "reason": "\(reason)", "index": index, "seconds": duration])
    }
}
```

```kotlin
tour.onEvent = { event ->
    when (event) {
        is CoachMarkEvent.StepShown -> analytics.log("coach_mark_step", event.index)
        is CoachMarkEvent.Ended -> analytics.log("coach_mark_end", event.reason, event.duration)
    }
}
```

| End reason | When |
| --- | --- |
| `finished` | Done on the last step, or Got it on a single coach mark. |
| `skipped` | Skip tour, a tap on the dim, or the back gesture. |
| `action` | The step's own action button. |
| `timedOut` | Auto-dismiss ran out. |
| `unavailable` | No step's control appeared in time, the tour was cancelled, or its screen closed. Not recorded as seen. |

## Inline tips

An inline tip sits in your layout. Nothing is blocked and the page still scrolls. It
remembers being dismissed, so it shows once.

```swift
VStack {
    CoachMarkInlineTip(id: "lists.new",
                       title: "Your other lists live up here",
                       message: "Tap the stack to switch lists.",
                       actionTitle: "Show me") { tour.start() }
    ListContent()
}

Button("Lists", systemImage: "square.stack") { }
    .coachMarkBeacon(!tipDismissed)
```

```kotlin
CoachMarkInlineTip(
    id = "lists.new",
    title = "Your other lists live up here",
    message = "Tap the stack to switch lists.",
    actionLabel = "Show me",
    onAction = { tour.start() },
)

IconButton(onClick = {}, modifier = Modifier.coachMarkBeacon(active = true)) { … }
```

The beacon's pulse stops when Reduce Motion is on, or when animations are turned off in
Android's developer options.

## Onboarding patterns

Coach marks point at things. Most people who skip onboarding need more than that: a
list of what's left to set up, a nudge at the right moment, a guiding hand the first
time they use a feature, and an honest exit. OnboardKit has a component for each of
these, drawn with the same theme as the coach marks.

| Pattern | SwiftUI | Compose | Use it for |
|---|---|---|---|
| Setup checklist | `SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList` | `rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList` | A card on the home screen with what's left to set up, in any order. Thanks the person once when it's all done. |
| Coach marks and tours | `CoachMarkTour` | `CoachMarkTour` | Pointing at a control and saying what it does. See [Steps](#steps). |
| One hint at a time | `GuidancePacer` | `GuidancePacer` | At most one tour, hint or nudge per visit, and none while something else is going on. |
| Learn by doing | `FirstUseGuide`, `FirstUseGuideView` | `rememberFirstUseGuide`, `FirstUseGuideView` | Numbered instructions beside the real controls the first time a feature is used. |
| First win | `MilestoneView` | `Milestone` | Celebrating the first real result, and offering the next step while it's fresh. |
| Just-in-time nudge | `Nudge`, `NudgeCard` | `rememberNudge`, `NudgeCard` | Raising something, such as backup, when it starts to matter. "Not now" snoozes it, and it stops asking after a few. |
| Empty state that teaches | `TeachingEmptyState` | `TeachingEmptyState` | An empty list that explains what goes there and offers the first step. |
| One question, big answers | `OnboardingChoiceList` | `OnboardingChoiceList` | The one thing onboarding must ask: stage, role, backup choice, new or joining. |
| Onboarding screen | `OnboardingPage` | `OnboardingPage` | A full-screen step with title, content and buttons pinned to the bottom. |
| Honest skip | `SkipConfirmationView` | `SkipConfirmation` | What skipping leaves undone, a short way back in, and the skip itself. |

Your app owns the facts, such as whether a family exists; the components own the
rest: progress, what's next, snoozes, and what has been seen. Everything that
remembers takes a store, so tests and previews use `InMemoryCoachMarkStore` or
`InMemoryNudgeStore`. `CoachMarkTour.isEnabled = false` turns them all off for UI tests.

### Setup checklist

```swift
@State private var setup = SetupChecklist(id: "setup", items: [
    SetupChecklistItem(id: "profile", title: "Add a profile", systemImage: "person.crop.circle.badge.plus"),
    SetupChecklistItem(id: "family", title: "Create your family", detail: "Under a minute", systemImage: "person.2"),
    SetupChecklistItem(id: "invite", title: "Invite a caregiver", systemImage: "envelope",
                       requires: "family", lockedNote: "Needs a family first"),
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
}
```

```kotlin
val setup = rememberSetupChecklist(
    id = "setup",
    items = listOf(
        SetupChecklistItem("profile", "Add a profile", isDone = hasProfile),
        SetupChecklistItem("family", "Create your family", detail = "Under a minute", isDone = hasFamily),
        SetupChecklistItem("invite", "Invite a caregiver", isDone = hasInvited, requires = "family", lockedNote = "Needs a family first"),
    ),
)

SetupChecklistCard(setup, onSelect = { open(it.id) }, onShowAll = { showSetup = true })
```

The card shows progress, the next task that isn't waiting on another, and a close
button that hides it (`show()` brings it back, such as from a Settings row). When every
task is done it says "You're all set" once, then disappears for good. Give the
checklist `sections` to group tasks by stage, and raise its `version` when new tasks
appear, such as at a birth or a plan upgrade, to bring the card back.

Mark a task `isStarted` when it is begun but not finished, and the card offers to pick it
up where the person left off rather than start it. Pass `allowsHiding: false` when setup
must be finished, or when your app decides itself when the card shows; the card then has
no close button.

The card has two styles. `.nextTask`, the default, is compact: progress and the next task.
`.allTasks` lists every task in order, with a Start (or Continue) button on the next one, a
count such as "1 of 4" and an `eyebrow` over the heading ("Get started" if you pass none).
Leave out `onShowAll` there if the list says enough.

```swift
SetupChecklistCard(setup, style: .allTasks) { item in open(item.id) }
```

```kotlin
SetupChecklistCard(setup, onSelect = { open(it.id) }, style = SetupChecklistCardStyle.AllTasks)
```

Give a task `isSkipped` along with `isDone` when the person passed it over: it counts as
done, but gets a grey dash instead of a tick.

### Learn by doing

```swift
@State private var guide = FirstUseGuide(id: "kicks", steps: [
    "Lie on your side, somewhere quiet",
    "Tap the circle each time you feel a move",
    "Tap Finish when you're done",
])

VStack {
    FirstUseGuideView(guide, title: "Your first count")
    KickCounter(onTap: { guide.advance(to: 2) }, onSave: { guide.finish() })
}
```

```kotlin
val guide = rememberFirstUseGuide(id = "kicks", steps = listOf("Lie on your side", "Tap for each move", "Tap Finish"))
FirstUseGuideView(guide, title = "Your first count")
KickCounter(onTap = { guide.advanceTo(2) }, onSave = { guide.finish() })
```

Steps only move forward. `finish()` hides the guide for good; it is called when the
person does the real thing, not when they read the last step.

### Just-in-time nudge

```swift
@State private var backup = Nudge(id: "backup", maxDeclines: 2, snooze: .seconds(7 * 86_400))

NudgeCard(backup, when: records.count >= 10 && !backupOn, systemImage: "icloud",
          title: "\(records.count) records, only on this iPhone",
          message: "Turn on backup so a lost or new phone doesn't lose them.",
          actionTitle: "Back up now",
          footnote: "Asks once more after a week, then only in Settings.") { showsBackup = true }
```

```kotlin
val backup = rememberNudge(id = "backup", maxDeclines = 2, snooze = 7.days)
NudgeCard(
    nudge = backup,
    condition = records.size >= 10 && !backupOn,
    title = "${records.size} records, only on this phone",
    message = "Turn on backup so a lost or new phone doesn't lose them.",
    actionLabel = "Back up now",
    onAction = { showBackup = true },
)
```

The condition is yours. The nudge adds its own rules: once accepted it never shows
again, "Not now" snoozes it, and after `maxDeclines` it stops asking. Call
`nudge.isDue(when:)` (`isDue(condition)` on Android) to drive your own UI instead of the card.

### One hint at a time

```swift
.task { hint.startIfNeeded(pacer: .shared) }
```

```kotlin
LaunchedEffect(Unit) { hint.startIfNeeded(GuidancePacer.shared) }
```

`GuidancePacer.shared` allows one piece of guidance per session. Set `isPaused` while a
timer runs or a sheet is open, call `claim(id)` before showing a nudge or a guide, and
call `startSession()` when the app returns to the foreground.

### Screens: choices, first win, honest skip, empty states

```swift
OnboardingPage(eyebrow: "Step 1", title: "Where are you in the journey?",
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
                   actionTitle: "Write the first entry", action: compose)
```

```kotlin
OnboardingPage(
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
    consequences = listOf(SkipConsequence("backup", Icons.Outlined.CloudOff, "Backup is off", "Records stay only on this phone.")),
    continueLabel = "Quick start", onContinue = ::quickStart, onSkip = ::enterApp,
)

Milestone(title = "First feed logged", actionLabel = "Invite family", onAction = ::invite)

TeachingEmptyState(icon = Icons.Outlined.Book, title = "Moments worth sharing", message = "Write a line, add a photo, mark a first.")
```

These four keep no state. `MilestoneView` is usually shown once: keep a key in a
`CoachMarkStore` (`store.hasSeen("firstFeed")`, then `markSeen`). On Android, pass
icons as `ImageVector`s; on iOS, as SF Symbol names.

## Theming

```swift
.coachMarkTheme(CoachMarkTheme(
    dim: .black.opacity(0.6),
    accent: .orange,
    primaryFill: .orange,
    primaryLabel: .white,
    cornerRadius: 20
))
```

```kotlin
CompositionLocalProvider(LocalCoachMarkTheme provides CoachMarkTheme(accent = Orange, primaryFill = Orange)) {
    CoachMarkHost(tour)
}
// or
CoachMarkHost(tour, theme = CoachMarkTheme(accent = Orange))
```

| Token | Default | Used for |
| --- | --- | --- |
| `dim` | dark plum, 66% | The dim behind the spotlight card and sheet. |
| `deepDim` | darker plum, 93% | The cutout style's dim and its text scrim. |
| `ring` | white, 95% | The ring around the control. |
| `ringWidth` | 3 | Its width. |
| `surface` | system background | Cards and sheets. |
| `accent` | the app's accent | Eyebrows, step dots and progress. |
| `primaryFill`, `primaryLabel` | deep plum on white (pale lilac on dark plum in dark mode) | The primary button and the popover's bubble. |
| `cardBorder` | the label colour at 8% | The hairline around the onboarding cards. |
| `done` | the accent | A finished task's tick on the `.allTasks` setup card. |
| `secondaryText` | the system's secondary colour | Secondary text on the setup checklist's card and list. |
| `cornerRadius` | 26 | Cards and sheets. |

On Android, a token left `Color.Unspecified` is taken from the Material theme.

## Writing your own style

A style receives everything it needs to draw one step: the step, its position in the
tour, the control's frame, the container's size and safe area, the dwell and
auto-dismiss progress, and the actions for its buttons.

```swift
struct BannerStyle: CoachMarkStyle {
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
```

```kotlin
object BannerStyle : CoachMarkStyle {
    @Composable
    override fun Content(scope: CoachMarkStyleScope) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            Row(Modifier.background(MaterialTheme.colorScheme.surface).padding(16.dp)) {
                Text(scope.step.title)
                Button(onClick = scope::next, enabled = scope.canAdvance) { Text(scope.primaryLabel()) }
            }
        }
    }
}
```

A style takes every touch by default. To let the app keep working, as the popover does,
return `false` from `blocksInteraction` and report the area the style draws in
(`setInteractiveFrame(_:)` on iOS, `setInteractiveBounds(_:)` on Android); touches
elsewhere then reach the app. The built-in styles
share their geometry through `CoachMarkLayout`, which places a card beside a target and
keeps it inside the safe area. You can use it in your own styles too.

## Accessibility

- The coach mark is a group the screen reader enters: eyebrow, title, message, the
  position as "Step 2 of 3", then named buttons. The escape gesture on iOS and Back on
  Android skip the tour.
- With VoiceOver or TalkBack on, auto-dismiss is off, so a step never leaves while it is
  being read.
- Reduce Motion shortens the overlay's fade, removes the button's fill animation, and
  stops the beacon's pulse.
- Text uses the system text styles and grows with Dynamic Type and Android's font size.
  A card that would not fit on its preferred side of the control goes on the other.
- Text and buttons follow the app's layout direction, including right-to-left.

## Localization

The built-in labels (Next, Done, Got it, Back, Skip tour, Close, New, Not now, Step 2 of 3,
Next in 2) are translated into English, Simplified Chinese, Traditional Chinese,
Japanese, Korean and Spanish. Your step text is yours to localize: on iOS the
`LocalizedStringKey` initializers look it up in your app's strings; on Android pass
`stringResource(…)`.

## Testing your code

Set `CoachMarkTour.isEnabled = false` in UI tests and screenshot runs and no tour or inline
tip will appear. Give a tour an `InMemoryCoachMarkStore` in unit tests so it starts fresh
every time.

```swift
CoachMarkTour.isEnabled = !ProcessInfo.processInfo.arguments.contains("-uiTesting")
```

```kotlin
CoachMarkTour.isEnabled = false
```

## Architecture

```
Sources/OnboardKit/              SwiftUI package
  CoachMarkTour.swift              The tour: phases, dwell, auto-dismiss, seen state, events
  CoachMarkTarget.swift            .coachMarkTarget(_:) and the frame registry
  CoachMarkPresenter.swift         .coachMarkTour(_:): an overlay window driven by a display link
  CoachMarkLayout.swift            Pure geometry: where a card or bubble goes
  CoachMarkStyle.swift             The style protocol and its configuration
  Styles/                          The four built-in styles and shared pieces
  CoachMarkInlineTip.swift         The inline tip and beacon
Tests/OnboardKitTests/           Layout and tour tests
Examples/OnboardKitDemo/         The iOS demo app

android/coachmarkkit/              Compose library (package dev.onboardkit), same structure
android/demo/                      The Android demo app
```

Both platforms share one design: the tour is plain state with a clock passed in, so it is
tested without a UI, and the overlay only reads it. On iOS the overlay is a pass-through
window above your app; on Android it is a popup over the activity's window.

## License

MIT. See [LICENSE](LICENSE).
