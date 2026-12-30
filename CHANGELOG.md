# Changelog

This changelog follows the version tags in Git. See [all tags](https://github.com/DavidRicardoWilde/onboardkit/tags) and [GitHub releases](https://github.com/DavidRicardoWilde/onboardkit/releases) for the canonical release history.

## Unreleased (0.5.1)

- iOS: the overlay stays in place where the safe area is uneven, such as beside the bars of a foldable iPhone. It was drawn up and to the side, off its control and with a strip of the page undimmed.

## 0.5.0

- `SetupChecklistCard(style:)`: `.allTasks` (`SetupChecklistCardStyle.AllTasks` on Android) lists every task on the card, with a Start or Continue button on the next one, a count and an `eyebrow`. The default, `.nextTask`, is today's card, unchanged.
- `SetupChecklistItem.isSkipped`: a task passed over rather than done. It counts as done and gets a grey dash instead of a tick. `setDone` clears it.
- `CoachMarkTheme.cardBorder`, `done` and `secondaryText`: the hairline of the onboarding cards, the tick on the `.allTasks` card, and secondary text on the setup checklist's card and list. The defaults keep today's look.
- New labels for the `.allTasks` card in all six languages.

## 0.4.0

- `CoachMarkTour.outsideTap`: `.ignore` (`CoachMarkOutsideTap.Ignore` on Android) keeps a tour open when the dim is tapped, so a tap meant for the page underneath doesn't end it. The default, `.dismiss`, keeps today's behaviour.
- `CoachMarkTour.allowsBack`: `false` hides Back on every step and makes `back()` do nothing. On by default.
- `SetupChecklistItem.isStarted`: a task begun but not finished; the card's next-task row then says "Pick up where you left off" instead of "Next up". New label in all six languages.
- `SetupChecklistCard(allowsHiding:)`: `false` drops the close button, for apps that decide themselves when the card shows.
- The popover style's close button closes a single coach mark directly rather than through the outside-tap rule.

## 0.3.0

- `CoachMarkStep.prepare` brings a step's control on screen first, such as a scroll to it. It runs on a later turn of the main loop, never inside a view update (where `ScrollViewProxy.scrollTo` asserts), and is skipped if the tour ended or moved on. The tour then waits up to `patience` for that control instead of passing the step over, and the blocking styles keep the screen dimmed and untouchable between steps. A tour that gives up on its last steps after showing some finishes, rather than ending as unavailable.
- iOS: the overlay window is built on the next turn of the main loop rather than inside a view update, where its card could miss every redraw and stay hidden. A tour whose view is removed before its overlay is built now ends as unavailable instead of staying presented, and a host view that never reaches a window ends the tour instead of retrying every turn.
- Skip tour moves to the top right corner when the top left one covers the spotlight or the card, and only falls back to beside the card when both are covered. Its pill is nearly opaque, so page text under the dim no longer shows through it.
- Each card's measured height is kept with its step (`CoachMarkCardMeasurement` on iOS), so a step never borrows the previous one's height.

## 0.2.0

- Onboarding components beyond coach marks, on both platforms: `SetupChecklist` with `SetupChecklistCard` and `SetupChecklistList`; `FirstUseGuide` with `FirstUseGuideView`; `Nudge` with `NudgeCard` and a `NudgeStore`; `MilestoneView` (`Milestone` on Android); `OnboardingChoiceList`; `OnboardingPage`; `SkipConfirmationView` (`SkipConfirmation` on Android); `TeachingEmptyState`; and `GuidancePacer` with `startIfNeeded(pacer:)` to keep guidance to one thing at a time.
- New labels for these components in all six languages.
- Both demo apps have an Onboarding patterns screen.

- An Agent Skill in `skills/onboardkit/` for Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and other agents, installable with `npx skills add DavidRicardoWilde/onboardkit` or as a Claude Code plugin.
- `llms.txt` and `llms-full.txt` on the docs site, and an AI agents page in every language.

## [0.1.0](https://github.com/DavidRicardoWilde/onboardkit/tree/0.1.0)

- First version of OnboardKit for SwiftUI (iOS 17+) and Jetpack Compose (API 24+).
- Four overlay styles: spotlight card, popover, sheet and cutout, plus an inline tip with a beacon.
- Timing options: auto-dismiss with a bar or ring, a minimum time before Next, a delay before showing, and how long to wait for a step's control.
- Show-once tours keyed by id and version, with `UserDefaults`, `SharedPreferences` or your own store.
- Step actions, analytics events, theming, and labels in six languages.
