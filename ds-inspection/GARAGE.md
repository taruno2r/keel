# GARAGE.md — Keel
_Checked in: 2026-12-09 · Re-confirm at next inspection_

## Vehicle
- System: Keel, a React design system. Figma is the source of truth; Storybook documents every component.
- Team: solo (one person doing design and code, working with AI agents) · Consumers: none yet; no app uses Keel
- Age: 16 days (first commit 2026-11-23) · about 100 commits, 49 PRs, no rebuilds
- Reason for service: showing it to others; a baseline to present

## Assets
- Design library: Figma file "Keel" (`8IEdts3bNiwKEwISZ9Md9D`). 26 pages (one per component, plus Icons), 19 component sets plus 7 single components outside the Icons page, and 220 variables in 6 collections (Primitives, Spacing and Radius, Accent with Default and Indigo modes, Typography, Interactive, Motion). 18 text styles; no paint or effect styles.
- Code library: React 19 + TypeScript + Vite, `src/components/` (18 components), entry `src/index.ts`, package `keel` (private, 0.0.0, not published). Tokens are generated from Figma variables by `scripts/build-tokens.mjs` into `src/tokens/generated/*.css`; icons come from Figma via `scripts/build-icons.mjs`.
- Docs: Storybook 10.6.8 (`npm run storybook`, port 6006): Introduction, 8 Foundations pages, 17 component pages with autodocs, 3 prototype pages. Component descriptions are also written on the Figma components.
- Process: GitHub (`taruno2r/keel`): PR per component. GitHub Actions: `checks.yml` runs every check on each PR and is required on the protected `master` (since 2026-12-09), and `storybook-pages.yml` deploys Storybook. Repo skills `figma-to-code`, `sync-components`, `sync-tokens` and `sync-icons` in `.claude/skills/`.
- AI surface: `AGENTS.md` / `CLAUDE.md`, `src/components/manifest.json` (generated), `src/components/figma/components.json` and `mapping.json` (the Figma↔code contract), and the Storybook MCP (`@storybook/addon-mcp`, `.mcp.json`). Three skill profiles (`ds-ascii/`, `vibe-killer/`, `product-to-storybook/`).

## Evidence access map
| Asset | Access | Verified how |
|---|---|---|
| Design library | live | Figma Console MCP (Desktop Bridge 2.1.2, port 9223) connected to "Keel". `figma_execute` swept every page, component, variable and text style. Native Figma MCP not used (the user declined it). |
| Code library | live | Repo open; read `src/index.ts`, `manifest.json`, the token CSS and the components |
| Docs | live | Storybook running at localhost:6006; `index.json` returned 151 entries |
| Process | live | `git log`, `gh pr list` / `gh issue list`, `.github/workflows` |

## Known symptoms
- Gaps the Task detail prototype surfaced: no Select or Menu, Dialog, Avatar group or Date picker.
- Avatar and the default Badge have no visible shape on a `surface/card` background.
- Tooltip and the Toast stack use `z-index: 1000`; there are no z-index tokens.

## Probable greens
- Figma↔code parity work: manifest, snapshot, mapping and checks (`components:check`, `manifest:check`)
- Tokens generated from Figma variables

## Intentional deviations
- No consumers yet, so breaking prop changes to match Figma ship without shims or migration notes (owner's rule).
- Component states come only from each component's own Figma variants. Gaps are flagged, not filled by borrowing from other components.
- Prototypes are deliberately outside the package and the manifest.
- Not published to npm yet (private 0.0.0).

## Scope & frame
- Stations this pass: all 10 · Scoring frame: solo
- Out of scope: none
