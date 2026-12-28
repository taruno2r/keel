# Keel for agents

Keel is a React design system. Figma is the source of truth, and Storybook documents every component.

## Which components exist

Read `src/components/manifest.json` before building UI. It lists every component with its import, a
description of when to use it, its props (type, allowed values, default) and example code. Props typed
`IconName` take one of the names in its `iconNames` list. Import components only from the package entry
point: `import { Button } from '@taruno2r/keel'` (inside this repo, `src/index.ts`).

To build from a Figma design, `src/components/figma/components.json` lists the same components as Figma has
them, with their properties, and `src/components/figma/mapping.json` says how those map to code props (Figma's
`State` is a browser state, `Populated` is the field's value, and so on). A Figma component that isn't in these
files isn't built yet: don't invent it, say it's missing.

While Storybook is running (`npm run storybook`), the same information is available from its MCP server at
`http://localhost:6006/mcp`, set up in `.mcp.json`. Without the repo or a running Storybook, start at
`https://taruno2r.github.io/keel/llms.txt`: the published site carries the manifest, these instructions and the Figma
mapping.

Use only these components and their props. Style layouts with Keel tokens (`--keel-*` CSS variables), and
don't restyle components: if one can't do what you need, say so instead of working around it.

Set text in Keel's text styles (Foundations / Typography in Storybook): each is a `font` value,
`font: var(--keel-typography-body-large)`, and a class, `.keel-typography-body-large`. Headings `h1` to `h6` use
Heading H1 to H6 by default; for a heading that looks smaller than its level, add the class of the style it should
look like (`<h2 class="keel-typography-heading-h4">`).

## Building a new component

To build a component from its Figma component set, follow `.claude/skills/figma-to-code/SKILL.md` (`/figma-to-code`).

## After changing a component

Run `npm run manifest` to regenerate the manifest, then `npm run manifest:check` and `npm run components:check`.
