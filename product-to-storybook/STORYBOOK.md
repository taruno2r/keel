# Storybook profile — Keel

**Built:** 2026-12-09 · **Verified on:** 2026-12-09 · **By:** product-to-storybook intake
**Sibling profiles read:** `vibe-killer/SYSTEM.md`, `ds-ascii/PROFILE.md`, `AGENTS.md`

---

## 1. The Storybook

| | |
|---|---|
| Config folder | `.storybook/` |
| Framework / renderer | `@storybook/react-vite` |
| Storybook version | `10.6.8` |
| Run | `npm run storybook` (port 6006) |
| Build | `npm run build-storybook` |
| `stories` globs | `../src/**/*.mdx`, `../src/**/*.stories.@(js\|jsx\|mjs\|ts\|tsx)` (`.storybook/main.ts`) |
| Boots clean | yes on 2026-12-09 (151 index entries; 131 tests pass) |

Addons: chromatic, vitest, a11y, docs (with remark-gfm), themes, mcp.

## 2. How a story is written here

- CSF flavor: CSF3, `const meta = {…} satisfies Meta<typeof X>`, `type Story = StoryObj<typeof meta>`
- Render import: JSX via `component:`; `import type { Meta, StoryObj } from '@storybook/react-vite'`
- Title delimiter and casing: `Section/Sentence case`, e.g. `Prototypes/Task detail`
- Parameters page stories set: `layout: 'fullscreen'`, `tags: ['!manifest']`, a
  `docs.description.component` paragraph; scenarios as stories with `args`
- Fixture habit: inline constants in the page's `.tsx`

**Reference story, verbatim** (`src/prototypes/SignUp/SignUp.stories.tsx`):

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite'
import { SignUp } from './SignUp'

const meta = {
  title: 'Prototypes/Sign up',
  // Not a component, so it stays out of the component manifest agents read.
  tags: ['!manifest'],
  component: SignUp,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A sign-up form built from TextField and Button. Press “Create account” with the fields empty or wrong to ' +
          'see errors, fix them to see the errors clear, then submit to see the confirmation.',
      },
    },
  },
} satisfies Meta<typeof SignUp>

export default meta
type Story = StoryObj<typeof meta>

/** An empty form, as people first see it. */
export const Empty: Story = {}

/** “Create account” pressed with a missing name and a mistyped email. */
export const WithErrors: Story = {
  name: 'With errors',
  args: { initialValues: { email: 'sam@example' }, initiallySubmitted: true },
}
```

## 3. Where product screens live

| | |
|---|---|
| Existing product section | none (`Prototypes/` holds ideas to test, not shipped product screens) |
| Proposed section | `Products/` |
| File path it maps to | `src/products/<Product>/<Screen>.stories.tsx` (+ `.tsx`, `.css`) |
| Inside the `stories` glob | yes (`../src/**`) |
| Monorepo boundary | n/a, single package; import from `src/index.ts` |
| Published? | no: the package is private and `src/index.ts` exports components only |

Add `'Products'` to `storySort.order` in `.storybook/preview.tsx` (after `'Prototypes'`), and
tag product stories `!manifest` so agents don't read them as components.

## 4. How the system loads in Storybook

- `preview-head.html`: Inter and Playfair Display from Google Fonts.
- `preview.tsx` imports `src/tokens/index.css` (generated tokens + base body text style).
  Components import their own CSS; no global registration.
- Theme activation: `withThemeByDataAttribute` on `<html data-theme>` with a toolbar switcher;
  themes `default`, `indigo`; default `default`. Product screens should follow it, not pin it.
- Existing decorators and globals: the theme decorator only; `commitNumberControls()` runs at load.
- Typecheck: `npx tsc -b` (via `tsconfig.app.json`) covers `src/`, including stories.
- Existing product CSS: none. Prototypes scope theirs with a page-prefixed class (`.proto-task__*`).

## 5. Component vocabulary

| Role | Local name | Props that matter | Slots / children | Required wrapper | Evidence |
|---|---|---|---|---|---|
| Page shell | unmapped (HTML + tokens) | | | | |
| Header | unmapped | | | | |
| Footer | unmapped | | | | |
| Grid / grid item | unmapped | | | | |
| Card | unmapped | | | | |
| Heading | unmapped (Keel text style on an HTML heading) | | | | |
| Prose | unmapped (`<p>` in Body/Medium) | | | | |
| Button | `Button`, `IconButton` | `variant`, `size`, `iconLeft`/`iconRight`; IconButton `iconName` + `label` | children | | `[verified]` |
| Form field | `TextField`, `TextArea`, `Checkbox`, `RadioButton`, `Toggle`, `Label` | `label`, `description`, `error`, `required`, `disabled` | | `RadioButtonGroup`; `CheckboxGroup` for related checkboxes | `[verified]` |
| Table | unmapped | | | | |
| Navigation | `Tabs` (in-page only), `Link` | `items`, `value`, `onChange`; `href` | | page supplies tab panels | `[verified]` |
| Media | `Avatar` (people only) | `src`, `fallback`, `alt` | | | `[verified]` |

Also `[verified]`: `Badge`, `Icon`, `Separator`, `Toast`, `Tooltip`.
4 of 12 roles `[verified]`. Unmapped: page shell, header, footer, grid, card, heading, prose, table.

## 6. Notes

- `AGENTS.md`: use only manifest components and props, style layouts with `--keel-*` tokens,
  never restyle a component; say what's missing instead.
- Every text block uses a whole Figma text style (family, weight, size, line height).
- Every story runs axe (`a11y.test: 'todo'`) and play tests via `npm run test-storybook`.
