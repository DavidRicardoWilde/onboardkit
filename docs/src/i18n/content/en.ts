import type { Content } from '../types';

const repo = 'https://github.com/DavidRicardoWilde/onboardkit';

const en: Content = {
  meta: {
    title: 'OnboardKit — coach marks for SwiftUI and Jetpack Compose',
    description: 'Point at a control, explain it, and get out of the way. Coach marks and feature tours for SwiftUI and Jetpack Compose.',
  },
  hero: {
    breadcrumb: ['DOCUMENTATION', 'GUIDES'],
    kicker: 'SWIFTUI · JETPACK COMPOSE · OPEN SOURCE',
    titleStart: 'Show people around,',
    titleEmphasis: 'then step aside.',
    copy: 'Coach marks and feature tours that point at a control, say what it does, and remember they were seen. One API on iOS and Android.',
    cta: 'Start building',
    art: { eyebrow: 'MAKE IT YOURS', title: 'Add a list', message: 'Start a list for anything you track each week.', button: 'Done', caption: 'One step at a time' },
  },
  overview: {
    label: 'About OnboardKit',
    eyebrow: 'PROJECT OVERVIEW',
    title: 'About OnboardKit',
    description: 'What OnboardKit is and what it does.',
    blocks: [
      { p: 'OnboardKit is an open-source library for coach marks and feature tours, for SwiftUI and Jetpack Compose. Mark a control with an id, describe the steps, and the tour waits for the control to be on screen, points at it, and remembers it was seen.' },
      { p: 'The tour logic is separate from the drawing. Every step is drawn by a **style**: four come built in, plus an inline tip that sits in your layout. Write your own when none of them fit.' },
      { p: "Beyond coach marks, it has the rest of onboarding: a setup checklist, first-use guides, just-in-time nudges, a first-win screen, choice lists, an honest skip and empty states that teach. See **Onboarding patterns**." },
      {
        cards: [
          { pill: 'STYLES', title: 'Five looks, one API', text: 'Spotlight card, popover, sheet, cutout and inline tip. Switch with one line.' },
          { pill: 'TIMING', title: 'Paced for reading', text: 'Auto-dismiss with a draining bar or ring, and a minimum time before Next.' },
          { pill: 'ONCE', title: 'Shows once', text: 'Remembered by id and version. Raise the version and it shows again.' },
          { pill: 'BOTH', title: 'iOS and Android', text: 'The same names, defaults and behavior in SwiftUI and Compose.' },
        ],
      },
      { p: 'The repository includes a demo app for each platform with a settings screen for every style and timing option. OnboardKit supports iOS 17 and later and Android 7 (API 24) and later, and has no dependencies beyond SwiftUI or Compose.' },
      { callout: `**Open source on GitHub.** Browse the source, releases and demo apps in the [OnboardKit repository](${repo}).`, icon: '↗' },
    ],
  },
  sections: {
    start: {
      label: 'Get started',
      eyebrow: 'UP AND RUNNING',
      title: 'Get started',
      description: 'Install OnboardKit and show your first tour.',
      blocks: [
        { h3: 'Install' },
        { p: 'On iOS, add the package with Swift Package Manager. In Xcode, choose **File › Add Package Dependencies** and enter `https://github.com/DavidRicardoWilde/onboardkit`. On Android, add JitPack to your repositories and depend on the library.' },
        { code: 'install' },
        { p: 'Before 1.0, a minor release may change the API, so `.upToNextMinor(from:)` is the safe requirement for Swift. Patch releases only fix.' },
        { h3: 'Your first tour' },
        { p: 'Mark each control with `coachMarkTarget`, describe the steps, and attach the tour to the screen. On Android, `CoachMarkHost` draws the tour; put it last in the screen so it sits above everything else.' },
        { code: 'quickStart' },
        { callout: '**That’s it.** The first step waits until its control is on screen, dims everything else, and shows a card beside it. Next moves on, Skip tour ends it, and the tour is remembered as seen.' },
        { h3: 'Run the demos' },
        { p: 'Each demo has a settings screen to try every style and timing option, and shows the events as they arrive.' },
        { code: 'runDemo' },
      ],
    },
    agents: {
      label: "AI agents",
      eyebrow: "VIBE CODING",
      title: "Use with AI agents",
      description: "Let a coding agent add OnboardKit to your app.",
      blocks: [
        { p: "OnboardKit ships instructions for AI coding agents, so an agent adds coach marks and tours the way this guide describes, on iOS and Android, without guessing at the API." },
        { h3: "Install the skill" },
        { p: "A skill is a folder of instructions that an agent loads when a task needs it. Agent Skills are an open format read by Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and many other agents. Run the first command in your app’s folder; it asks which agents to install for. Claude Code can also install it as a plugin." },
        { code: 'agentSkill' },
        { h3: "Or point the agent at the docs" },
        { p: "An agent that can read the web needs no install. This site publishes [llms.txt](/llms.txt), an index written for language models, and [llms-full.txt](/llms-full.txt), the skill, its API reference and the README in one file." },
        { h3: "A prompt to start from" },
        { p: "Paste this into your agent and fill in the parts in angle brackets. It works in any language the agent understands." },
        { code: 'agentPrompt' },
        { h3: "Keep it in your project’s instructions" },
        { p: "So that every later session knows about OnboardKit, add a few lines to your app’s `AGENTS.md`, the instructions file most agents read. Claude Code reads `CLAUDE.md`; it can hold the line `@AGENTS.md` to share one file." },
        { code: 'agentsMd' },
        { callout: "**Check the result in the app.** A tour shows once, so reset it with `tour.reset()` or reinstall the app between tries. If a step never appears, its id does not match a `coachMarkTarget`, or the control is not on screen." },
      ],
    },
    steps: {
      label: 'Steps',
      eyebrow: 'WHAT EACH STEP SAYS',
      title: 'Steps',
      description: 'What a step says, what it points at, and what it can do.',
      blocks: [
        { p: 'A step points at one control and explains it in a title and a sentence or two. Everything else is optional.' },
        { code: 'step' },
        {
          table: {
            head: ['Property', 'Default', 'Meaning'],
            rows: [
              ['`target`', '—', 'The id given to `coachMarkTarget` on the control.'],
              ['`title`', '—', 'The headline.'],
              ['`message`', '—', 'One or two sentences on what the control does.'],
              ['`eyebrow`', 'none', 'A short label over the title, such as “New”.'],
              ['`shape`', 'circle', 'The spotlight’s shape: circle, capsule, or rounded rectangle.'],
              ['`accent`', 'the theme’s', 'Colors the eyebrow, step dots and progress for this step.'],
              ['`action`', 'none', 'A button of the step’s own. Tapping it ends the tour, then runs the action.'],
              ['`minimumDwell`', 'the tour’s', 'This step’s minimum time before Next.'],
              ['`prepare`', 'none', 'Brings the control on screen first, such as a scroll to it. Runs after the current view update; the tour then waits for the control instead of passing the step over.'],
            ],
          },
        },
        { h3: 'Single coach marks' },
        { p: 'A tour with one step is a single coach mark. It shows **Got it** instead of Next, and leaves out the step dots and Skip tour.' },
        { h3: 'Controls that are not on screen' },
        {
          list: [
            'A step whose control is not on screen when the tour reaches it is passed over.',
            'Back returns only to steps that were shown.',
            'A step with `prepare` is not passed over: the tour runs it, keeps the screen dimmed, and waits up to `patience` for its control.',
            'If no step’s control appears within the `patience` time, the tour ends as unavailable and is not marked as seen, so it shows next time.',
          ],
        },
        { callout: '**Steps that do things.** An `action` lets the tour do the setup rather than only point at it: “Turn on backup”, “Add one now”. It ends the tour with the `action` reason.' },
      ],
    },
    styles: {
      label: 'Styles',
      eyebrow: 'CHOOSE A LOOK',
      title: 'Styles',
      description: 'The four overlay styles and the inline tip, and when to use each.',
      blocks: [
        { p: 'Every step is drawn by a style. The spotlight card is the default. Choose another for the whole screen with one modifier, or one argument on Android.' },
        {
          gallery: [
            { shot: 'spotlight-card', name: 'Spotlight card', blocks: true, text: 'A dim with a ring around the control and a card beside it. Best for a first-run tour of a screen.' },
            { shot: 'popover', name: 'Popover', blocks: false, text: 'A small bubble pointing at the control, with no dim. A light hint people can ignore.' },
            { shot: 'sheet', name: 'Sheet', blocks: true, text: 'A ring on the control and the text in a sheet at the bottom, or the top when the control is low.' },
            { shot: 'cutout', name: 'Cutout', blocks: true, text: 'A deep dim with a soft-edged hole and large type on the dark. For a region, card or row.' },
            { shot: 'inline-tip', name: 'Inline tip', blocks: false, text: 'A card in your layout and a pulsing beacon on the control. For something new on a familiar screen.' },
          ],
        },
        { code: 'styles' },
        { h3: 'Taps outside the coach mark' },
        {
          list: [
            'In the blocking styles, a tap on the dim skips a tour, or closes a single coach mark.',
            'The escape gesture on iOS and Back on Android skip the tour too.',
            'With the popover, the rest of the app keeps working while the bubble shows.',
          ],
        },
        { p: 'The cutout’s `feather` sets how soft the hole’s edge is: 10 points by default.' },
      ],
    },
    timing: {
      label: 'Timing',
      eyebrow: 'PACED FOR READING',
      title: 'Timing',
      description: 'Auto-dismiss, a minimum time before Next, and how long to wait for a control.',
      blocks: [
        { p: 'Pass a `CoachMarkTiming` to the tour. Every option is off or short by default, so a tour without one behaves as you would expect.' },
        { code: 'timing' },
        {
          table: {
            head: ['Option', 'Default', 'Meaning'],
            rows: [
              ['`autoDismiss`', 'off', 'Ends the tour as timed out after this long on one step. Each new step starts the clock again.'],
              ['`autoDismissIndicator`', 'bar', 'How the time left is drawn: a bar along the foot, a ring around the close button where the style has one, or nothing.'],
              ['`minimumDwell`', 'zero', 'Next stays disabled for this long on each step, filling as it counts down. Skip always works.'],
              ['`showDelay`', 'zero', 'A pause after the control is found, so a screen that is still animating can settle.'],
              ['`patience`', '3 s', 'How long to wait for any step’s control before ending as unavailable.'],
            ],
          },
        },
        { h3: 'When the clock stops' },
        {
          list: [
            'Auto-dismiss pauses while a finger is on the screen.',
            'Every clock pauses while the app is in the background.',
            'With VoiceOver or TalkBack running, auto-dismiss is off, so a step never leaves while it is being read.',
          ],
        },
        { callout: '**Give people time to read.** A minimum dwell of one or two seconds stops a quick double tap from skipping a step, and the countdown on the button says why it is waiting.' },
      ],
    },
    once: {
      label: 'Showing once',
      eyebrow: 'REMEMBERED',
      title: 'Showing once',
      description: 'How a tour remembers it was seen, and how to show it again.',
      blocks: [
        { p: '`startIfNeeded()` starts the tour unless it has been seen, and returns whether it started. `start()` starts it regardless, which suits a “Show me around” button.' },
        { code: 'once' },
        { p: 'The seen state is keyed by `id` and `version`. Raise `version` when the feature changes and everyone sees the tour again.' },
        {
          table: {
            head: ['The tour ended', 'Marked as seen'],
            rows: [
              ['Finished, skipped, timed out, or by its action', 'Yes'],
              ['Cancelled, its screen closed, or no control appeared', 'No, so it shows next time'],
            ],
          },
        },
        { h3: 'Where it is kept' },
        { p: 'On iOS the seen state lives in `UserDefaults.standard` under keys that start with `coachMarkKit.seen.`. On Android it lives in a `SharedPreferences` file named `coachMarkKit`. To keep it somewhere else, such as a synced account, pass a `store` of your own.' },
        { code: 'store' },
        { p: '`InMemoryCoachMarkStore` keeps nothing between launches, which suits tests and previews.' },
      ],
    },
    events: {
      label: 'Events',
      eyebrow: 'MEASURE IT',
      title: 'Events',
      description: 'What a tour reports, for analytics.',
      blocks: [
        { p: 'Set `onEvent` to hear when each step is shown and how the tour ended. The end event carries the step it ended on and the time since the first step appeared.' },
        { code: 'events' },
        {
          table: {
            head: ['End reason', 'When'],
            rows: [
              ['`finished`', 'Done on the last step, or Got it on a single coach mark.'],
              ['`skipped`', 'Skip tour, a tap on the dim, or the back or escape gesture.'],
              ['`action`', 'The step’s own action button.'],
              ['`timedOut`', 'Auto-dismiss ran out.'],
              ['`unavailable`', 'No control appeared in time, the tour was cancelled, or its screen closed. Not marked as seen.'],
            ],
          },
        },
        { callout: '**A useful number.** The share of tours that end as `finished` rather than `skipped` tells you whether the tour is too long.' },
      ],
    },
    inline: {
      label: 'Inline tips',
      eyebrow: 'IN YOUR LAYOUT',
      title: 'Inline tips',
      description: 'A tip that takes its place in your layout, and a beacon on the control.',
      blocks: [
        { p: 'An inline tip is a card in your layout. Nothing is blocked and the page still scrolls. It remembers being dismissed, so it shows once, and it can start a tour from its button.' },
        { code: 'inline' },
        { p: 'Pair it with `coachMarkBeacon` on the control it talks about: a small dot that pulses to draw the eye. The pulse stops under Reduce Motion, or when animations are off in Android’s developer options; the dot stays.' },
        {
          table: {
            head: ['Parameter', 'Meaning'],
            rows: [
              ['`id`, `version`', 'Remembered like a tour: dismiss it once and it stays dismissed until the version changes.'],
              ['`eyebrow`', 'The label over the title. “New” if you leave it out.'],
              ['`actionTitle` / `actionLabel`', 'A button that runs the action and dismisses the tip. A “Not now” button is always shown.'],
              ['`store`', 'Where the dismissal is kept, as for a tour.'],
            ],
          },
        },
      ],
    },
    patterns: {
      label: "Onboarding patterns",
      eyebrow: "BEYOND COACH MARKS",
      title: "Onboarding patterns",
      description: "Setup checklists, first-use guides, nudges, first wins, choices, honest skips and empty states that teach.",
      blocks: [
        { p: "Coach marks point at things. People who skip onboarding need more than that: a list of what is left to set up, a nudge at the right moment, a guiding hand the first time they use a feature, and an honest exit. OnboardKit has a component for each, drawn with the same theme as the coach marks and named the same on both platforms." },
        { table: { head: ["Pattern", "SwiftUI", "Compose", "Use it for"], rows: [["Setup checklist", "`SetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "`rememberSetupChecklist`, `SetupChecklistCard`, `SetupChecklistList`", "A card with what is left to set up, in any order. Thanks the person once when it is all done."], ["Coach marks and tours", "`CoachMarkTour`", "`CoachMarkTour`", "Pointing at a control and saying what it does."], ["One thing at a time", "`GuidancePacer`", "`GuidancePacer`", "At most one tour, hint or nudge per visit, and none while something else is going on."], ["Learn by doing", "`FirstUseGuide`, `FirstUseGuideView`", "`rememberFirstUseGuide`, `FirstUseGuideView`", "Numbered steps beside the real controls the first time a feature is used."], ["First win", "`MilestoneView`", "`Milestone`", "Celebrating the first real result, and offering the next step while it is fresh."], ["Just-in-time nudge", "`Nudge`, `NudgeCard`", "`rememberNudge`, `NudgeCard`", "Raising something, such as backup, when it starts to matter."], ["Empty state that teaches", "`TeachingEmptyState`", "`TeachingEmptyState`", "An empty list that says what goes there and offers the first step."], ["Big-answer question", "`OnboardingChoiceList`", "`OnboardingChoiceList`", "The one thing onboarding must ask: stage, role, backup choice, new or joining."], ["Onboarding screen", "`OnboardingPage`", "`OnboardingPage`", "A full-screen step with a title, your content, and buttons pinned to the bottom."], ["Honest skip", "`SkipConfirmationView`", "`SkipConfirmation`", "What skipping leaves undone, a short way back in, and the skip itself."]] } },
        { h3: "Setup checklist" },
        { p: "Your app says which tasks are done; the checklist works out the rest. The card shows progress and the next task that isn’t waiting on another, and opens the full list in a sheet. Its close button hides it until `show()`, for example from a Settings row." },
        { code: 'checklist' },
        { p: "When every task is done the card says “You’re all set” once, then disappears for good. Group tasks with `sections`, such as by stage, and raise the `version` when new tasks appear to bring the card back." },
        { h3: "Learn by doing" },
        { p: "A first-use guide sits beside the real controls the first time a feature is used, and ticks off each step as the person does it. Steps only move forward. Call `finish()` when the person completes the real action, and the guide is gone for good." },
        { code: 'firstUse' },
        { h3: "Just-in-time nudges" },
        { p: "A nudge raises something when it starts to matter, such as backup once there are records worth losing. The condition is yours; the nudge adds its own rules: once accepted it never shows again, “Not now” snoozes it (7 days by default), and after `maxDeclines` (2) it stops asking. Use `isDue` to drive your own UI instead of the card." },
        { code: 'nudge' },
        { h3: "One thing at a time" },
        { p: "`GuidancePacer.shared` allows one piece of guidance per session. Ask it before a tour, a hint, a nudge or a guide, pause it while a timer runs or a sheet is open, and start a new session when the app returns to the foreground." },
        { code: 'pacer' },
        { h3: "Screens" },
        { p: "Four building blocks keep no state of their own: an onboarding page with buttons pinned to the bottom, a list of big answers to one question, a first-win screen, and a skip confirmation that says what waits. `TeachingEmptyState` turns an empty list into the first step." },
        { code: 'screens' },
        { callout: "**Your app owns the facts.** Whether a family exists or backup is on comes from your data, never from a tap on the card. The components keep only what they need to remember, in a store you can swap for `InMemoryCoachMarkStore` or `InMemoryNudgeStore` in tests, and `CoachMarkTour.isEnabled = false` turns them all off for UI tests." },
      ],
    },
    theming: {
      label: 'Theming',
      eyebrow: 'MAKE IT YOURS',
      title: 'Theming',
      description: 'Colors, ring and corner radius for every built-in style.',
      blocks: [
        { p: 'A `CoachMarkTheme` sets the colors every built-in style uses. Apply it once near the root of your app.' },
        { code: 'theme' },
        {
          table: {
            head: ['Token', 'Default', 'Used for'],
            rows: [
              ['`dim`', 'dark plum, 66%', 'The dim behind the spotlight card and the sheet.'],
              ['`deepDim`', 'darker plum, 93%', 'The cutout’s dim and the scrim behind its text.'],
              ['`ring`, `ringWidth`', 'white, 3', 'The ring around the control.'],
              ['`surface`', 'system background', 'Cards and sheets.'],
              ['`accent`', 'the app’s accent', 'Eyebrows, step dots and progress.'],
              ['`primaryFill`, `primaryLabel`', 'deep plum on white', 'The primary button and the popover’s bubble. Pale lilac in dark mode.'],
              ['`cornerRadius`', '26', 'Cards and sheets.'],
            ],
          },
        },
        { p: 'On Android, a color left as `Color.Unspecified` is taken from your Material theme. A step’s own `accent` wins over the theme’s.' },
        { callout: '**The overlay cannot read `.tint` on iOS.** It draws in a window above your app, so pass your accent through the theme.' },
      ],
    },
    custom: {
      label: 'Custom styles',
      eyebrow: 'DRAW YOUR OWN',
      title: 'Custom styles',
      description: 'Write a style of your own when none of the built-in ones fit.',
      blocks: [
        { p: 'A style receives everything it needs to draw one step: the step, its place in the tour, the control’s frame, the screen’s size and safe area, the dwell and auto-dismiss progress, and the actions for its buttons. The tour does the rest.' },
        { code: 'custom' },
        {
          table: {
            head: ['You get', 'For'],
            rows: [
              ['`step`, `index`, `count`, `isTour`, `isLastStep`', 'What to say, and the step dots.'],
              ['`target`, `container`, `safeArea`', 'Where the control is and where there is room.'],
              ['`canAdvance`, `dwellProgress`, `dwellRemaining`', 'The Next button’s state and countdown.'],
              ['`autoDismissProgress`, `autoDismissIndicator`', 'The time left before auto-dismiss.'],
              ['`next()`, `back()`, `skip()`, `runAction()`', 'The buttons.'],
            ],
          },
        },
        { h3: 'Letting touches through' },
        { p: 'A style takes every touch by default. To let the app keep working, as the popover does, return `false` from `blocksInteraction` and report the area the style draws in with `setInteractiveFrame` on iOS or `setInteractiveBounds` on Android. Touches elsewhere then reach the app.' },
        { p: 'The built-in styles place their cards with `CoachMarkLayout`, which puts a card beside a control and keeps it inside the safe area. It is public, so your own styles can use it too.' },
      ],
    },
    accessibility: {
      label: 'Accessibility',
      eyebrow: 'FOR EVERYONE',
      title: 'Accessibility',
      description: 'Screen readers, Reduce Motion, text size and right-to-left layouts.',
      blocks: [
        {
          list: [
            'The coach mark is a group the screen reader enters: eyebrow, title, message, the position as “Step 2 of 3”, then named buttons.',
            'The escape gesture on iOS and Back on Android skip the tour.',
            'With VoiceOver or TalkBack on, auto-dismiss is off, so a step never leaves while it is being read.',
            'Reduce Motion shortens the overlay’s fade, removes the button’s fill animation and stops the beacon’s pulse.',
            'Text uses the system text styles and grows with Dynamic Type and Android’s font size. A card that would not fit on its preferred side of the control goes on the other.',
            'Text and buttons follow the app’s layout direction, including right-to-left.',
          ],
        },
        { h3: 'Testing your code' },
        { p: 'Turn tours off in UI tests and screenshot runs so no tour or inline tip appears, and give tours an in-memory store in unit tests so each test starts fresh.' },
        { code: 'testing' },
      ],
    },
    localization: {
      label: 'Localization',
      eyebrow: 'IN THEIR LANGUAGE',
      title: 'Localization',
      description: 'The built-in labels and your own step text.',
      blocks: [
        { p: 'The built-in labels are translated into English, Simplified Chinese, Traditional Chinese, Japanese, Korean and Spanish, and follow the app’s language.' },
        {
          table: {
            head: ['Label', 'Shown'],
            rows: [
              ['Next, Done, Got it', 'The primary button: Done on the last step, Got it on a single coach mark.'],
              ['Back, Skip tour, Close', 'The secondary buttons.'],
              ['Step 2 of 3', 'The position, read by screen readers.'],
              ['Next in 2', 'The countdown during the minimum dwell.'],
              ['New, Not now', 'The inline tip.'],
            ],
          },
        },
        { p: 'Your step text is yours to localize. On iOS the `LocalizedStringKey` initializers look it up in your app’s strings, as `Text` does. On Android, pass `stringResource(…)`.' },
        { callout: '**Another language?** Add a `.lproj` folder on iOS and a `values-<locale>` folder on Android with the same keys, and open a pull request.' },
      ],
    },
    project: {
      label: 'Project & community',
      eyebrow: 'GET INVOLVED',
      title: 'Project & community',
      description: 'Source, issues, releases and contributing.',
      blocks: [
        { p: 'OnboardKit is open source under the MIT license. The source, both demo apps and this documentation live in one repository.' },
        { links: [
          { label: 'Open repository', href: repo },
          { label: 'Report an issue', href: `${repo}/issues/new` },
          { label: 'Releases', href: `${repo}/releases` },
          { label: 'Changelog', href: `${repo}/blob/main/CHANGELOG.md` },
          { label: 'Contributing guide', href: `${repo}/blob/main/CONTRIBUTING.md` },
        ] },
        { h3: 'Reporting a bug' },
        { p: 'Say which platform it is on, and include a minimal example, the steps to reproduce it, what happened and what you expected, a screenshot when useful, and your OS, device, Xcode or Android Studio, and OnboardKit versions.' },
        { h3: 'Contributing' },
        { list: [
          'Keep changes focused, and keep iOS and Android in step: a change to a tour or a style should land on both.',
          'Run the Swift tests on an iOS simulator and `./gradlew :coachmarkkit:testDebugUnitTest` for Android.',
          'Include a screenshot or recording from each platform you touched.',
        ] },
      ],
    },
  },
};

export default en;
