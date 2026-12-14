// Builds /llms.txt and /llms-full.txt (https://llmstxt.org) from the README and the agent
// skill in the repository, so what coding agents read never drifts from the source docs.
import readme from '../../README.md?raw';
import skill from '../../skills/onboardkit/SKILL.md?raw';
import api from '../../skills/onboardkit/references/api.md?raw';
import { sectionHref, sectionIds, repo, url } from './i18n/ui';
import { content } from './i18n/content';

const raw = 'https://raw.githubusercontent.com/DavidRicardoWilde/onboardkit/main';

/** Drops a Markdown file's YAML front matter. */
const body = (markdown: string) => markdown.replace(/^---\n[\s\S]*?\n---\n+/, '');

function absolute(site: URL | undefined, path: string): string {
  return site ? new URL(path, site).href : path;
}

export function llmsIndex(site: URL | undefined): string {
  const en = content.en.sections;
  const pages = sectionIds
    .map((id) => `- [${en[id].label}](${absolute(site, sectionHref('en', id))}): ${en[id].description}`)
    .join('\n');
  return `# OnboardKit

> Coach marks, feature tours, inline tips and the rest of onboarding (setup checklists, first-use guides, just-in-time nudges, first-win screens, choice lists, skip confirmations, teaching empty states) for SwiftUI (iOS 17+) and Jetpack Compose (Android API 24+). One API on both platforms: tag controls with \`coachMarkTarget(id)\`, describe the steps in a \`CoachMarkTour\`, attach it to the screen, and call \`startIfNeeded()\`. A tour shows once, remembered by id and version.

Install with Swift Package Manager (\`https://github.com/DavidRicardoWilde/onboardkit.git\`, product \`OnboardKit\`) or Gradle through JitPack (\`com.github.DavidRicardoWilde:onboardkit:0.3.0\`). Coding agents should read the full guide first; it starts with the rules that avoid the common integration mistakes.

## Guides for agents

- [Full guide in one file](${absolute(site, url('llms-full.txt'))}): the agent skill, its API reference and the README, concatenated
- [Agent skill](${raw}/skills/onboardkit/SKILL.md): install steps, quick start on both platforms, and pitfalls
- [API reference](${raw}/skills/onboardkit/references/api.md): steps, timing, events, inline tips, onboarding components, theming, custom styles, testing
- [README](${raw}/README.md): the complete guide

## Docs

${pages}

## Optional

- [Source code](${repo})
- [Changelog](${raw}/CHANGELOG.md)
`;
}

export function llmsFull(): string {
  return [
    '# OnboardKit: the full guide for coding agents',
    '',
    'This file joins the agent skill (skills/onboardkit/SKILL.md), its API reference and the README.',
    '',
    body(skill).trim(),
    '',
    body(api).replace(/^# /m, '## ').trim(),
    '',
    '---',
    '',
    readme.trim(),
    '',
  ].join('\n');
}
