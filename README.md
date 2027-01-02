# Keel

A themeable web design system (React + TypeScript), documented in Storybook.

## Use Keel in a project

Keel is published on npm as `@taruno2r/keel`. It needs React 19.

```bash
npm install @taruno2r/keel
```

Import the styles once at the root of your app, then import components from the package:

```tsx
import '@taruno2r/keel/style.css'
import { Button } from '@taruno2r/keel'

export function Save() {
  return <Button variant="primary">Save</Button>
}
```

- **Styles:** `style.css` holds every token (`--keel-*` CSS variables), the page's base text style and every
  component's styles. Style your layouts with the tokens; don't restyle the components.
- **Fonts:** Keel uses [Inter](https://fonts.google.com/specimen/Inter) (sans, for body text and Heading H5 and H6) and
  [Playfair Display](https://fonts.google.com/specimen/Playfair+Display) (serif, for Heading H1 to H4), which the
  package doesn't include. Load them yourself, for example from Google Fonts:
  `<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Playfair+Display:wght@400..900&display=swap" rel="stylesheet" />`.
- **Text:** set text in Keel's text styles, with `font: var(--keel-typography-body-large)` or the class
  `.keel-typography-body-large`. Headings `h1` to `h6` use Heading H1 to H6, with no margins.
- **Themes:** the `default` theme applies by default. Set `data-theme="indigo"` on `<html>` (or any element) for the
  Indigo theme.
- **Components and props:** see [Storybook](https://taruno2r.github.io/keel/), or
  [`llms.txt`](https://taruno2r.github.io/keel/llms.txt) for agents.

## Publish a new version

1. Update `version` in `package.json` and add the changes to `CHANGELOG.md`.
2. `npm run build:lib` builds the package into `dist-lib/` (it runs again on publish). `npm pack --dry-run` lists
   what will be published.
3. `npm publish` (needs an npm login with access to the `@taruno2r` scope).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run tokens` | Regenerate CSS tokens from `src/tokens/figma/variables.json` |
| `npm run tokens:check` | Fail if generated tokens are stale or a token isn't shown in Storybook |
| `npm run tokens:diff` | List variables added/removed/changed since the last commit |
| `npm run icons` | Regenerate the icon set from `src/icons/figma/icons.json` |
| `npm run icons:check` | Fail if the generated icons are out of date with their snapshot |
| `npm run manifest` | Regenerate `src/components/manifest.json`, the list of components and props for agents |
| `npm run manifest:check` | Fail if the component manifest is out of date |
| `npm run components:check` | Fail if the coded components differ from the Figma components |
| `npm run storybook` | Start Storybook at http://localhost:6006 |
| `npm run build-storybook` | Build static Storybook to `storybook-static/` |
| `npm run agent-files` | Add `llms.txt`, the manifest, `AGENTS.md` and the Figma mapping to `storybook-static/` (run after `build-storybook`) |
| `npm run test-storybook` | Run every story as a test (render, behaviour tests and axe) in headless Chromium; an axe violation fails it |
| `npm run dev` | Local Vite playground |
| `npm run build:lib` | Build the npm package (`@taruno2r/keel`) into `dist-lib/` |
| `npm run lint` | Lint with oxlint |

## Structure

```
.storybook/              Storybook config; theme switcher lives in preview.tsx
scripts/                 Build and check scripts (tokens, icons, manifest, components, agent files)
scripts/figma/           Read-only scripts run inside Figma to export variables, icons and components
.claude/skills/          /figma-to-code builds a component from Figma; /sync-tokens, /sync-icons and
                         /sync-components pull from Figma and check the code
src/
  tokens/
    figma/variables.json Snapshot of the Figma variables, text styles and effect styles (source of truth in code)
    generated/           Generated CSS + tokens.ts manifest. Do not edit.
    index.css            Token entry point + base body styles
  icons/
    figma/icons.json     Snapshot of the Figma icons
    generated/           Generated icon set. Do not edit.
  components/            One folder per component, with its stories
    manifest.json        Generated list of components, props and examples for agents. Do not edit.
    figma/components.json  Snapshot of the coded components' Figma properties (the Figma manifest). Do not edit.
    figma/mapping.json   Figma properties that map to code differently, with why
  docs/                  Introduction + Foundations pages (colour, spacing, border, typography, shadow, motion, icons and more)
  prototypes/            Interactive prototypes built from Keel components (not exported)
  index.ts               Public exports
```

Themes are the modes of the Figma **Accent** collection (`Default`, `Indigo`), applied with
`data-theme="default|indigo"`. See the **Introduction** page in Storybook for details.

## Keeping tokens in sync with Figma

After changing variables, text styles or effect styles in Figma, run `/sync-tokens` in Claude Code. It regenerates the tokens and runs
`npm run tokens:check`, which fails if the snapshot is stale or a token is missing from Storybook.
CI checks that the generated files match the snapshot, but nothing pulls from Figma automatically, so run the sync
whenever Figma changes.

## Keeping icons in sync with Figma

After changing icons on the Figma **Icons** page, run `/sync-icons` in Claude Code. It exports every `Icon/<name>`
component, regenerates the icon set and runs `npm run icons:check`.

## Building a component

Run `/figma-to-code` in Claude Code with the Figma component set. It reads the component's properties, variants,
variable bindings and annotations, reports parity gaps before coding, builds the component and its stories, and
updates the manifest, Figma snapshot and mapping. After changing a component by hand, run `npm run manifest`, then
`npm run manifest:check` and `npm run components:check`.

## Keeping components in sync with Figma

After changing components in Figma, run `/sync-components` in Claude Code. It saves a snapshot of the properties of
every Figma component that's built in code to `src/components/figma/components.json`, then runs
`npm run components:check`, which lists every difference: a new variant option, a renamed property, a changed
default. Components only in Figma are left out until they're built. Differences that are on purpose, like Figma's `Populated`, are listed in
`src/components/figma/mapping.json` with why. Like the token sync, nothing runs it automatically.

## Components for agents

Agents building with Keel can find every component, its props and example code in these places:

- **`src/components/manifest.json`**: a generated file in the repo. Run `npm run manifest` after changing a
  component's props, comments or stories, and `npm run manifest:check` to confirm it's up to date.
- **`src/components/figma/components.json`**: the same components as Figma has them, with their properties,
  options and variants. Use it with `mapping.json` to turn a Figma design into Keel code.
- **The published site**: [`llms.txt`](https://taruno2r.github.io/keel/llms.txt) links the manifest,
  `AGENTS.md` and the Figma mapping, so an agent can learn Keel without the repo.
- **Storybook's MCP server** at `http://localhost:6006/mcp`, while `npm run storybook` is running. It's set up
  for Claude Code in `.mcp.json`.

Only stories under **Components** are included. Foundations and prototypes opt out with `tags: ['!manifest']`.

## Licence

[MIT](LICENSE).
