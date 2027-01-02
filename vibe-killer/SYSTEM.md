---
system: Keel
version: "0.0.0"
naming: react
tag_style: "<Button>"
token_prefix: "--keel-"
catalog_source: src/components/manifest.json (and Storybook MCP at http://localhost:6006/mcp)
catalog_rung: manifest
runtime_tested: true
verified_on: 2026-12-09
---

# Keel — vibe-killer profile

Keel is a React design system with Figma as the source of truth and Storybook documenting
every component. It is private (`"private": true`, version 0.0.0) and not published to npm,
and no app consumes it yet. Converted pages therefore live **inside this repo**, built with
Vite, not as standalone CDN pages. The project rules in `AGENTS.md` outrank this profile.

Bindings carried over from `ds-ascii/PROFILE.md`, with their evidence tags.

---

## 1. Catalog access

**Rung that answered:** manifest: `src/components/manifest.json` (regenerate with
`npm run manifest`). With Storybook running, the same data comes from its MCP server at
`http://localhost:6006/mcp` (`.mcp.json`).

**Proof:** read `Button` from the manifest: `variant: 'primary' | 'secondary' | 'ghost' |
'danger'` (default `'primary'`), `size: 'small' | 'medium' | 'large'` (default `'small'`).

Everything below is `[verified]` unless tagged otherwise.

---

## 2. Runtime (how a page loads this system)

**Packages:** none on npm. Import from the repo's entry point, `src/index.ts`
(`import { Button } from 'keel'` for consumers).

**Load order:**

```html
<!-- 1. Inter and Playfair Display, the font family tokens' values (from .storybook/preview-head.html) -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Playfair+Display:wght@400..900&display=swap" rel="stylesheet" />
```

```ts
// 2. Tokens and the base body text style, once at the app root
import './tokens/index.css'
// 3. Components (each imports its own CSS)
import { Button, TextField } from './index'
```

**Theme activation:** `<html data-theme="indigo">`. **Available themes:** `default`, `indigo`.
**Default:** `default` (no attribute needed).

**Base layer:** `src/tokens/index.css` sets `body` to Body/Medium text, `text/primary` colour
and a `surface/page` background.

**Light-DOM stylesheets:** none; these are React components with plain CSS.

**Version pinning:** n/a, the source in this repo.

**Tested:** yes. Every component renders in Storybook 10.6.8 (`npm run test-storybook`:
131 tests passed on 2026-12-09), and `vite build` succeeds.

---

## 3. Vocabulary

| Need | Component | Props | Slots / children | Required wrapper | Evidence |
|---|---|---|---|---|---|
| Page shell | unmapped (HTML + tokens) | | | | |
| Header | unmapped | | | | |
| Main | unmapped (`<main>`) | | | | |
| Footer | unmapped | | | | |
| Section / band | unmapped (`<section>`) | | | | |
| Layout container | unmapped (no width tokens; plain `max-width`) | | | | |
| Grid | unmapped (CSS grid + `--keel-spacing-*`) | | | | |
| Grid item | unmapped | | | | |
| Heading | unmapped (HTML heading in a Keel text style, e.g. Heading/H5) | | | | |
| Prose passage | unmapped (`<p>` in Body/Medium) | | | | |
| Text link | `Link` | `href` | children | | [verified] |
| Image / media | `Avatar` only (people) | `src`, `fallback`, `alt` | | | [verified] |
| Icon | `Icon` | `name` (IconName), `size`: xsmall/small/medium/large/custom, `color`, `label` | | | [verified] |
| Button | `Button` | `variant`: primary/secondary/ghost/danger; `size`: small/medium/large; `iconLeft`, `iconRight`, `type` | children | | [verified] |
| Icon button | `IconButton` | `iconName`, `label` (required), `variant`: primary/ghost/danger, `size` | | | [verified] |
| Button group | unmapped (flex row) | | | | |
| Card | unmapped (`surface/card` + radius tokens) | | | | |
| Card zones | unmapped | | | | |
| Badge / tag | `Badge` | `label`, `variant`: default/accent/success/warning/danger | | | [verified] |
| Hero / page header | unmapped | | | | |
| Form field(s) | `TextField`, `TextArea`, `Checkbox`, `RadioButton`, `Toggle`, `Label` | `label`, `description`, `error`, `required`, `disabled` | | `RadioButton` needs `RadioButtonGroup`; related `Checkbox`es go in `CheckboxGroup` | [verified] |
| Alert / notice | `Toast` (transient confirmation only) | `title`, `description`, `variant`, `onClose` | | page owns the stack | [verified] |
| Navigation | `Tabs` (in-page panels only) | `items`, `value`, `onChange`, `aria-label` | | page supplies `role="tabpanel"` | [verified] |
| Tooltip | `Tooltip` | `content`, `placement`, `align` | trigger as child | | [verified] |
| Divider | `Separator` | | | | [verified] |
| Table | unmapped | | | | |
| Modal / dialog | unmapped | | | | |

### Page templates

None published.

### Recipes and published compositions

`src/prototypes/` (Storybook `Prototypes/`): **Sign up** (form with validation) and
**Task detail** (14 components together: subtasks, comments, activity, toasts).

### Canonical compositions

From `src/prototypes/TaskDetail/TaskDetail.tsx`, verbatim:

```tsx
<Tooltip content="Copy link to this task" placement="bottom">
  <IconButton iconName="copy" label="Copy link" variant="ghost" onClick={copyLink} />
</Tooltip>
```

```tsx
<div className="proto-task__setting">
  <Label htmlFor={`${ids}-email`} label="Email me about changes" />
  <Toggle id={`${ids}-email`} checked={emailUpdates} onChange={(e) => setEmail(e.target.checked)} />
</div>
```

---

## 4. Tokens

**Prefix:** `--keel-`

**Tiers:** primitives (`--keel-color-slate-*`, `-indigo-*`, `-tomato-*`, …) → semantic
(`--keel-color-surface-*`, `-text-*`, `-border-*`, `-icon-*`, `-element-*`), which switch with
`data-theme`.

**Which tier consumers may use:** semantic colours only; primitive colours are for the
token layer. Spacing, radius, type and motion tokens are single-tier and fine to use.

| Family | Pattern | Example |
|---|---|---|
| Background | `--keel-color-surface-*` | `surface-page`, `surface-card`, `surface-accent-subtle` |
| Content | `--keel-color-text-*`, `--keel-color-icon-*` | `text-primary`, `text-secondary` |
| Border | `--keel-color-border-*`, `--keel-border-width-*` | `border-default`, `border-focus` |
| Spacing | `--keel-spacing-*` | `0`, `1x`–`6x`, `8x`, `10x`, `12x`, `16x` (4px steps) |
| Radius | `--keel-border-radius-*` | `none`, `sm`, `md`, `lg`, `xlg`, `max` |
| Shadow | none | |
| Type | `--keel-typography-font-family-*`, `--keel-typography-font-weight-*`, `--keel-typography-font-size-*`, `--keel-typography-line-height-*` | Use a whole Figma text style: all four tokens together |

---

## 5. The rules

**Naming convention:** page-level classes are BEM-ish per page (`.proto-task__card`);
components carry their own classes and aren't targeted.

**Spacing doctrine:** the parent owns the space between children with `gap` and
`--keel-spacing-*`. Separator takes no margin; the layout's gap spaces it.

**Accessibility baseline:** components handle their own roles, focus rings
(`border/focus`) and ARIA; consumers supply labels (`IconButton label`, `Tabs aria-label`,
`Avatar alt`) and tab panels. Storybook runs axe on every story.

**Anti-patterns this system forbids** (AGENTS.md): using anything outside the manifest,
restyling a component, inventing a component Figma doesn't have. If a component can't
do something, say so instead of working around it.

**The don'ts worth remembering:**
- Toast confirms what someone just did; it's not a persistent notice or alert.
- Tabs aren't navigation between pages or steps.
- Toggle applies immediately; inside a submitted form use Checkbox.
- Badges are read-only, never clickable.
- Avatar and the default Badge disappear on `surface/card`; put them on `surface/page`.

---

## 6. Validation

**Command:** `npx tsc -b && npm run lint && npm run test-storybook` (and for component
changes `npm run manifest:check && npm run components:check`).

**What it catches:** type errors in props (wrong variant or icon names), lint, and axe
accessibility checks plus play tests on every story. Nothing checks for raw values in
CSS; grep for hex colours and `px` that aren't Keel tokens.

---

## 7. Known gaps

Select / Menu, Dialog, Avatar group, Date picker, Card, Table, any layout component,
layout width tokens, z-index tokens, shadow tokens.
