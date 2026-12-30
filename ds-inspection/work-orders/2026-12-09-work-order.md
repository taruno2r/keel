# Work Order — Keel

_From inspection: `reports/2026-12-09-inspection.md` · Written: 2026-12-09_

Reds get fixed now. Yellows get scheduled. Greens get left alone (and celebrated). Every item cites its station and evidence. This is the technician's recommendation; the owner sets the priorities.

## 🔴 Fix now (reds)

No station scored red. The first two yellows below are the closest to red and the highest leverage, so treat them as fix-now.

### 1. Run the checks in CI and protect `master` (done 2026-12-09: #51, #52)
- **Station:** 5, Testing & validation (also 3, 4, 6, 7) · **Evidence:** [verified] `.github/workflows/` has only `storybook-pages.yml` (build and deploy after merge); `gh api …/branches/master/protection` returns "Branch not protected".
- **Why it's first:** Keel's strengths (parity checks, generated manifest, axe, behaviour tests) only hold while someone remembers to run them. One workflow makes them permanent and turns Stations 4 and 6 from a habit into a guarantee.
- **First move:**
  - Add `.github/workflows/checks.yml` on `pull_request`: `npm ci`, `npx tsc -b`, `npm run lint`, `tokens:check`, `icons:check`, `manifest:check`, `components:check`, and `test-storybook` (with Playwright Chromium installed).
  - Make it a required status check on `master`.
- **AI assist:** an agent can write the workflow and run it on a test PR. Choosing which checks block a merge is your call.
- **Done when:** a PR that breaks a check can't be merged.
- **Effort:** S

### 2. Give form controls a 3:1 border (done 2026-12-09: #53, `border/default` → `slate/400`, 3.46:1)
- **Station:** 3, Accessibility · **Evidence:** [verified] `border/default` (`slate/300`, #b9c0d4) is 1.82:1 on `surface/page` (#ffffff) in both themes. It is the only boundary of Checkbox, RadioButton, TextField, TextArea and Toggle (off), which fails WCAG 1.4.11.
- **Why it's first:** a single token fixes six components, in Figma and in code.
- **First move:** in Figma, point the control borders at a token of at least 3:1, either a new `border/control` or a darker `border/default`. `slate/400` (#7d89b0) is 3.46:1 on white. Keep the lighter value for Separator and Toast if they should stay subtle. Then run `/sync-tokens` and re-check.
- **AI assist:** an agent can recompute every pair and update code once the variable changes. The visual call is yours.
- **Done when:** the contrast script reports at least 3:1 for every control boundary, in both themes.
- **Effort:** S

## 🟡 Schedule (yellows)

### 3. Build the four Figma-only components (Footer done 2026-12-24: #72)
- **Station:** 1, Coverage · **Evidence:** [verified] Chip, ColorSelector, Footer and Navigation (with `.Navigation Item`) exist in Figma with no code. ColorSelector, Footer and Navigation have no Figma description.
- **First move:** run `/figma-to-code` on Chip first (it's already described), then Navigation. · **Done when:** `components:check` lists 22 components. · **Effort:** M
- **Suggested timing:** before the next showing.

### 4. Decide which staples to design next (done 2026-12-28: #58–#84, Select, Modal, Card and six more built)
- **Station:** 1, Coverage; 8, Feedback · **Evidence:** [verified] no Select or Menu, Dialog, Card, Table, Accordion, Pagination, Breadcrumb, inline Alert, loading state, Avatar group or Date picker. Task detail hit four of them. Breadcrumb and Header pages exist but are empty.
- **First move:** rank them by which prototypes need them. Select and Dialog are already blocking. · **Done when:** the top three are designed in Figma. · **Effort:** L
- **Suggested timing:** this quarter.

### 5. File known gaps as issues (done 2026-12-28: #57–#88, 16 issues filed)
- **Station:** 7, Governance; 8, Feedback · **Evidence:** [verified] 0 GitHub issues. Gaps live in `TaskDetail.stories.tsx` and PR descriptions.
- **First move:** one issue per gap from Stations 1 and 3, labelled `from-prototype` or `from-inspection`. · **Done when:** each work-order item links to an issue. · **Effort:** S
- **Suggested timing:** this week.

### 6. Make axe fail the build, and test the fields (done 2026-12-22: #56)
- **Station:** 3, Accessibility; 5, Testing · **Evidence:** [verified] `a11y.test: 'todo'` in `.storybook/preview.tsx`. The one violation is colour contrast on Foundations / Interactive. TextField, TextArea and Label have no play tests.
- **First move:**
  - Fix or exclude the Foundations / Interactive contrast issue, then set `a11y.test: 'error'`.
  - Add play tests for typing, error announcement (`aria-invalid`, `aria-describedby`) and label focus on TextField and TextArea.
- **Done when:** an axe violation fails CI, and all 18 components have at least one behaviour test. · **Effort:** S
- **Suggested timing:** right after item 1.

### 7. Add visual regression
- **Station:** 5, Testing · **Evidence:** [verified] `@chromatic-com/storybook` is installed but not run anywhere.
- **First move:** connect Chromatic (or Playwright screenshots) to the CI from item 1, and take baselines in both themes. · **Done when:** a token change shows a visual diff on its PR. · **Effort:** S–M
- **Suggested timing:** before the next token change.

### 8. Notice Figma drift without being asked
- **Station:** 6, Orchestration · **Evidence:** [verified] the snapshots were refreshed on 2026-12-04 (variables) and 2026-12-08 (components) by running skills by hand.
- **First move:** a weekly scheduled run of the sync skills that opens a PR when Figma changed. · **Done when:** a Figma edit becomes a PR within a week without you starting it. · **Effort:** M
- **Suggested timing:** this quarter.

### 9. Make agent access work without a local server (done 2026-12-22: #56, live once the Pages deploy runs)
- **Station:** 10, Agent access; 9, Machine-readable docs · **Evidence:** [verified] the `keel-storybook` MCP failed (ECONNREFUSED) until `npm run storybook` ran. The GitHub Pages site has no manifest, `llms.txt` or MCP.
- **First move:** copy `manifest.json` into `storybook-static/` and add an `llms.txt` that links it, `AGENTS.md` and the Storybook pages, in the Pages workflow. · **Done when:** an agent can learn Keel from `taruno2r.github.io/keel` alone. · **Effort:** S
- **Suggested timing:** before showing it to others.

### 10. Add Code Connect
- **Station:** 10, Agent access; 6, Orchestration · **Evidence:** [verified] no `*.figma.tsx` and no `figma.config.json`. `mapping.json` already holds the property-to-prop mapping.
- **First move:** generate Code Connect files from `mapping.json` for the 18 components. · **Done when:** Dev Mode shows `import { Button } from 'keel'` for Button. · **Effort:** M
- **Suggested timing:** this quarter.

### 11. Run a cold generation test
- **Station:** 9, Machine-readable docs · **Evidence:** [verified] no cold test was run; Station 9's green is provisional.
- **First move:** a fresh agent with only `AGENTS.md`, the manifest and the MCP builds a settings page; log every stumble. · **Done when:** the stumbles are fixed in the manifest or `AGENTS.md` and a re-run is clean. · **Effort:** S
- **Suggested timing:** this month.

### 12. Smaller tidy-ups
- **Station:** 2, 3, 4 · **Evidence:** [verified]
  - Figma gaps not bound to variables: Tabs (8px) and Separator (10px).
  - 0 of 220 variables have descriptions, and 98 use `ALL_SCOPES`.
  - `error` is a boolean on checkboxes and radio buttons but a string on text fields.
  - The Figma page "Tab" holds the component "Tabs".
  - Toggle is 20px tall (WCAG 2.5.8).
  - No z-index or shadow tokens.
- **First move:** batch the Figma-side fixes in one pass, then `/sync-components`. · **Done when:** re-inspection finds none of these. · **Effort:** S each
- **Suggested timing:** before the next inspection.

## 🔧 Access upgrades (sharper next inspection)

- Connect a design-systems knowledge MCP (`claude mcp add --transport http design-systems https://design-systems-mcp.southleft.com/mcp`) so Station 1's benchmark can be checked against a source instead of written from memory.
- Keep the Figma Desktop Bridge plugin open during inspections; it unlocked every design-side finding this time.

## 🟢 Keeping the greens green

- **Station 2, Best practices:** run a Figma binding sweep (the `figma_execute` check from this inspection) as part of `/figma-to-code`.
- **Station 4, Shared language:** `components:check` in required CI (item 1).
- **Station 6, Orchestration:** `tokens:check`, `icons:check` and `components:check` in required CI, plus the weekly sync (item 8).
- **Station 9, Machine-readable docs:** `manifest:check` in required CI, and repeat the cold generation test after each new component.

## Cadence

- Re-inspect (deep, all stations): 2027-03-09, or before showing Keel to a new audience.
- Everyday checks to wire into CI now: `tsc -b`, lint, `test-storybook` with axe set to error, and `tokens:check`, `icons:check`, `manifest:check` and `components:check`.
- Owner of this work order: the Keel maintainer (solo) · Review: at the start of each component PR, pick the next open item.
