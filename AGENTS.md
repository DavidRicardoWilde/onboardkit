# Repository Guidelines

## Project Structure

OnboardKit ships two libraries from one repository:

- **SwiftUI**, a Swift package with one `OnboardKit` library product. Production code is in `Sources/OnboardKit/`, the built-in styles in `Sources/OnboardKit/Styles/`, and localized strings in `Sources/OnboardKit/Resources/<locale>.lproj/Localizable.strings`. Tests are in `Tests/OnboardKitTests/`; `DocumentationExamples.swift` compiles the README's Swift snippets. `Examples/OnboardKitDemo/` is a hand-maintained Xcode project; edit it by hand and do not regenerate it. iOS 17+, Swift 5.10, no dependencies beyond SwiftUI.
- **Jetpack Compose**, a Gradle build in `android/`. The library module is `android/coachmarkkit` (package `dev.onboardkit`, `explicitApi()`), the demo app is `android/demo`. Strings are in `android/coachmarkkit/src/main/res/values*/strings.xml`. API 24+, Kotlin 2.0.

- **Docs website**, an Astro site in `docs/`, deployed to GitHub Pages by `.github/workflows/docs.yml`. Page text for every language is data in `docs/src/i18n/content/<locale>.ts`; code samples are shared in `docs/src/code.ts`. Screenshots in `docs/public/images/shots/` come from the demo apps, which open straight into a style with `-demoStyle cutout` (iOS launch argument) or `--es demoStyle Cutout` (Android intent extra).
- **Agent skill**, in `skills/onboardkit/`: `SKILL.md` and `references/api.md` teach coding agents in *other* projects to use the library. `.claude-plugin/marketplace.json` publishes the same folder as a Claude Code plugin. The docs site builds `llms.txt` and `llms-full.txt` from the skill and the README (`docs/src/llms.ts`).
- **Design files**, in `design/`: an Elyx project (`elyx.json` at the root) that redraws the parts, styles and onboarding components, both demo apps and the docs site, with one canvas per platform. See `design/README.md`. When a default, colour, metric or demo screen changes, update the matching design file in the same pull request and run `npx @elyx-design/cli diagnostics`.

The two libraries mirror each other file for file: `CoachMarkTour`, `CoachMarkStep`, `CoachMarkTiming`, `CoachMarkStore`, `CoachMarkTarget`, `CoachMarkLayout`, `CoachMarkStyle`, `CoachMarkTheme`, `CoachMarkInlineTip`, and the four styles. Keep names, defaults and behavior the same on both.

## Build, Test, and Development Commands

- `xcodebuild test -scheme OnboardKit -destination 'platform=iOS Simulator,name=iPhone 17'` runs the Swift tests. `swift build` alone targets macOS, which the package does not support.
- `swiftlint` checks `Sources/` and `Tests/` with `.swiftlint.yml`.
- `cd android && ./gradlew :coachmarkkit:testDebugUnitTest` runs the Kotlin tests; `./gradlew :demo:installDebug` installs the demo on a running emulator.

## Keeping the agent docs accurate

When a public API, default, version or install step changes, update the README, `skills/onboardkit/SKILL.md`, `skills/onboardkit/references/api.md`, and the `version` in `.claude-plugin/marketplace.json` in the same pull request. Every snippet in the skill must compile against the current sources. Keep `SKILL.md` under 500 lines and its `name` equal to its folder name. `claude plugin validate .` checks the plugin manifest.

## Coding Style

Four-space indentation, braces on the declaration line, and one responsibility per type. Keep the tour free of rendering: it is plain state with the clock passed in to `update`, so it is tested without a UI. Styles only draw from their configuration or scope. Document public APIs, keep accessibility behavior (screen readers, Reduce Motion, text size, right-to-left) working, and avoid force casts and force tries.

## Testing Guidelines

Swift tests use XCTest with `@testable import OnboardKit`; Kotlin tests use JUnit 4. Drive time through `update` with explicit timestamps rather than sleeping, and use `InMemoryCoachMarkStore`. Cover behavior changes on both platforms, and keep both demo apps building.

## Commit & Pull Request Guidelines

Use short, imperative commit subjects, such as `Add the cutout style`. Pull requests explain the behavior change, list the tests run, and include screenshots or recordings for visible changes.
