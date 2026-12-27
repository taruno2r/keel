---
name: figma-to-code
description: Build a Keel component in code (React, CSS, Storybook) from its Figma component, with full parity. Reads the Figma component set (properties, variants, variable bindings, layout, text styles), reports parity gaps before coding, builds the component the Keel way, writes its usage description in Figma, updates the manifest, Figma snapshot and mapping, runs the checks and verifies it in Storybook. Use when the user says "build the X component", "convert this Figma component to code", "add X to Storybook" with a Figma link, or runs /figma-to-code.
---

# Figma component → Keel code

Figma is the source of truth. The goal is a coded component that matches the Figma component set exactly,
documents every place where code has to differ (browser behaviour, accessibility, things Figma can't show),
and leaves the manifest, the Figma snapshot and the mapping in sync.

Not for: updating a component that's already built after a Figma change (use `/sync-components` first,
then follow steps 4 to 10 here for the code changes), or building screens in Figma.

Keep the user informed: report gaps and decisions, and never commit, push or open a PR unless asked.

## 1. Set up

1. Make sure `master` is up to date, then branch: `git checkout master && git pull && git checkout -b <name>-component`.
   The default branch is **`master`**, not `main`.
2. Every Bash call that runs `npm`, `npx` or `node` needs `export PATH=/opt/homebrew/bin:$PATH` first.
3. Storybook should be running (`npm run storybook`, port 6006); start it if it isn't.
4. Read `AGENTS.md`, `src/components/manifest.json` (what exists and can be reused, like `Label` and `Icon`)
   and `src/components/figma/mapping.json` (how earlier components mapped Figma to code).

## 2. Read the Figma component

1. From the link, take the file key (Keel is `8IEdts3bNiwKEwISZ9Md9D`) and the node ID (`10454-528` → `10454:528`).
2. Load the `figma:figma-use` and `figma:figma-design-to-code` skills, then `create_session` with the file key and
   a short task description. Pass its `sessionId` to every Figma call.
3. `get_design_context` on the node, with the screenshot. The screenshot is the visual target. The generated code
   is Tailwind with fixed sizes: use it only as a reference, never paste it.
4. Run [read-component.js](read-component.js) through `use_figma` (read-only). Replace `/*NODE_IDS*/ null` with
   the node IDs, adding the most similar existing component to compare with (TextArea → TextField), and
   `/*VARIANTS*/ null` with `null` for all variants, or a list when the result is too large. It returns the
   properties, drawn variants, description, and per variant a layer tree with layout, sizing, min/max sizes,
   opacity, variable bindings (`Collection:variable`, `REMOTE` when from another library), paints, text styles and
   truncation, plus an `issues` list.
5. Compare with the similar component side by side: same structure, same tokens for the same job.

## 3. Check parity, and report before coding

Go through this list using the read-out. Report every finding to the user **before writing code**, as a Figma
fix or a question, and wait for the answer. After each Figma fix, **read the component again** (step 2.4);
never assume what changed.

- **Bindings.** Every colour, padding, gap, radius, stroke width and opacity should be bound to a variable.
  - Unbound values (in `issues`).
  - Primitives where a semantic token exists (`keel-scale/8` where TextField uses `keel-spacing/2x`). Font family
    and weight are bound to Primitives on purpose.
  - Variables from another library (`REMOTE`), not Keel's own.
  - Variables used for the wrong job (`keel-interactive/focus-ring/radius/max` on an avatar). The script can't
    catch this: read each variable's name against what it's used for.
  - Tokens the component doesn't need (an `Avatar/background` token).
- **Properties.** Names and values make sense in code (`image` = `yes`/`no` should be `true`/`false`). Capitalised
  Figma-only properties (`State`, `Populated`) are on purpose: don't ask to rename them.
- **Property parity (always flag).** Figma and code properties must match one to one. Before coding, list every
  Figma property next to the code prop it will become, and flag each one that won't match by name: a rename
  (`selected` → `checked`), a Figma-only property, or a code prop with no Figma property. A code prop that changes
  how the component looks (a state, a variant, visible text) must have a Figma property, on the component or on
  an exposed nested instance; `codeOnly` is only for things Figma can't show (accessible names, HTML attributes,
  React's `defaultX` forms). Propose a Figma fix for each mismatch, and add a `mapping.json` entry only for the
  ones the user keeps on purpose.
- **Nested components.** A nested instance with "expose nested instance" on shows **all** its properties in the
  parent's panel, so designers can change things code fixes (Button's nested Icon exposed `size`, letting a small
  button get a large icon). To let designers swap an icon, put the icon itself (`Icon/<name>`) at a fixed size and
  add an `INSTANCE_SWAP` property on the parent, as IconButton does (`iconName`). Check `isExposedInstance` on
  nested instances.
- **Variants.** Which combinations are drawn (disabled only with `State` = `default`)? Decide what code does for
  the rest.
- **Text.** Every text layer uses a Keel text style.
- **Annotations.** Every Dev Mode annotation (listed in `issues`) is a design requirement for code, like
  "Gap can be any spacing variable". Say how code will handle each one, and check it against property parity:
  an annotation that lets designers change something the component has no property for still needs a decision.
- **Behaviour Figma can't show.** Resizing, overflow and truncation (an editable text area can't end in "…"),
  loading and failure (a photo that doesn't load), focus, accessible names.
- **Sizes that hide behaviour.** A fixed component height that makes a part shrink in some variants (TextArea's
  box shrank in error variants).
- **Description.** Missing, or not usage guidance (see step 6).
- **Not designed yet.** Placeholder, size options, character count. Leave them out and say so; never invent them.

Never copy a strange binding into code because Figma has it. Ask first.

## 4. Build the code

Files: `src/components/Name/` with `Name.tsx`, `Name.css`, `Name.stories.tsx` and `index.ts`
(`export { Name } from './Name'` and `export type { NameProps } from './Name'`). Add both exports to
`src/index.ts` in alphabetical order.

### CSS

- Start with a header comment: `Name: Figma Keel, component set "Name" (Name page, node 1234:5).`
- Classes: `keel-name`, parts `keel-name__part`, states `keel-name--state`.
- Only `--keel-*` tokens, semantic over primitive. Fixed component sizes are plain px (Button heights, Avatar's 32px).
- Type comes from **Keel text styles**: set family, weight, size and line height from the style's tokens, with a
  comment naming the style (`/* Text style "Typography/Body/Small" */`). Don't pick type tokens one at a time.
- A fixed Figma width becomes `width: 100%`: the component fills its container.
- Hover, active and focus are browser states (`:hover`, `:active`, `:focus-visible`), never props. The focus ring
  is `outline: var(--keel-interactive-focus-ring-width) solid var(--keel-color-border-focus)` with
  `outline-offset: var(--keel-interactive-focus-ring-offset)`.
- **Press scale (always, code-only):** everything pressable scales down on `:active`, as Button does:
  `transform: scale(var(--keel-interactive-active-scale-N))`, with `transform var(--keel-motion-duration-1)` in
  the transition, not when disabled, and `transform: none` under `prefers-reduced-motion: reduce`. Scale the
  control that's pressed (Checkbox's box, not its label). Pick N by size: `scale-3` (0.97) for buttons, `scale-1`
  (0.93) for 20px controls like Checkbox and RadioButton, where 0.97 wouldn't show. Figma can't bind a variable to
  scale, so it's never in the read-out: don't wait for it there. Text scales too (Link): a transform needs an
  inline-block box, so a long link then moves to the next line whole instead of breaking mid-link. The text around
  it doesn't move.
- When an error state keeps its look on hover and press in Figma, exclude it with `:not(.keel-name--error)`.
- Disabled opacity (`--keel-interactive-disabled`) goes on the layer Figma puts it on, not always the whole component.
- Comment every place that differs from Figma or isn't in Figma, with the reason.

### TSX

- Reuse existing components (`Label`, `Icon`) instead of drawing them again.
- Map Figma properties to props the way earlier components did (check `mapping.json`):
  - A boolean plus its text becomes one optional string: `description` + `descriptionText` → `description?: string`;
    `error` + `errorText` → `error?: string`.
  - Keep a boolean's Figma name and meaning: Figma `showLabel` (a layer's visibility, so true = shown) →
    `showLabel`, defaulting to `true`. Don't invert it in code (`hideLabel`): the names would no longer match.
  - `inputText` and `Populated` → `value` / `defaultValue`. A content variant like Avatar's `image` → "`src` is set".
  - `State` → browser states.
- Extend the right HTML attributes, and `Omit` what isn't designed (`placeholder`, `rows`, `cols`), explaining
  why in the interface's JSDoc.
- Add code-only props for accessibility and the browser when needed: a required `label`, `alt`, `srcSet`, `imgProps`.
- Accessibility:
  - `aria-describedby` lists the error first, then the description (the order on screen);
  - `aria-invalid` when there's an error;
  - a hidden label becomes `aria-label`;
  - decorative images get `alt=""` and `aria-hidden`;
  - use `useId` for ids.
- Handle failures (a photo that doesn't load falls back to the initials).
- Pass on extra props on purpose: `...rest` to the outer element, or to the control for form fields, and document
  any exceptions (`imgProps` goes to the `<img>`).
- **JSDoc on each prop:** what it does, and the Figma property it comes from.
- **JSDoc on the component:** one paragraph of usage guidance only (see step 6). It becomes the manifest
  description.

### Privacy

Storybook is public on GitHub Pages: no real people's photos or names. Use placeholder assets (an abstract SVG)
and made-up names ("Taylor Owens").

## 5. Stories

- `title: 'Components/<Group>/Name'`, where the group is what it's for: Actions, Forms, Navigation, Feedback,
  Overlays, Content or Building blocks (add a new group to `storySort` in `.storybook/preview.tsx` and to
  `GROUP_ORDER` in `scripts/build-agent-files.mjs`), `tags: ['autodocs']`, `parameters.layout: 'padded'`, `fn()` for event handlers,
  `argTypes` controls for every prop.
- `parameters.docs.description.component` is the **same usage paragraph** as the component JSDoc.
- One story per Figma variant or property (Default, Populated, With description, Required, Error, Error empty,
  Disabled, Hidden label…), an "All variants" story where it helps, and stories for code-only behaviour
  (Image fails to load). The JSDoc above each story names the Figma variant it shows.
- **Tests go in hidden twins, never on the story people open.** Storybook runs a story's `play` as soon as it's
  opened, so a story with one acts on its own. Give the story `tags: ['!test']` and no `play`, and put the test
  in `export const <Name>Test: Story = { ...<Name>, tags: ['!dev', '!autodocs', '!manifest'], play }` right
  after it: hidden from the sidebar, docs and manifest, but run by `npm run test-storybook`. A story without a
  test keeps its default tags (it's still rendered as a smoke test).
- Components that fill their container get a decorator at Figma's width
  (`(Story) => <div style={{ maxWidth: 328 }}><Story /></div>`).

## 6. Descriptions

The same usage paragraph goes in three places: the Figma component set, `docs.description.component`, and the
component JSDoc.

- **Usage guidance only, one paragraph:** when to use it, when to use something else instead, and advice on
  labels and accessible names. Pattern: "Use a … to …, like …. For …, use a … instead. …"
- **Leave out** sizes and heights, Figma-to-code mapping, "hover and focus are browser states", notes about story
  widths, and implementation details. Those belong in CSS comments, prop JSDoc and `mapping.json`.
- In Figma use Figma property names and no code-only details. In code, name the props (`` `description` ``).
- Write it on the **component set** (or a standalone component) with `use_figma`, never on a variant or instance.
  Use curly apostrophes and quotes (`String.fromCharCode(8217)`, `8220`, `8221`), then return the description's
  length and check it has no `&#`.

## 7. Manifest, snapshot and mapping

1. `npm run manifest` (regenerates `src/components/manifest.json`). If a prop's type is an HTML attribute that
   docgen can't resolve (like `type`), add it to `htmlTypes` in `scripts/build-manifest.mjs`.
2. Update the Figma snapshot with the `/sync-components` steps 2 to 4: `npm run -s components:export`, run the
   output verbatim in `use_figma`, write `snapshot` to `src/components/figma/components.json`, and check that
   `node scripts/components-fingerprint.mjs` equals Figma's fingerprint.
3. `src/components/figma/mapping.json`: add an entry for the component. Every Figma property that doesn't map to a
   code prop of the same name gets `{ "code": "<prop>" | null, "note": "why" }`, and every code-only prop gets a
   `codeOnly` note. Copy the shape from the most similar component.

The fingerprint covers names, descriptions, properties and variants. It does **not** cover bindings, layout or
sizes, so `components:check` won't notice those changes: re-read them with step 2.4.

## 8. Checks

```bash
export PATH=/opt/homebrew/bin:$PATH
npx tsc -b && npm run lint && npm run manifest:check && npm run components:check && npm run build
```

Add `npm run tokens:check` if tokens changed.

## 9. Verify in Storybook

1. Open `http://localhost:6006/iframe.html?id=components-<group>-<name>--<story>&viewMode=story` in the browser pane. If
   a new story file isn't found, restart Storybook (its index can go stale).
2. Measure with `javascript_tool` and compare with the Figma read-out: size, padding, gap, border, colours, radius,
   icon position, text size and line height, classes, and the ARIA attributes.
3. Interact: hover, press Tab for the focus ring, type, drag to resize, load a broken image URL. Check attributes
   end up on the right element (`srcset` on the `<img>`, not the wrapper).
4. Take a screenshot or zoom to compare with the Figma screenshot.
5. If the browser pane or the shell can't reach an outside site (Unsplash), ask the user instead of working around it.

## 10. Report, then ship when asked

Report:
- what was built (props, stories, files);
- how each Figma property maps to code, as a table, with every property that doesn't match one to one flagged
  (the "Allowed differences" that `npm run components:check` prints for the component);
- the gaps: things to fix in Figma, decisions needed, and things left out on purpose;
- what was checked.

Wait for the user. When they ask to ship:
1. `git add` only the component's files, then commit with a message that ends with the `Co-Authored-By` trailer.
2. `git push -u origin <branch>`.
3. `gh pr create --base master` with a body covering the summary, anything left for later and the checks, ending
   with the Claude Code line.
4. After the user says it's merged: `git checkout master && git pull && git branch -d <branch>`.

## Lessons (add to this as we learn)

- **Focus-ring radius on Avatar (2026-12):** Figma bound Avatar's radius to `focus-ring/radius/max` by mistake, and
  code copied it. Check that a variable's purpose fits the layer before matching it.
- **Variables from another library (Avatar):** the radius came from another library's "Spacing and Radius". Flag
  `REMOTE` bindings.
- **Primitives in padding (TextArea):** padding used `keel-scale/*` while TextField used `keel-spacing/*`. Compare
  with the sibling component.
- **Text styles (Sign up prototype):** picking type tokens one by one produced combinations that aren't Keel text
  styles. Always start from a text style.
- **Apostrophes in Figma:** a straight `'` sent through `use_figma` was saved as `&#39;`. Use curly quotes.
- **Descriptions:** keep them to usage guidance. Implementation notes made them long and unhelpful.
- **Fixed heights in Figma:** TextArea's fixed 148px made the box shrink in error variants; code kept the box at
  128px and Figma was fixed to match.
- **Resizing:** TextArea resizes both ways (`resize: both` on the box, `overflow: hidden`, min 80×80px, no
  maximum), and a click on the resize corner mustn't move focus into the text.
- **Exposed nested instances (Button, 2026-12):** Button's `IconLeft`/`IconRight` are exposed Icon instances, so
  Figma lets designers set the icon's size independently of the button and break it. Code ties the icon size to the
  button size. IconButton's structure (the icon itself plus an `INSTANCE_SWAP` on the parent) avoids it.
- **Press scale missed (Checkbox, 2026-12):** Checkbox shipped without the press scale Button and IconButton have,
  because it isn't in Figma. It's now a CSS rule above; check it in step 9 by pressing and holding.
- **Private items in a slot (Tabs, 2026-12):** a dotted component placed in a parent's slot (`.Tab` in `Tabs`) is
  only an item of that parent. Don't build it as its own coded component or Storybook page: the parent takes the
  items as data (`items={[{ value, label }]}`), and only the parent is exported. A public component in a slot
  (Checkbox in CheckboxGroup) stays its own component, passed as children.
- **States Figma doesn't draw (Pagination, 2026-12):** the current page is drawn only with `State` = `default`, but
  code made it a focusable button with a focus ring "so focus shows". A part drawn only in its default state isn't
  interactive: render it as text (`<span aria-current="page">`), as Breadcrumbs does. Never add a state Figma
  doesn't draw; if accessibility seems to need one, ask before coding.
- **Link press scale (2026-12):** Link was built without a press scale because "it would make the line jump". A
  transform doesn't move the text around it; the real cost is that an inline link can't be transformed, so it must
  be inline-block and stops breaking mid-link. The user chose the scale, because links also stand alone.
- **Storybook index:** a new story file sometimes isn't picked up until Storybook restarts.
- **Default branch:** it's `master`. `gh pr create --base main` fails.
- **Annotations (CheckboxGroup, 2026-12):** a Dev Mode annotation on CheckboxGroup ("Gap can be customized to any
  available spacing variable") was missed because the read script didn't read annotations. It does now.
- **Exposed nested properties (Checkbox, 2026-12):** Checkbox's `selected`, `indeterminate`, `error` and `disabled`
  live on its exposed `.CheckboxInput`, so the export first missed them and the mapping marked them code-only.
  The export now includes an exposed nested instance's properties (marked `nested`), so they're checked like
  the component's own.
- **Variable opacity (Modal, 2026-12):** `overlay/background` is an alias with its own opacity (20% of slate/800).
  Figma stores that as `{ color: <alias>, opacity }`, which the token export used to drop, so the overlay would
  have been solid. The export now keeps it and CSS uses `color-mix(…)`. Check a new colour variable's value shape.
- **Modals in docs (Modal, 2026-12):** an open modal covers the whole docs page, so its stories render in their
  own frames (`docs.story.inline: false`).
- **Floating parts (Select, 2026-12):** Select's options were first placed `position: absolute` under the input, so
  any parent with `overflow: hidden` or scrolling cut them off. They're now a `popover="manual"` in the browser's
  top layer, placed from code (below, or above when there's no room), and stay inside the component in the DOM.
  A portal to `document.body` would be hidden behind, and made inert by, an open modal dialog. Use a popover for
  anything that floats.
- **Strokes that don't take room (Select, 2026-12):** `.OptionPopup`'s stroke sits inside the frame without moving
  its content, but a CSS border adds to the size and pushes the content in by 1px. Draw such a stroke as an inset
  `box-shadow`, as Card does, listed before any drop shadow. Check the read-out's frame size against padding plus
  content.
- **Custom form controls (Select, 2026-12):** a control that isn't a native input must still take part in forms.
  Mirror its value in a hidden native element (`opacity: 0`, not `display: none`, so the browser checks it) that
  carries `name` and `required`, and send focus to the real control when the browser finds it invalid.
- **Stories acting on their own (2026-12):** every story with a `play` ran it when opened, so opening Select's
  Default clicked it and chose Japan. Tests moved into hidden `<Name>Test` twins (see step 5).
