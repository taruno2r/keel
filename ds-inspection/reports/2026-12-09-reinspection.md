# Multi-Point Inspection Report — Keel (re-inspection)

_Inspected: 2026-12-09 (afternoon) · Technician: Claude Code (Opus 5.5) · Previous inspection: `reports/2026-12-09-inspection.md` (same day, morning)_
_Vehicle profile: `ds-inspection/GARAGE.md` (checked in 2026-12-09; updated with the new CI)_

## The short version

Keel went from **64 to 69** in an afternoon, from two work-order items:

- **The checks now run on their own.** The Checks workflow runs the type check, lint, the four Figma parity checks and all 131 story tests on every pull request, and `master` won't accept a change until they pass. It has already guarded two real PRs.
- **Form controls are easier to see.** `border/default` went from 1.82:1 to 3.46:1, so checkboxes, radio buttons, text fields and the toggle now pass WCAG 1.4.11. Separator moved to the new `border/subtle`, so dividers stay light.

Every station that moved went up; nothing went down. The next biggest moves are coverage (the four Figma-only components) and filing the known gaps as issues.

**Overall: 69/100** (was 64): a conversation starter, not a grade.

## Inspection sheet

|  # | Station                         | Quality      | Light |      Score | Was  |
|---:|:--------------------------------|:-------------|:-----:|-----------:|-----:|
|  1 | Coverage & gaps                 | Complete     |  🟡   |       6/10 |    6 |
|  2 | Best practices                  | Sound        |  🟢   |       8/10 |    8 |
|  3 | Accessibility                   | Sound        |  🟡   |       7/10 |    6 |
|  4 | Shared language                 | Sound        |  🟢   |       9/10 |    8 |
|  5 | Testing & validation            | Sound        |  🟡   |       6/10 |    4 |
|  6 | Orchestration                   | Synchronized |  🟢   |       8/10 |    8 |
|  7 | Governance & version control    | Extensible   |  🟡   |       6/10 |    5 |
|  8 | Feedback & adoption             | Extensible   |  🟡   |       4/10 |    4 |
|  9 | Machine-readable docs & context | AI-Ready     |  🟢   |      8/10† |    8 |
| 10 | Agent access                    | AI-Ready     |  🟡   |       7/10 |    7 |
|    | **Overall**                     |              |       | **69/100** | 64   |

**Lights:** 🟢 4 green · 🟡 6 yellow · 🔴 0 red · 0 not inspected

† Still provisional: no cold generation test has been run.

**Key:** 🔴 Red (0–3) · 🟡 Yellow (4–7) · 🟢 Green (8–10) · **N/I**: not inspected. Scored for a solo maintainer with no consumers yet.

## Evidence basis

- **Access used this pass:** all four assets live.
  - **Figma:** the Console bridge, re-sweeping every component, variable binding, instance and annotation, plus a live variable fingerprint.
  - **Repo:** re-ran every check script and the contrast computation.
  - **Storybook MCP:** re-probed.
  - **GitHub:** the protection API, Actions runs and issues.
- **Fairness note:** I knew this morning's scores before gathering evidence, so this isn't a blind re-run. Every score change below cites evidence gathered this afternoon.
- **Findings tagged `[verified]`:** all, except the 3 profile facts carried over from GARAGE.md (`[reported]`).

## What changed since last inspection

### Score movement
| Station | Was | Now | Why |
|:--|--:|--:|:--|
| 3 Accessibility | 6 | **7** | The WCAG 1.4.11 failure is fixed, and axe now runs in CI on every PR (still warn-only). |
| 4 Shared language | 8 | **9** | The naming checks (`components:check`, `tokens:check`, `manifest:check`) now block merges, which turns the "validator catches drift before merge" part of green on. |
| 5 Testing & validation | 4 | **6** | Every check runs on every PR and is required to merge. Still missing: visual regression, axe that fails the build, and tests for TextField, TextArea and Label. |
| 7 Governance | 5 | **6** | `master` is protected (required check, PRs only, admins included, no force pushes). The issue tracker was used for the first time (#51, closed by #52). |

### Lights turned off
- **No CI checks** (Station 5): fixed by #52, with 2 green runs on `master` (`f2032a8`, `cc14e23`).
- **No branch protection** (Station 7): fixed.
- **`border/default` at 1.82:1** (Station 3): now 3.46:1 in both themes, by #53.

### New lights
- None. `border/subtle` (`slate/200`) is 1.36:1. That's fine for a decorative separator, but it must never become a control edge. Only Separator uses it today (`Separator.css`).

### Work-order status (`work-orders/2026-12-09-work-order.md`)
- **Done:** 1 (CI and protection), 2 (3:1 control borders).
- **Still open:**
  - 3 (four Figma-only components)
  - 4 (staples to design next)
  - 5 (file known gaps as issues)
  - 6 (axe fails the build, field tests)
  - 7 (visual regression)
  - 8 (weekly Figma sync)
  - 9 (agent access without a local server)
  - 10 (Code Connect)
  - 11 (cold generation test)
  - 12 (tidy-ups)

## Station records

### Station 1 — Coverage & gaps: YELLOW (6/10), unchanged
- **Inventory:** 22 published components in Figma (26 including private parts), 18 in code, and 18 of 18 documented in Storybook. 221 variables (was 220: `border/subtle` added).
- **Findings:**
  - [verified] Still no code for Chip, ColorSelector, Footer and Navigation. ColorSelector, Footer and Navigation still have no Figma description.
  - [verified] The Breadcrumb and Header pages are still empty.
  - [verified] The missing staples are unchanged: Select, Dialog, Menu or Popover, Card, Table, Accordion, Pagination, Breadcrumb, inline Alert, loading state, Avatar group and Date picker.
- **First move:** work-order item 3.

### Station 2 — Best practices: GREEN (8/10), unchanged
- **Findings:**
  - [verified] The re-sweep of 26 non-icon components finds the same three gaps not bound to variables: Footer › Layout (142px), Separator (10px) and Tabs (8px). Every fill, stroke, padding, radius and text layer is still bound. All 325 instances still link to a main component.
  - [verified] Variables are still undescribed: 0 of 221 have a description, and 98 still use `ALL_SCOPES`. The new `border/subtle` is properly scoped (fill and stroke only).
  - [verified] There are still 0 hex values in component CSS.
- **First move:** work-order item 12.

### Station 3 — Accessibility: YELLOW (7/10), was 6
- **Findings:**
  - [verified] **Fixed:** `border/default` is 3.46:1 on `surface/page` in both themes. It is the edge of Button secondary, Checkbox, RadioButton, TextArea, TextField, Toast and Toggle.
  - [verified] **Improved:** axe runs on all 131 stories in CI on every PR, but it is still warn-only (`a11y.test: 'todo'`, `.storybook/preview.tsx:31`), so a new violation wouldn't block a merge.
  - [verified] **Unchanged:**
    - TextField, TextArea and Label have 0 play tests.
    - The Figma file has 2 annotations.
    - Toggle is 20px tall.
    - `text/on-feedback` on `surface/success` is 3.98:1 (icon-only use, passes 3:1).
- **First move:** work-order item 6. Fix the Foundations / Interactive contrast, then set `a11y.test: 'error'`.

### Station 4 — Shared language: GREEN (9/10), was 8
- **Findings:**
  - [verified] **The guardrails are enforced:** `components:check`, `tokens:check` and `manifest:check` run in the required `checks` job, so naming drift between Figma snapshots and code can't merge.
  - [verified] `border/subtle` follows the naming rule (`keel-color/border/subtle` → `--keel-color-border-subtle`).
  - [verified] **Unchanged:** `error` is a boolean on checkboxes and radios but a string on text fields, and the Figma page "Tab" holds the component "Tabs".
- **First move:** settle the two meanings of `error` (work-order item 12).

### Station 5 — Testing & validation: YELLOW (6/10), was 4
- **Findings:**
  - [verified] **CI exists and is required:** `.github/workflows/checks.yml` runs on pull requests and pushes to `master`: `tsc -b`, lint, `tokens:check`, `icons:check`, `manifest:check`, `components:check` and `test-storybook` (131 of 131 on PR #52). It's a required status check, so a failure blocks the merge.
  - [verified] **Still missing:** visual regression (Chromatic is installed but not in any workflow), axe that blocks a merge, and play tests for TextField, TextArea and Label. There's still no rubric-based eval of generated UI.
- **First move:** work-order items 6 and 7.

### Station 6 — Orchestration: GREEN (8/10), unchanged
- **Token diff:** live Figma 221 variables, fingerprint `c40effa9`; repo snapshot 221, `c40effa9`. They are identical. Names, values and alias structure all match, with no tokens on only one side.
- **Findings:**
  - [verified] The parity checks between the code and the snapshots now run on every PR.
  - [verified] **The remaining gap is unchanged:** going from Figma to the snapshot still needs someone to run `/sync-tokens` or `/sync-components`. Nothing notices a Figma edit by itself; today's two syncs were started by hand.
- **First move:** work-order item 8 (a weekly scheduled sync). It is what would move this to 9.

### Station 7 — Governance & version control: YELLOW (6/10), was 5
- **Findings:**
  - [verified] **`master` is protected:** the `checks` job is required, changes come only through PRs (0 approvals), the rules apply to admins too, and force pushes and branch deletion are blocked.
  - [verified] **The issue tracker was used for the first time:** #51 was created from the work order and closed by #52. Known gaps still aren't filed.
  - [verified] **Unchanged:** no CHANGELOG, no version tags (0), no CONTRIBUTING guide, and no PR template. Every change since the first commit came in through a PR: 52 of 52.
- **First move:** work-order item 5.

### Station 8 — Feedback & adoption: YELLOW (4/10), unchanged
- **Findings:**
  - [reported] No consumers yet.
  - [verified] Prototype findings are still not tracked as issues.
  - [verified] This re-inspection is the first sign of a cadence; the next date isn't booked yet.
- **First move:** work-order item 5, then book the next inspection.

### Station 9 — Machine-readable docs & context: GREEN (8/10, provisional), unchanged
- **Findings:**
  - [verified] **Improved freshness:** `manifest:check` now blocks any merge where the manifest no longer matches the source. The manifest already carries the Separator change ("a border/subtle line").
  - [verified] **Unchanged:** no `llms.txt` (0 found), and no cold generation test.
- **First move:** work-order item 11.

### Station 10 — Agent access: YELLOW (7/10), unchanged
- **Findings:**
  - [verified] The Storybook MCP still answers with 8 tools. `docs-show components-separator` returns the updated docs ("border/subtle line"), so the agent-facing docs followed the change.
  - [verified] **Unchanged:** the MCP is local only, with no Code Connect (0 `*.figma.tsx` files) and no published `llms.txt`.
- **First move:** work-order items 9 and 10.

## Related course lessons

The morning report's lessons still apply. For what's left, the most relevant is [Station 5: Testing & Validation](https://learn.bradfrost.com/lessons/76552059) (*AI and Design Systems*, paid course; enrollment required), on visual regression and evals once CI exists.

## Next service

- **Work order:** `ds-inspection/work-orders/2026-12-09-work-order.md` (items 1 and 2 marked done).
- **Recommended cadence:** deep inspection quarterly. CI now covers Stations 4, 5 and 6 every day.
- **Re-inspect by:** 2027-03-09, or after work-order items 3–7 land.
