# OnboardKit API reference (0.5.0)

Swift first, Kotlin second. Names, defaults and behaviour match on both platforms.

## Steps

| Property | Default | Meaning |
| --- | --- | --- |
| `target` | — | The id given to `coachMarkTarget` on the control. |
| `title` | — | The headline. |
| `message` | — | One or two sentences on what the control does. |
| `eyebrow` | `nil` | A short label over the title, such as "New". |
| `shape` | circle | `.circle`, `.capsule`, `.roundedRect(cornerRadius:)` / `CoachMarkSpotShape.Circle`, `.Capsule`, `RoundedRect(14.dp)` |
| `accent` | the theme's | Colours the eyebrow, step dots and progress for this step. |
| `action` | `nil` | A button of the step's own. Tapping it ends the tour (reason `action`), then runs it. |
| `minimumDwell` | the tour's | This step's minimum time before Next. |
| `prepare` | `nil` | Brings the control on screen first (a scroll). Run on a later main-loop turn, skipped if the tour moved on; the tour then waits up to `patience` instead of passing the step over. |

```swift
CoachMarkStep(target: "backup",
              eyebrow: "Keep it safe",
              title: "Back up your plans",
              message: "Copies go to iCloud every night.",
              shape: .roundedRect(cornerRadius: 14),
              action: CoachMarkAction("Turn on backup") { settings.backup = true })
```

```kotlin
CoachMarkStep(
    target = "backup",
    eyebrow = "Keep it safe",
    title = "Back up your plans",
    message = "Copies go to iCloud every night.",
    shape = CoachMarkSpotShape.RoundedRect(14.dp),
    action = CoachMarkAction("Turn on backup") { settings.backup = true },
)
```

Swift also has an initializer taking `Text` for `eyebrow`, `title` and `message`.
Steps whose control is not on screen are passed over, unless they have `prepare`; Back
returns only to steps shown. Between steps that prepare themselves, the blocking styles
keep the screen dimmed and untouchable.

```swift
ScrollViewReader { proxy in
    List { row.id("backup").coachMarkTarget("backup") }
        .coachMarkTour(tour)
        .onAppear {
            tour.steps = [CoachMarkStep(target: "backup", title: "Back up your plans",
                                        message: "Copies go to iCloud every night.",
                                        prepare: { proxy.scrollTo("backup", anchor: .center) })]
            tour.startIfNeeded()
        }
}
```

```kotlin
CoachMarkStep(
    target = "backup",
    title = "Back up your plans",
    message = "Copies go to iCloud every night.",
    prepare = { scope.launch { listState.animateScrollToItem(backupRow) } },
)
```

## Tour

```swift
CoachMarkTour(id: String, version: Int = 1, steps: [CoachMarkStep],
              timing: CoachMarkTiming = .default,
              store: CoachMarkStore = UserDefaultsCoachMarkStore.standard,
              outsideTap: CoachMarkOutsideTap = .dismiss, allowsBack: Bool = true)
```

```kotlin
rememberCoachMarkTour(id: String, steps: List<CoachMarkStep>, version: Int = 1,
                      timing: CoachMarkTiming = CoachMarkTiming(), store: CoachMarkStore? = null,
                      outsideTap: CoachMarkOutsideTap = CoachMarkOutsideTap.Dismiss, allowsBack: Boolean = true)
// Outside composition: CoachMarkTour(id, steps, store, version = 1, timing = CoachMarkTiming(),
//                                    outsideTap = CoachMarkOutsideTap.Dismiss, allowsBack = true)
```

| Member | Meaning |
| --- | --- |
| `startIfNeeded()` | Starts unless seen; returns whether it started (discardable in Swift). |
| `start(at:)` / `start(step)` | Starts regardless, from a step (default 0). |
| `reset()` | Forgets that it was seen. |
| `cancel()` | Ends with `unavailable`, not recorded as seen. |
| `next()`, `back()`, `skip()` | Drive it from code. |
| `isPresented`, `phase`, `index`, `hasBeenSeen` | State, observable on both platforms. |
| `onEvent` | Analytics callback, see Events. |
| `outsideTap` | `.dismiss` (default: a tap on the dim skips a tour or closes a single mark) or `.ignore` (Kotlin `Dismiss`/`Ignore`). |
| `allowsBack` | `false` hides Back on every step. Default `true`. |
| `CoachMarkTour.isEnabled` | Static switch; `false` stops every tour and inline tip. |

Seen state is keyed by `id` and `version`. iOS: `UserDefaults.standard`, prefix
`coachMarkKit.seen.`. Android: `SharedPreferences` file `coachMarkKit`. Seen when it ends
as finished, skipped, timed out or by its action; not when cancelled or unavailable.
Custom storage: conform to `CoachMarkStore` (`hasSeen`, `markSeen`, `reset`).
`InMemoryCoachMarkStore` keeps nothing between launches.

## Timing

```swift
CoachMarkTiming(
    autoDismiss: .seconds(8),          // ends with .timedOut after 8 s on one step
    autoDismissIndicator: .ring,       // .bar (default), .ring or .hidden
    minimumDwell: .seconds(2),         // Next counts down "Next in 2" first
    showDelay: .milliseconds(400),     // waits after the control appears
    patience: .seconds(3)              // gives up if no control appears
)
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

Defaults: no auto-dismiss, bar indicator, zero dwell, zero delay, 3 s patience. Clocks pause
in the background and while a finger is down; with VoiceOver or TalkBack on, auto-dismiss
is off.

## Events

```swift
tour.onEvent = { event in
    switch event {
    case let .stepShown(tour, index, target): analytics.log("coach_mark_step", tour, index, target)
    case let .ended(tour, reason, index, duration): analytics.log("coach_mark_end", tour, "\(reason)", index, duration)
    }
}
```

```kotlin
tour.onEvent = { event ->
    when (event) {
        is CoachMarkEvent.StepShown -> analytics.log("coach_mark_step", event.tour, event.index, event.target)
        is CoachMarkEvent.Ended -> analytics.log("coach_mark_end", event.tour, event.reason, event.duration)
    }
}
```

End reasons (`CoachMarkEnd`): `finished`, `skipped` (Skip, tap on the dim, back/escape
gesture), `action`, `timedOut`, `unavailable` (not recorded as seen). Kotlin spells them
`Finished`, `Skipped`, `Action`, `TimedOut`, `Unavailable`. `duration` is seconds from the
first step shown.

## Inline tips

An inline tip sits in your layout, blocks nothing, and remembers being dismissed.

```swift
CoachMarkInlineTip(id: "lists.new",
                   title: "Your other lists live up here",
                   message: "Tap the stack to switch lists.",
                   actionTitle: "Show me") { tour.start() }

Button("Lists", systemImage: "square.stack") { }
    .coachMarkBeacon(!tipDismissed)          // pulsing dot; alignment: .topTrailing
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

Both take `version`, `eyebrow` and `store` too.

## Onboarding components

Every component reads `CoachMarkTheme` (accent, surface, primary fill), honours
`CoachMarkTour.isEnabled`, and supports Dynamic Type / font scale, VoiceOver / TalkBack
and Reduce Motion. Icons are SF Symbol names on iOS and `ImageVector`s on Android.

### SetupChecklist

| Swift | Kotlin | Meaning |
| --- | --- | --- |
| `SetupChecklist(id:version:items:store:)` | `rememberSetupChecklist(id, items, version, store)` | One untitled section. |
| `SetupChecklist(id:version:sections:store:)` | `rememberSetupChecklist(id, sections, version, store)` | Grouped, e.g. by stage. Non-composable: `SetupChecklist(id, sections, store, version)`, `SetupChecklist.of(id, items, store, version)`. |
| `SetupChecklistItem(id:title:detail:systemImage:isDone:isStarted:requires:lockedNote:isSkipped:)` | `SetupChecklistItem(id, title, detail, icon, isDone, requires, lockedNote, isStarted, isSkipped)` | `requires` is another item's id; until it is done this one is locked and shows `lockedNote`. `isStarted` makes the card say "Pick up where you left off". `isSkipped` (with `isDone`) counts as done but shows a dash. |
| `SetupChecklistSection(id:title:note:items:)` | `SetupChecklistSection(id, title, note, items)` | |
| `setDone(_:_:)` | `setDone(id, isDone)` | Android: or pass items with current `isDone` each composition. |
| `items`, `count`, `doneCount`, `progress`, `isComplete`, `nextItem`, `isLocked(_:)` | same | Derived. |
| `cardState`: `.active` / `.complete` / `.hidden` | `CardState.Active` / `Complete` / `Hidden` | Complete = all done, thank-you not yet acknowledged. |
| `hide()`, `show()`, `acknowledgeCompletion()`, `reset()` | same | Remembered in the `CoachMarkStore` under `<id>.v<version>.hidden` / `.complete`. |

Views: `SetupChecklistCard(_:title:completionTitle:completionMessage:allowsHiding:style:eyebrow:onSelect:onShowAll:)`
(Kotlin: `SetupChecklistCard(checklist, onSelect, modifier, title, completionTitle, completionMessage, onShowAll, theme, allowsHiding, style, eyebrow)`;
`allowsHiding = false` drops the close button; `style` is `.nextTask` (default, compact) or `.allTasks`,
Kotlin `SetupChecklistCardStyle.NextTask` / `AllTasks`, which lists every task with Start on the next one)
and `SetupChecklistList(_:showsHideButton:onSelect:)` (Kotlin: `SetupChecklistList(checklist, onSelect, modifier, showHideButton, theme)`).
The card draws nothing when hidden; the list is not scrollable on its own, so wrap it.

### FirstUseGuide

```swift
@State private var guide = FirstUseGuide(id: "kicks", steps: ["Find somewhere quiet", "Tap for each move", "Tap Finish"])
FirstUseGuideView(guide, title: "Your first count", footnote: nil)   // nil: "These tips go away once you've done it."
guide.advance()          // next step
guide.advance(to: 2)     // never moves back
guide.finish()           // hides it for good (store key "<id>.v<version>")
guide.reset()
```

```kotlin
val guide = rememberFirstUseGuide(id = "kicks", steps = listOf("Find somewhere quiet", "Tap for each move", "Tap Finish"))
FirstUseGuideView(guide, title = "Your first count")
guide.advance(); guide.advanceTo(2); guide.finish(); guide.reset()
```

`currentStep`, `isFinished`, `isActive` are observable.

### Nudge

```swift
@State private var backup = Nudge(id: "backup", version: 1, maxDeclines: 2, snooze: .seconds(7 * 86_400),
                                   store: UserDefaultsNudgeStore.standard)
backup.isDue(when: condition, now: Date())   // your trigger + not accepted + declines < max + not snoozed
backup.accept(); backup.decline(); backup.reset()
NudgeCard(backup, when: condition, systemImage: "icloud", title: "…", message: "…",
          actionTitle: "Back up now", footnote: "…") { /* runs after accept() */ }
```

```kotlin
val backup = rememberNudge(id = "backup", maxDeclines = 2, snooze = 7.days)   // store: SharedPreferencesNudgeStore
backup.isDue(condition, now = System.currentTimeMillis())
NudgeCard(backup, condition, title = "…", message = "…", actionLabel = "Back up now", onAction = { }, icon = Icons.Outlined.CloudUpload)
```

`NudgeRecord(declines, lastDeclined, accepted)` is kept by a `NudgeStore`
(`UserDefaultsNudgeStore` / `SharedPreferencesNudgeStore`, `InMemoryNudgeStore`).

### GuidancePacer

`GuidancePacer(maxPerSession: 1)`, `GuidancePacer.shared`. `claim(id) -> Bool` (yes counts
toward the session; an id already allowed stays allowed), `hasRoom`, `isPaused`,
`startSession()`, `shown`. `tour.startIfNeeded(pacer:)` (Kotlin `startIfNeeded(pacer)`)
starts an unseen tour only if the pacer has room.

### Stateless screens and cards

| Swift | Kotlin |
| --- | --- |
| `OnboardingPage(eyebrow:title:message:actionTitle:isActionEnabled:action:secondaryTitle:secondaryAction:footnote:content:)` | `OnboardingPage(title, actionLabel, onAction, modifier, eyebrow, message, actionEnabled, secondaryLabel, onSecondary, footnote, theme, content)` |
| `OnboardingChoiceList(_ choices: [OnboardingChoice<ID>], selection: Binding<ID?>)` | `OnboardingChoiceList(choices, selection, onSelect, modifier, theme)` |
| `OnboardingChoice(id:title:detail:systemImage:badge:isEnabled:)` | `OnboardingChoice(id, title, detail, icon, badge, isEnabled)` |
| `SkipConfirmationView(title:message:consequences:continueTitle:onContinue:skipTitle:onSkip:)` | `SkipConfirmation(title, consequences, continueLabel, onContinue, onSkip, modifier, message, skipLabel, theme)` |
| `SkipConsequence(id:systemImage:title:detail:)` | `SkipConsequence(id, icon, title, detail)` |
| `MilestoneView(systemImage:title:message:actionTitle:action:secondaryTitle:secondaryAction:content:)` | `Milestone(title, actionLabel, onAction, modifier, message, icon, secondaryLabel, onSecondary, theme, content)` |
| `TeachingEmptyState(systemImage:title:message:actionTitle:action:secondaryTitle:secondaryAction:footnote:)` | `TeachingEmptyState(icon, title, message, modifier, actionLabel, onAction, secondaryLabel, onSecondary, footnote, theme)` |

`skipTitle` defaults to "Skip for now". `MilestoneView` plays a success haptic and a
spring on appear (none under Reduce Motion); show it once with your own store key.

## Theming

```swift
.coachMarkTheme(CoachMarkTheme(dim: .black.opacity(0.6), accent: .orange,
                               primaryFill: .orange, primaryLabel: .white, cornerRadius: 20))
```

```kotlin
CoachMarkHost(tour, theme = CoachMarkTheme(accent = Orange, primaryFill = Orange))
// or CompositionLocalProvider(LocalCoachMarkTheme provides CoachMarkTheme(…)) { … }
```

Tokens: `dim`, `deepDim`, `ring`, `ringWidth`, `surface`, `accent`, `primaryFill`,
`primaryLabel`, `cornerRadius`, `cardBorder` (onboarding cards' hairline), `done` (tick on the
`.allTasks` setup card; the accent if unset), `secondaryText` (setup checklist card and list). On Android a token left `Color.Unspecified` comes from the
Material theme.

## Custom styles

```swift
struct BannerStyle: CoachMarkStyle {
    func makeBody(configuration: Configuration) -> some View {
        HStack {
            configuration.step.title
            Spacer()
            Button(action: configuration.next) { configuration.closingTitle }
                .disabled(!configuration.canAdvance)
        }
        .padding()
        .background(.thinMaterial)
        .frame(maxHeight: .infinity, alignment: .bottom)
    }
}
// .coachMarkStyle(BannerStyle())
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
// CoachMarkHost(tour, style = BannerStyle)
```

The configuration/scope carries `step`, `index`, `count`, `isTour`, `isLastStep`,
`canGoBack`, `target` (the control's frame), `container`, `safeArea`, `accent`,
`canAdvance`, `dwellProgress`, `dwellRemaining`, `autoDismissProgress`,
`autoDismissIndicator`, `showsSkip`, and `next()`, `back()`, `skip()`, `runAction()`,
`tapOutside()`. A style blocks every touch unless `blocksInteraction` returns `false` and
it reports where it draws with `setInteractiveFrame(_:)` (iOS) /
`setInteractiveBounds(_:)` (Android). `CoachMarkLayout` places a card beside a target
inside the safe area and can be reused.

## Testing

```swift
CoachMarkTour.isEnabled = !ProcessInfo.processInfo.arguments.contains("-uiTesting")
CoachMarkTour(id: "lists", steps: steps, store: InMemoryCoachMarkStore())
```

```kotlin
CoachMarkTour.isEnabled = false
CoachMarkTour("lists", steps, InMemoryCoachMarkStore())
```
