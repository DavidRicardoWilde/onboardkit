# OnboardKit design

An [Elyx](https://elyx.design) project that redraws OnboardKit: the coach mark parts and styles, the onboarding components, both demo apps and the docs site. `elyx.json` at the repository root points here.

## Layout

| Path | What it holds |
| --- | --- |
| `tokens/` | `colors` (CoachMarkTheme defaults and the system colours the styles draw with), `fonts` (text styles), `metrics` (CoachMarkLayout and part sizes). Each has variants for dark mode and Android. |
| `components/parts.elyx` | Step dots, segments, buttons, text buttons, auto-dismiss bar, close button, Skip tour pill, ring, beacon, icon tiles, onboarding button and card. |
| `components/styles.elyx` | The four styles (spotlight card, popover, cutout, sheet) in every step and state, the popover arrows and the inline tip. |
| `components/onboarding.elyx` | Setup checklist card and list, first-use guide, nudge, milestone, choice list, onboarding page, skip confirmation, teaching empty state. |
| `ios/`, `android/` | Each demo app's tokens, chrome (`components/chrome.elyx`) and screens: `home` (settings), `sample-list` (the list plain, then every style at each step, and the inline tip), `onboarding` (the patterns screen and its sheets or screens). |
| `docs/` | The docs site's palette, building blocks (`components/site.elyx`) and pages: home (light, dark, mobile) and Styles (iOS and Android gallery). The gallery instances the demo screens. |
| `Components.elyx`, `ios/iOS.elyx`, `android/Android.elyx`, `docs/Docs.elyx` | Canvases that lay everything out in light and dark, on iOS and Android. |

## Contexts

Tokens switch on two axes: `appearance="dark"` and `platform="android"`. Android screen files set `@with-context(platform="android")`, so shared components pick up Roboto, Material type sizes and Material colours there. The canvases add `appearance="dark"`.

## Notes

- Coach mark positions in the sample-list screens follow `CoachMarkLayout` (gutters, gaps, arrow sizes and spot padding of each style), measured against the drawn targets.
- Icons are Material Symbols stand-ins (Apache 2.0, `assets/icons/LICENSE`) for the SF Symbols the iOS code uses. Android screens use the icons the Compose demo uses (Face, Person, Email, Warning, Create, Favorite, Home, AccountCircle).
- iOS text is set in SF Pro, which Elyx can only render where it is installed; elsewhere `diagnostics` warns and falls back.
- Fonts: Roboto, DM Sans, DM Mono and Playfair Display (SIL OFL) in `assets/fonts`.

When a default, colour, metric or demo screen changes, update the matching file here in the same pull request and run `npx @elyx-design/cli diagnostics`.
