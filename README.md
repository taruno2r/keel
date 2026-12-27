# Keel

A themeable web design system (React + TypeScript), documented in Storybook.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run tokens` | Regenerate CSS tokens from `src/tokens/figma/variables.json` |
| `npm run tokens:check` | Fail if generated tokens are stale or a token isn't shown in Storybook |
| `npm run tokens:diff` | List variables added/removed/changed since the last commit |
| `npm run manifest` | Regenerate `src/components/manifest.json`, the list of components and props for agents |
| `npm run manifest:check` | Fail if the component manifest is out of date |
| `npm run components:check` | Fail if the coded components differ from the Figma components |
| `npm run storybook` | Start Storybook at http://localhost:6006 |
| `npm run build-storybook` | Build static Storybook to `storybook-static/` |
| `npm run agent-files` | Add `llms.txt`, the manifest, `AGENTS.md` and the Figma mapping to `storybook-static/` (run after `build-storybook`) |
| `npm run test-storybook` | Run every story as a test (render + a11y) in headless Chromium |
| `npm run dev` | Local Vite playground |
| `npm run lint` | Lint with oxlint |

## Structure

```
.storybook/              Storybook config; theme switcher lives in preview.tsx
scripts/build-tokens.mjs Figma variables JSON -> CSS custom properties
scripts/figma/           Read-only script run inside Figma to export variables
.claude/skills/          /sync-tokens, /sync-icons and /sync-components: pull from Figma and check the code
src/
  tokens/
    figma/variables.json Snapshot of the Figma variables and effect styles (source of truth in code)
    generated/           Generated CSS + tokens.ts manifest. Do not edit.
    index.css            Token entry point + base body styles
  components/            One folder per component, with its stories
    manifest.json        Generated list of components, props and examples for agents. Do not edit.
    figma/components.json  Snapshot of the coded components' Figma properties (the Figma manifest). Do not edit.
    figma/mapping.json   Figma properties that map to code differently, with why
  docs/                  Introduction + Foundations stories (colors, spacing, border, type)
  prototypes/            Interactive prototypes built from Keel components (not exported)
  index.ts               Public exports
```

Themes are the modes of the Figma **Theme** collection (`Default`, `Indigo`), applied with
`data-theme="default|indigo"`. See the **Introduction** page in Storybook for details.

## Keeping tokens in sync with Figma

After changing variables in Figma, run `/sync-tokens` in Claude Code. It regenerates the tokens and runs
`npm run tokens:check`, which fails if the snapshot is stale or a token is missing from Storybook.
There is no automatic check yet, so run the sync whenever Figma variables change.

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
- **Storybook's MCP server** at `http://localhost:6006/mcp`, while `npm run storybook` is running. It's set up
  for Claude Code in `.mcp.json`.

Only stories under **Components** are included. Foundations and prototypes opt out with `tags: ['!manifest']`.
