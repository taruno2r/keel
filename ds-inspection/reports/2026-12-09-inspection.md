# Multi-Point Inspection Report — Keel

_Inspected: 2026-12-09 · Technician: Claude Code (Opus 5.5) · Previous inspection: first inspection_
_Vehicle profile: `ds-inspection/GARAGE.md` (checked in 2026-12-09)_

## The short version

Keel is a young system (16 days old) that is unusually well connected. The Figma file, the code and Storybook describe the same system: the 220 Figma variables match the code tokens, alias chains included, and every gap between Figma properties and code props is either recorded in `mapping.json` or flagged by `components:check`. The biggest weakness is that none of these checks run on their own: GitHub Actions only deploys Storybook, so tests, type checks, lint and the Figma parity checks run only when someone remembers. The one real accessibility failure is the `border/default` colour at 1.82:1. It is the only visible edge of unchecked checkboxes and radio buttons, empty text fields and text areas, and the Toggle when off, so those controls fail WCAG 1.4.11 in both themes and in both Figma and code. **Do next:** add a CI workflow that runs the existing checks on every PR.

**Overall: 64/100**: a conversation starter, not a grade. Fix the reds, schedule the yellows, re-run on a cadence.

## Inspection sheet

|  # | Station                         | Quality      | Light |      Score |
|---:|:--------------------------------|:-------------|:-----:|-----------:|
|  1 | Coverage & gaps                 | Complete     |  🟡   |       6/10 |
|  2 | Best practices                  | Sound        |  🟢   |       8/10 |
|  3 | Accessibility                   | Sound        |  🟡   |       6/10 |
|  4 | Shared language                 | Sound        |  🟢   |       8/10 |
|  5 | Testing & validation            | Sound        |  🟡   |       4/10 |
|  6 | Orchestration                   | Synchronized |  🟢   |       8/10 |
|  7 | Governance & version control    | Extensible   |  🟡   |       5/10 |
|  8 | Feedback & adoption             | Extensible   |  🟡   |       4/10 |
|  9 | Machine-readable docs & context | AI-Ready     |  🟢   |      8/10† |
| 10 | Agent access                    | AI-Ready     |  🟡   |       7/10 |
|    | **Overall**                     |              |       | **64/100** |

**Lights:** 🟢 4 green · 🟡 6 yellow · 🔴 0 red · 0 not inspected

† Provisional green: no cold generation test was run this pass (see Station 9).

**Key:** 🔴 Red (0–3): broken or missing; the light is ON · 🟡 Yellow (4–7): drift or gaps; schedule a fix · 🟢 Green (8–10): healthy, no action needed · **N/I**: not inspected (no evidence access; never guessed)

Scored for a **solo** maintainer with **no consumers yet** (GARAGE.md). A platform team with these results would score lower on Stations 7 and 8.

## Evidence basis

- **Access used this pass:** all four assets live.
  - **Design library:** Figma Console MCP connected to "Keel" via `figma_execute`, sweeping the whole file: every page, component, variable and text style.
  - **Code:** the repo.
  - **Docs:** Storybook at localhost:6006, its `index.json` and its MCP server.
  - **Process:** git and `gh`.
- **Findings tagged `[verified]`:** 41 · **`[reported]`:** 3 (team size, reason for the inspection, and that Keel has no consumers)

## Station records

### Station 1 — Coverage & gaps: YELLOW (6/10)
- **Inventory:**
  - Design: 22 published components (26 including the private `.`-prefixed parts), 58 icons, and 2 empty pages.
  - Code: 18 components.
  - Docs: 18 of 18 code components have a Storybook page (sampled: everything).
- **Evidence level:** live on all three.
- **Findings:**
  - [verified] **The three columns line up for every built component.** All 18 code components exist in Figma and in Storybook, with a usage description on the Figma component and in the manifest.
  - [verified] **Four Figma components have no code yet:** Chip, ColorSelector, Footer, and Navigation (with `.Navigation Item`). Three of them (ColorSelector, Footer, Navigation) also have no Figma description.
  - [verified] **Two pages are empty placeholders:** Breadcrumb and Header.
  - [verified] **Core staples missing on both sides:** Select / Combobox, Dialog / Modal, Menu / Popover, Card, Table, Accordion, Pagination, Breadcrumb, an inline Alert / Banner, and a loading state (Spinner, Skeleton or button loading). The Task detail prototype also hit Avatar group and Date picker (`src/prototypes/TaskDetail/TaskDetail.stories.tsx`).
  - [verified] **Tokens are complete and tiered:** 220 variables cover colour, spacing, radius, border width, type, interactive (focus ring, press scale, disabled) and motion. Primitives feed semantics, and both Figma and code keep the aliases.
  - [verified] **Missing token families:** no elevation or shadow tokens, no z-index tokens (`src/components/Tooltip/Tooltip.css:10` and the Task detail toast stack use `1000`), no layout width tokens, and no semantic font tokens (the Introduction says so).
  - [verified] **Distribution:**
    - Storybook is published to GitHub Pages on every push to master (`.github/workflows/storybook-pages.yml`).
    - The npm package is private 0.0.0 and unpublished (a deviation, see below).
- **Benchmark:** compared from my own knowledge of Material, Carbon, Polaris, Primer and Atlassian. No design-systems knowledge MCP was connected.
- **Not inspected:** product needs, because there are no consumer products.
- **Deviations noted:** not published to npm yet, on purpose.
- **First move:** build the four Figma-only components with `/figma-to-code`. Then decide which staples to design next; Select and Dialog are the ones the prototypes hit.

### Station 2 — Best practices: GREEN (8/10)
- **Sampled:**
  - Figma: all 26 non-icon components, swept for variable bindings.
  - Code: Button, Toggle, Tabs, TextField, Toast and Tooltip.
  - Docs: the Introduction and Button pages.
- **Evidence level:** live.
- **Findings:**
  - [verified] *format* **Figma variable binding is nearly complete.** Every solid fill, stroke, padding, corner radius and text node in the 26 non-icon components is bound to a variable or text style. Three auto-layout gaps are raw values:
    - Footer › Layout (142px)
    - Separator (10px)
    - Tabs (8px; `spacing/2x` exists)
  - [verified] *format* **No broken instances:** all 325 instances in the file resolve to a main component. Private parts are named with a `.` prefix, and the file is organised one page per component, with Icons separate.
  - [verified] *format* **Variables have no descriptions or narrow scopes:** 0 of 220 have a description, and 98 use the `ALL_SCOPES` scope. Figma's pickers therefore offer every variable for every property, including primitives where only semantics should go.
  - [verified] *industry* **Code is semantic and uses tokens only:**
    - Native `<button>`, `<input type="checkbox" role="switch">` and `<a>`.
    - No hex values in component CSS, and no primitive colour tokens used directly.
    - No directional `left`/`right`/`-left` properties in component CSS, so nothing blocks RTL.
  - [verified] *org* **Fixed sizes are deliberate:** control sizes such as Button heights of 32/40/48px are plain px values that match Figma, and each one has a comment explaining it (`Button.css:36`).
  - [verified] *format* **Docs:** every component page carries a "when to use" description with don'ts, live stories and a props table. The Introduction explains the naming rule, token layers, themes and generated files.
- **Not inspected:** what Storybook docs look like to someone outside the team.
- **Deviations noted:** none.
- **First move:** in Figma, bind the Tabs and Separator gaps, and set variable scopes so primitives don't show up in the pickers.

### Station 3 — Accessibility: YELLOW (6/10)
- **Sampled:**
  - Components: Toggle, Tabs, Button, IconButton, TextField and Toast.
  - Contrast: 22 semantic pairs × 2 themes (Default, Indigo), computed from the code tokens. They match the Figma variables value for value (Station 6), so the result holds for both.
  - Design side: annotations swept, and descriptions read.
- **Evidence level:** live.
- **Findings:**
  - [verified] **Semantics and keyboard are solid:**
    - Toggle is a native checkbox with `role="switch"`.
    - Tabs implement the WAI-ARIA tabs pattern: arrow keys, Home and End, roving `tabIndex`, `aria-selected` and `aria-controls`.
    - IconButton requires a `label`.
    - TextField wires `aria-invalid` and `aria-describedby` to its error and description.
    - Toast uses `status` for neutral and success messages and `alert` for warning and danger.
  - [verified] **WCAG 1.4.11 fail: `border/default` is 1.82:1 on `surface/page` in both themes.** It is the only boundary of:
    - an unchecked Checkbox and RadioButton
    - an empty TextField and TextArea
    - a Toggle that is off (`Checkbox.css:43`, `RadioButton.css:43`, `TextField.css:26`, `TextArea.css:33`, `Toggle.css:39`)

    These controls need 3:1. Axe doesn't test this, so the suite passes.
  - [verified] **The rest of the text passes 4.5:1** in both themes; the lowest is `text/secondary` on `surface/card` at 4.82 (Indigo) and 4.97 (Default).
  - [verified] **Near miss:** `text/on-feedback` on `surface/success` is 3.98:1. Today it only colours the Toast success icon (non-text, needs 3:1), so it passes. White text on `surface/success` would fail.
  - [verified] **Axe runs on all 131 stories, but in warn-only mode** (`a11y.test: 'todo'`, `.storybook/preview.tsx`). The one current violation is colour contrast on Foundations / Interactive, a docs page, not a component.
  - [verified] **Keyboard assertions exist in 9 of 18 components' stories,** including Tabs, Tooltip, Toggle and RadioButtonGroup. TextField, TextArea and Label have no play tests.
  - [verified] **Target size:** Checkbox, RadioButton and Toggle are 20px tall. Clicking the label enlarges the target, but a Toggle used without a wrapping label can fall under WCAG 2.5.8's 24px minimum.
  - [verified] **Design side is thin:** there are 2 annotations in the whole file and no annotation kit. Some Figma descriptions include accessibility guidance (for example, IconButton tells you to give it a label).
- **Not inspected:** screen-reader runs (VoiceOver or NVDA), and forced-colors mode.
- **Deviations noted:** none.
- **First move:** in Figma, darken `border/default` (or add a control-border token) to at least 3:1, then sync tokens. One variable fixes all six components.

### Station 4 — Shared language: GREEN (8/10)
- **Swept:**
  - Every prop across all 18 components, from the manifest.
  - Figma and code token names (220 of 220).
  - All Figma property mappings, via `components:check`.
- **Evidence level:** live.
- **Findings:**
  - [verified] **One naming rule, written down and followed.** Figma `keel-color/surface/accent` becomes `--keel-color-surface-accent`, for all 220 tokens (`src/docs/Introduction.mdx`). The semantic tier is named by role (`surface/accent`, `text/secondary`); primitives by value (`slate/950`), which is correct for that tier.
  - [verified] **Shared concepts share names:** `variant`, `size`, `disabled`, `label`, `checked` / `defaultChecked` and `description` mean the same thing in every component that has them.
  - [verified] **Every gap between Figma properties and code props is recorded with a reason** in `src/components/figma/mapping.json` (for example, Figma `errorText` → code `error`, and `State` as a browser state), and `components:check` reports them.
  - [verified] **Same name, different type:** `error` is a `boolean` on Checkbox, CheckboxGroup, RadioButton and RadioButtonGroup, but a `string` message on TextField and TextArea.
  - [verified] **Three names for the icon prop:** `Icon name`, `IconButton iconName` and `Button iconLeft` / `iconRight`. They come from Figma, so the parity rule keeps them, but an agent has to learn all three.
  - [verified] **Small Figma drift:** the page is named "Tab" while the component is "Tabs".
- **Guardrails:** `components:check`, `manifest:check` and `tokens:check` exist, but they run locally only (see Station 5).
- **Deviations noted:** props follow Figma names 1:1 by rule, even where code conventions differ.
- **First move:** decide in Figma whether checkbox and radio `error` should carry a message. If so, rename the boolean (for example, `invalid`) so `error` always means text.

### Station 5 — Testing & validation: YELLOW (4/10)
- **Inspected:**
  - `.github/workflows/`
  - all 18 components' stories (play counts, keyboard assertions)
  - a full `test-storybook` run: 131 of 131 passed
  - the `tokens:check`, `icons:check`, `components:check` and `manifest:check` scripts
- **Evidence level:** live.
- **Findings:**
  - [verified] **CI doesn't run any check.** The only workflow builds and deploys Storybook after merge. `tsc -b`, lint, `test-storybook` (render, play and axe) and the four Figma parity checks run only on a laptop. PR descriptions show they were run every time, but nothing enforces it, and `master` has no branch protection (GitHub API: "Branch not protected").
  - [verified] **The tests assert behaviour:** Tabs has 6 play tests checking roles, `aria-selected`, roving tabindex and arrow keys. Checkbox has 10 and RadioButtonGroup has 9. Thin spots:
    - TextField, TextArea and Label: 0 play tests
    - Avatar, Badge and Icon: 1 each
  - [verified] **No visual regression is wired up.** `@chromatic-com/storybook` is installed, but nothing runs it, so a token change has no screenshot safety net.
  - [verified] **Design-side validation exists as scripts:** parity checks against Figma snapshots, plus checks that every token appears in Storybook. There's no linting of the Figma file itself.
  - [verified] **AI output is checked against concrete gates, not scored with rubrics:** the repo skills (`figma-to-code`, `sync-*`) end in deterministic checks and a Storybook check, and the Storybook MCP tells agents to run `test-run`. There is no rubric-based eval of generated UI.
- **Not inspected:** —
- **Deviations noted:** none.
- **First move:** add `.github/workflows/checks.yml`, running `tsc -b`, `lint`, `tokens:check`, `icons:check`, `manifest:check`, `components:check` and `test-storybook` on every PR. Then make it a required check on `master`.

### Station 6 — Orchestration: GREEN (8/10)
- **Diffed:**
  - Live Figma variables against the code tokens.
  - Generated CSS against the repo snapshot (`tokens:check`).
  - Icons against Figma (`icons:check`, fingerprint `2fcf2ce6`).
  - All 18 components' properties (`components:check`).
  - The manifest against the source (`manifest:check`).
- **Token diff:** 220 design variables vs 220 code tokens.
  - Names match by the documented rule, including all 5 primitive families sampled (cyan, mustard and ink added recently, 11 each on both sides).
  - Values matched in every spot-check:
    - `slate/50`, `slate/500`, `indigo/600`, `mustard/500`, `ink/900`, `cyan/700` and `tomato/800`
    - `surface/card` and `border/focus` in both modes
    - `interactive/disabled`, `active/scale-1` and `duration-3`
  - Alias structure matches: semantic tokens point at the same primitives on both sides, and the code keeps them as `var()` references.
  - Design-only tokens: none. Code-only tokens: none.
- **Evidence level:** live on both sides.
- **Findings:**
  - [verified] **One source of truth with generated copies:** Figma variables → `src/tokens/figma/variables.json` → `scripts/build-tokens.mjs` → `src/tokens/generated/*.css`, and the same pattern for icons and component properties.
  - [verified] **The component manifest is generated from source** and checked. Usage descriptions are written into Figma as part of `/figma-to-code`, so design and docs share the same text.
  - [verified] **Snapshot staleness is the remaining risk:** the variables snapshot was last committed on 2026-12-04 and the components snapshot exported on 2026-12-08. Nothing notices a Figma edit until someone runs `/sync-tokens` or `/sync-components`. Today's live spot-check found no drift.
  - [verified] **No Figma Code Connect.** `mapping.json` is a custom contract the repo's checks read, so Figma Dev Mode and the Figma MCP don't point at Keel's code.
- **Not inspected:** —
- **Deviations noted:** none.
- **First move:** schedule a weekly job that exports from Figma and runs the checks, or add it to the CI from Station 5, so Figma edits show up as a failing check instead of waiting for someone to remember.

### Station 7 — Governance & version control: YELLOW (5/10)
- **Inspected:**
  - 50 first-parent commits on `master`
  - 49 merged PRs, with body lengths
  - tags and releases
  - branch protection
  - the issue tracker
  - `AGENTS.md` and the repo skills
- **Evidence level:** live.
- **Findings:**
  - [verified] **Every change since the first commit came in through a PR:** 49 of 49. The median PR description is about 770 characters, with a summary, what's left for later, and the checks run.
  - [verified] **The process is written down where it's actually used:** `AGENTS.md` (which components exist, how to build one, what to run after a change) and four repo skills for building and syncing.
  - [verified] **No CHANGELOG, no version tags or releases** (the package is 0.0.0), and no CONTRIBUTING guide or PR template. The history of changes lives only in PR descriptions.
  - [verified] **No branch protection on `master`.**
  - [verified] **The issue tracker is unused (0 issues),** so known gaps (missing components, the Avatar-on-card problem, z-index tokens) live only in story descriptions and PR bodies.
  - [reported] **Solo ownership,** which is clear by definition.
- **Not inspected:** —
- **Deviations noted:** breaking changes ship without migration notes because nothing consumes Keel yet (owner's rule). This is fine until the first consumer arrives.
- **First move:** turn on branch protection with required checks (pairs with Station 5), and file the known gaps as GitHub issues.

### Station 8 — Feedback & adoption: YELLOW (4/10)
- **Measured:** consumer repos (none), prototypes, and where feedback is recorded.
- **Evidence level:** live (repo), plus [reported] that no app uses Keel.
- **Findings:**
  - [reported] **No consumers yet,** so there is no adoption to measure. This is pre-adoption, not abandonment.
  - [verified] **Prototypes act as the feedback loop.** `src/prototypes/` builds realistic screens only from Keel. Task detail used 14 components together and surfaced six findings:
    - no Select or Menu
    - no Dialog
    - no Avatar group
    - no Date picker
    - Avatar and Badge disappear on `surface/card`
    - no z-index tokens
  - [verified] **Those findings aren't tracked anywhere that drives a backlog:** no issues, no roadmap file.
  - [verified] **This is the first inspection;** there's no cadence yet.
- **Not inspected:** usage analytics, because there is nothing to measure.
- **Deviations noted:** pre-adoption by design.
- **First move:**
  - Turn each prototype finding into an issue with a `from-prototype` label, so prototype → backlog is a visible loop.
  - Book the next inspection.
  - When the first product adopts Keel, add a dependency and import scan.

### Station 9 — Machine-readable docs & context: GREEN (8/10, provisional)
- **Inventoried:**
  - `src/components/manifest.json`: 18 components with import, usage description, props (type, allowed values, default), examples and `iconNames`.
  - `AGENTS.md` / `CLAUDE.md`.
  - Tokens as CSS custom properties, `tokens.ts` and Figma variables.
  - `components.json` / `mapping.json`.
  - Usage descriptions on the Figma components.
  - The three skill profiles.
- **Generation test:** not run cold this pass.
- **Evidence level:** live.
- **Findings:**
  - [verified] **The machine layer is generated from source and checked** (`npm run manifest`, `manifest:check`), so it can't quietly go stale while the checks run.
  - [verified] **Usage rules are phrased as rules:** "Don't use tabs to move through steps", "Badges are for reading only", "For a single line… use a text field". The manifest and the Figma descriptions carry the same text.
  - [verified] **Prototypes are kept out of the manifest** (`tags: ['!manifest']`), so agents don't mistake them for components.
  - [verified] **No `llms.txt` or equivalent** on the published Storybook (`taruno2r.github.io/keel`). An agent without the repo or the local MCP has no machine-readable entry point.
  - [verified] **Composition guidance is thin:** the manifest describes each component on its own. Nothing machine-readable covers page layout (Keel has no layout components; pages are HTML plus tokens), or known traps like Avatar on `surface/card`.
  - [verified] **Indirect proof:** the Task detail prototype is a 14-component composition built only from Keel, with no restyling. This doesn't replace a cold test.
- **Not inspected:** a cold-agent generation test.
- **Deviations noted:** none.
- **First move:** run a cold generation test (a fresh agent with only `AGENTS.md` and the manifest builds a settings page), and add every stumble to the manifest descriptions or `AGENTS.md`.

### Station 10 — Agent access: YELLOW (7/10)
- **Surfaces mapped:**
  - the Storybook MCP (`@storybook/addon-mcp` 10.6.8, `.mcp.json`)
  - the repo manifest and `AGENTS.md`
  - four repo skills and three skill profiles
  - the Figma Console bridge for design
- **Live test:** the MCP was tested (below); no cold page rebuild was run.
- **Evidence level:** live.
- **Findings:**
  - [verified] **The Storybook MCP works and steers agents well.** It has 8 tools (`docs-list`, `docs-show`, `docs-show-story`, `stories-preview`, `test-run`, `get-storybook-story-instructions`, `stories-changed`, `stories-find-by-component`). Its instructions forbid inventing props, and `docs-show components-button` returned Button's real description and stories.
  - [verified] **The MCP only exists while `npm run storybook` runs locally.** This session started with `keel-storybook` failing to connect (ECONNREFUSED) until Storybook was started. The published GitHub Pages Storybook has no MCP endpoint.
  - [verified] **No Code Connect,** so Figma-side design-to-code flows (Dev Mode, the Figma MCP) produce generic code rather than `import { Button } from 'keel'`.
  - [verified] **Repeatable workflows exist and are used:** `/figma-to-code` (49 PRs built this way), `/sync-tokens`, `/sync-icons` and `/sync-components`.
  - [verified] **Easy to find for agents working in the repo:** `AGENTS.md` names the manifest, the Figma mapping files and the MCP. People outside the repo have nothing to find yet.
- **Not inspected:** a cold page rebuild through the MCP.
- **Deviations noted:** none.
- **First move:** make Keel's knowledge reachable without a local server. Publish the manifest and an `llms.txt` with the GitHub Pages Storybook, or host Storybook's MCP. Then add Code Connect for the 18 built components.

## Related course lessons

- **No CI enforcement (Station 5):** [Station 5: Testing & Validation](https://learn.bradfrost.com/lessons/76552059), *AI and Design Systems*. Covers exactly this gap: a good local suite with no CI and no visual regression. Paid course; enrollment required.
- **`border/default` contrast (Station 3):** [Station 3: Accessibility](https://learn.bradfrost.com/lessons/76519781), *AI and Design Systems*. Covers fixing contrast at the token level so every component inherits the fix. Paid course; enrollment required.
- **Missing staples (Station 1):** [Station 1: Coverage & Gaps](https://learn.bradfrost.com/lessons/76494809), *AI and Design Systems*. Covers deciding which gaps deserve a component. Paid course; enrollment required.

## Next service

- Work order: `ds-inspection/work-orders/2026-12-09-work-order.md`
- Recommended cadence: deep inspection quarterly, or before showing Keel to a new audience. Everyday checks to wire into CI: Stations 3 (axe, set to fail), 4 and 6 (`components:check`, `tokens:check`, `icons:check`, `manifest:check`), and 5 (`tsc`, lint, `test-storybook`).
- Re-inspect by: 2027-03-09
