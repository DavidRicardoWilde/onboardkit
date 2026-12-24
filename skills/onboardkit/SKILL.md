---
name: onboardkit
description: Adds coach marks, feature tours, inline tips and the rest of onboarding (setup checklists, just-in-time nudges, first-use guides, first-win screens, choice lists, skip confirmations, teaching empty states) to SwiftUI (iOS 17+) and Jetpack Compose (Android API 24+) apps with OnboardKit. Use when the user wants to point at a control and explain it, build a first-run or "what's new" tour, show a tip once, help people who skipped onboarding finish setup, or mentions OnboardKit, coachMarkTarget, coachMarkTour, CoachMarkHost, SetupChecklist or Nudge.
license: MIT
metadata:
  library-version: "0.5.0"
  repository: https://github.com/DavidRicardoWilde/onboardkit
---

# OnboardKit

OnboardKit points at a control, says what it does, and remembers that the user saw it.
One API on SwiftUI and Jetpack Compose: a `CoachMarkTour` holds the steps and state,
controls are tagged with `coachMarkTarget(id)`, and a style draws each step.

## Workflow

1. **Find the platform.** An Xcode project or `Package.swift` means SwiftUI; a Gradle
   build with Compose means Android. Do both if the app has both.
2. **Install** (skip if `OnboardKit` / `dev.onboardkit` is already imported):
   - Swift Package Manager: `https://github.com/DavidRicardoWilde/onboardkit.git`,
     `.upToNextMinor(from: "0.5.0")`, product `OnboardKit`, package `onboardkit`.
     For an Xcode project with no `Package.swift`, tell the user to add it under
     **File › Add Package Dependencies…** unless you can edit the project safely.
   - Gradle: add `maven("https://jitpack.io")` to `dependencyResolutionManagement.repositories`
     in `settings.gradle.kts`, then
     `implementation("com.github.DavidRicardoWilde:onboardkit:0.5.0")`.
3. **Tag each control** the tour talks about with a unique, stable id.
4. **Describe the steps** and create the tour once per screen.
5. **Attach the tour** to the screen and start it with `startIfNeeded()`.
6. **Build**, then tell the user how to see the tour again (`tour.reset()`, or delete
   the app), because it shows only once.

## SwiftUI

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
        .coachMarkStyle(.spotlightCard)   // optional; the default
        .onAppear { tour.startIfNeeded() }
    }
}
```

## Jetpack Compose

```kotlin
import dev.onboardkit.*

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
        CoachMarkHost(tour)   // last, so it sits above the content
    }
}
```

## Rules that prevent the common mistakes

- **Ids must match exactly.** `CoachMarkStep(target:)` uses the same string as
  `coachMarkTarget(_:)`. A step whose control is not on screen is skipped; if no control
  appears within `patience` (3 s), the tour ends as `.unavailable` and shows again next time.
- **A control further down a scrolling page needs `prepare`.** Give its step
  `prepare: { proxy.scrollTo("id", anchor: .center) }` (Compose:
  `prepare = { scope.launch { listState.animateScrollToItem(i) } }`) instead of scrolling
  yourself before `start()`; the tour runs it after the view update and waits for the control.
- **Create the tour once.** SwiftUI: `@State private var tour = CoachMarkTour(…)`
  (it is `@Observable`; never a computed property or `let` in `body`). Compose:
  `rememberCoachMarkTour(…)`, never `CoachMarkTour(…)` inside a composable.
- **Use `startIfNeeded()` for first-run tours**, `start()` only for an explicit
  "Show me around" button. Swift: `start(at: 2)`; Kotlin: `start(2)`.
- **SwiftUI modifier order:** put `.coachMarkStyle(_:)` and `.coachMarkTheme(_:)` on or
  outside the view that has `.coachMarkTour(_:)` (after it in the chain); they are read
  from that view's environment. The tour draws in its own window, so it may be attached to
  the `NavigationStack` and still cover sheets, toolbars and the status bar.
- **SwiftUI toolbars:** put `coachMarkTarget` on the `Button` or `Menu` itself, never
  inside its label, and use an icon-only control there. A toolbar `Menu` with a `Label`
  becomes a UIKit bar button and is never found; giving the control
  `.accessibilityIdentifier(sameId)` is the fallback.
- **Compose:** `CoachMarkHost(tour)` must be in the composition while the tour runs; put it
  last in the screen's root `Box`. Targets inside dialogs and bottom sheets work. A screen
  that leaves composition cancels its tour without marking it seen.
- **Version bumps re-show a tour:** `CoachMarkTour(id:version:)` /
  `rememberCoachMarkTour(id, steps, version = 2)`. Don't rename the id for that.
- **Step text:** Swift takes `LocalizedStringKey` (looked up in the app's strings) or
  `Text`; Kotlin takes `String`, so pass `stringResource(…)`. Built-in labels (Next,
  Skip tour, Got it…) are already localized in en, zh-Hans, zh-Hant, ja, ko, es.
- **UI tests and screenshots:** set `CoachMarkTour.isEnabled = false` at launch.
  In unit tests pass `store: InMemoryCoachMarkStore()`.
- **Platforms:** iOS 17+ only on Apple (no macOS); Android API 24+, Kotlin 2.0, Compose
  BOM 2024.12 or later. Don't add other dependencies.

## Beyond coach marks: pick the pattern

Match what the user describes to one component. Don't build these by hand.

| The user wants… | SwiftUI | Compose |
| --- | --- | --- |
| A "finish setting up" card with progress | `SetupChecklist` + `SetupChecklistCard` (+ `SetupChecklistList` in a sheet) | `rememberSetupChecklist` + `SetupChecklistCard` / `SetupChecklistList` |
| To point at a control | `CoachMarkTour` (above) | `CoachMarkTour` (above) |
| Only one hint per visit | `tour.startIfNeeded(pacer: .shared)`, `GuidancePacer.claim(_:)` | `tour.startIfNeeded(GuidancePacer.shared)` |
| Coach the first real use of a feature | `FirstUseGuide` + `FirstUseGuideView` | `rememberFirstUseGuide` + `FirstUseGuideView` |
| Ask about backup/invites when it matters | `Nudge` + `NudgeCard(_:when:…)` | `rememberNudge` + `NudgeCard(nudge, condition, …)` |
| Celebrate a first result, offer the next step | `MilestoneView` | `Milestone` |
| An empty list that explains itself | `TeachingEmptyState` | `TeachingEmptyState` |
| A question with big tappable answers | `OnboardingChoiceList` | `OnboardingChoiceList` |
| A full-screen onboarding step | `OnboardingPage` | `OnboardingPage` |
| "Are you sure you want to skip?" | `SkipConfirmationView` in a `.sheet` | `SkipConfirmation` in a `ModalBottomSheet` |

```swift
struct HomeView: View {
    let hasFamily: Bool
    @State private var showsSetup = false
    @State private var setup = SetupChecklist(id: "setup", items: [
        SetupChecklistItem(id: "family", title: "Create your family", systemImage: "person.2"),
        SetupChecklistItem(id: "invite", title: "Invite a caregiver", systemImage: "envelope",
                           requires: "family", lockedNote: "Needs a family first")
    ])

    var body: some View {
        ScrollView {
            // Draws nothing once hidden or finished, so no `if` around it.
            SetupChecklistCard(setup) { item in open(item.id) } onShowAll: { showsSetup = true }
        }
        .sheet(isPresented: $showsSetup) {
            ScrollView { SetupChecklistList(setup) { item in open(item.id) } }
        }
        .onChange(of: hasFamily, initial: true) { setup.setDone("family", hasFamily) }
    }

    private func open(_ id: String) { /* navigate to the task's screen */ }
}
```

```kotlin
val setup = rememberSetupChecklist(
    id = "setup",
    items = listOf(
        SetupChecklistItem("family", "Create your family", isDone = hasFamily),
        SetupChecklistItem("invite", "Invite a caregiver", isDone = hasInvited, requires = "family"),
    ),
)
SetupChecklistCard(setup, onSelect = { open(it.id) }, onShowAll = { showSetup = true })
```

Rules for these:

- **The app owns the facts.** Set `isDone` from real data (`setDone(_:_:)` on iOS, the
  `items` you pass each composition on Android); never mark a task done from a tap alone.
- **Create models once:** `@State` on iOS, the `remember…` functions on Android.
- **Nudge conditions are yours;** the nudge adds accepted/declined/snooze rules on top.
  Defaults: `maxDeclines = 2`, `snooze` 7 days.
- **`FirstUseGuide.finish()`** when the person completes the real action, not after
  reading the last step.
- **Setup card layout:** `style: .nextTask` (default) shows only the next task; `.allTasks`
  (`SetupChecklistCardStyle.AllTasks`) lists every task with Start on the next one.
- Icons: SF Symbol names on iOS, `ImageVector` on Android. All of them read
  `CoachMarkTheme`, take a store (`InMemoryCoachMarkStore` / `InMemoryNudgeStore` in tests),
  and turn off with `CoachMarkTour.isEnabled = false`.

## Choosing a style

| Need | Swift | Kotlin |
| --- | --- | --- |
| First-run tour of a screen (default) | `.coachMarkStyle(.spotlightCard)` | `CoachMarkHost(tour)` |
| Light hint that blocks nothing | `.popover` | `style = CoachMarkStyle.Popover` |
| Long text, or a control near an edge | `.sheet` | `style = CoachMarkStyle.Sheet` |
| A region, card or row | `.cutout` / `CutoutCoachMarkStyle(feather: 16)` | `style = CoachMarkStyle.Cutout(16.dp)` |
| Something new on a familiar screen | `CoachMarkInlineTip` + `coachMarkBeacon` | `CoachMarkInlineTip` + `Modifier.coachMarkBeacon(active)` |

A tour with one step is a single coach mark (Got it, no step dots or Skip).

## More

Read [references/api.md](references/api.md) for step options and action buttons, timing
(auto-dismiss, minimum dwell, show delay, patience), the seen-state store, analytics
events, inline tips, every onboarding component, theming, custom styles and testing, on
both platforms.
Full guide: https://github.com/DavidRicardoWilde/onboardkit#readme ·
docs: https://davidricardowilde.github.io/onboardkit/
