---
system: Keel
version: "0.0.0"
naming: react
tag_style: "<Button>"
frame_width: 52
source: src/components/manifest.json (Storybook MCP at http://localhost:6006/mcp when running)
source_kind: manifest
verified_on: 2026-12-09
---

## Bindings

Every name below was read from `src/components/manifest.json` (18 components) and the
exports in `src/index.ts`. Import everything from the package entry: `import { Button } from 'keel'`.

| Archetype | Component | Evidence |
|---|---|---|
| page-shell | unmapped | |
| site-header | unmapped | |
| hero | unmapped | |
| section | unmapped | |
| grid | unmapped | |
| grid.item | unmapped | |
| card | unmapped | |
| button.primary | `<Button variant="primary">` | [verified] |
| button.secondary | `<Button variant="secondary">` | [verified] |
| button.tertiary | `<Button variant="ghost">` | [verified] |
| button.danger | `<Button variant="danger">` | [verified] |
| button.icon | `<IconButton variant="primary\|ghost\|danger">` | [verified] |
| field.text | `<TextField>` | [verified] |
| field.textarea | `<TextArea>` | [verified] |
| field.checkbox | `<Checkbox>` in `<CheckboxGroup>` | [verified] |
| field.radio | `<RadioButton>` in `<RadioButtonGroup>` | [verified] |
| field.toggle | `<Toggle>` + `<Label htmlFor>` | [verified] |
| field.select | unmapped | |
| form | unmapped (compose: fields + `<Button type="submit">`) | |
| table | unmapped | |
| list | unmapped | |
| media | `<Avatar>` only (people); no image component | [verified] |
| overlay | unmapped | |
| footer | unmapped | |

Other components worth labeling when a render needs them, all [verified]:
`<Badge variant="default|accent|success|warning|danger">`, `<Tabs items value onChange>`,
`<Toast variant="default|success|warning|danger">`, `<Tooltip content placement align>`,
`<Link href>`, `<Icon name size>`, `<Label>`, `<Separator>`.

## Anatomy notes

- Keel is a component library with no layout components: pages are composed with plain HTML
  elements styled by `--keel-*` tokens (spacing, radius, surface colours, text styles). The
  Prototypes in Storybook (`Prototypes/Sign up`, `Prototypes/Task detail`) show the pattern.
- Button sizes: `small` (32px, default), `medium` (40px), `large` (48px). Button takes
  `iconLeft` / `iconRight` icon names. There is no button group; buttons sit in a flex row.
- Fields carry their own label, `description` and `error`; there's no separate help or
  error component.
- Tabs render the tab list only; the page supplies the `role="tabpanel"` panels.
- Toast is a single message; the page owns the stack and its position.

## Anti-patterns

- Don't restyle components or invent ones Keel doesn't have; a missing component is a
  finding to report (AGENTS.md).
- Don't use a Badge as a button: badges are read-only.
- Don't use Tabs for steps in order or to go to another page.
- Toggle is for settings that apply straight away; use Checkbox inside a submitted form.
- Avatar and the default Badge are filled with `surface/card`, so they vanish on a
  `surface/card` background; put them on `surface/page`.

## Unmapped

Page shell, header, footer, hero, section, grid, card, list, table, select, modal and drawer
have no Keel component. Draw them with the generic border and mark them
`<unmapped: …>`, composed from HTML plus Keel tokens. Known missing components (from
the Task detail prototype): Select or Menu, Dialog, Avatar group, Date picker.
