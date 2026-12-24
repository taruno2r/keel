---
name: sync-components
description: Sync the Figma component manifest into this repo and check that the coded components still match Figma. Exports the properties, variant options, defaults and drawn variants of every Figma component that's built in code, verifies the copy is exact, and lists every difference from the code. Use when the user says "sync components", "check components against Figma", "I changed a component in Figma", or runs /sync-components.
---

# Sync components from Figma

Source of truth: the Figma file whose key is in `src/components/figma/components.json` → `source.fileKey`
(Keel, `8IEdts3bNiwKEwISZ9Md9D`). The repo keeps an exact snapshot of the properties of the components that
are built in code (the Figma component manifest). Components only in Figma are left out until they're built,
and `npm run components:check` compares it with the code manifest
(`src/components/manifest.json`) through `src/components/figma/mapping.json`.

## Steps

1. **Branch.** If on `master`, create `figma-components-<YYYY-MM-DD>` first. Never commit or push unless asked.

2. **Export from Figma** (read-only).
   - Load the `figma:figma-use` skill, then `create_session` with the file key.
   - Run `npm run -s components:export`. It prints `scripts/figma/export-components.js` with the coded
     components' names filled in (from `src/components/manifest.json`, so run `npm run manifest` first if a
     component was just added). Pass that output **verbatim** as the `code` of one `use_figma` call.
   - It returns `{ fingerprint, notInCode, missingInFigma, snapshot }`. `notInCode` names the Figma components
     that aren't built yet: mention new ones in the report, but don't save their details anywhere.

3. **Compare.** Run `node scripts/components-fingerprint.mjs`. If `count` and `hash` equal the Figma
   `fingerprint`, Figma hasn't changed since the last sync: skip to step 5 (the code may still have changed).

4. **Write the snapshot.** Write `snapshot` to `src/components/figma/components.json` as JSON with 2-space
   indentation and a trailing newline. Run `node scripts/components-fingerprint.mjs` again: it **must** equal
   the Figma fingerprint. If not, the copy is wrong; rewrite it. Never hand-edit the snapshot.
   Summarize what changed in Figma from `git diff src/components/figma/components.json`: components added or
   removed, properties added, removed or renamed, options and defaults changed, variants added or removed.

5. **Refresh the code side.** `npm run manifest`, so the check sees the current code.

6. **Check.** `npm run components:check`. For each difference it lists:
   - **Figma changed a component that's in code** (a new option, a renamed property): that's work for the
     code. Ask the user whether to update the component now; don't change code without a yes.
   - **A difference that's on purpose** (a Figma-only property, a code-only prop, a property that maps to
     a differently named prop): add it to `mapping.json` with a note saying why, but only once the user
     confirms it's intended. Don't add mapping entries just to make the check pass.
   - **A coded component missing from Figma** (`missingInFigma`): it was renamed or deleted in Figma. Ask the
     user what happened; don't remove the code.
   - **Stale mapping entries**: remove or update them.
   - **Allowed differences.** When it passes, it lists every difference `mapping.json` allows (renames,
     Figma-only properties, code-only props). Figma and code properties should match one to one: flag the
     ones for any component that changed, and propose a Figma fix for those that aren't truly Figma-only or
     code-only (a code prop that changes how the component looks needs a Figma property).

7. **Missing states.** For components in code, look at `variants` in the snapshot. A combination that isn't
   drawn (like a disabled button only in `State` = `default`) is fine when it's on purpose; flag any that
   look like a gap, following the Introduction rule that a component's states come from its Figma variants.

7a. **Annotations.** For every component that changed, read all Dev Mode annotations on its page (the set, each
   variant and every layer: walk `node.annotations`, read-only). Each one is a requirement for code: say how
   the code handles it, and flag any it doesn't.

8. **Verify.** `npx tsc -b`, `npm run lint`, `npm run manifest:check`, `npm run components:check`.

9. **Report.** What changed in Figma, every difference from the code and what was done about it, the
   property mismatches flagged in step 6, and anything left for the user to decide.

A slot's limits (how many items it takes, Figma's min and max) are exported as `min` and `max` and are part of
the fingerprint. The code manifest can't show them, so `mapping.json` records the limits code applies (or
documents) as `limits: { min, max }` on the slot's entry, and `components:check` fails when they differ from
Figma's. When Figma changes a slot's limits, update the code's limits first, then `limits`.

Properties of an exposed nested instance (like Checkbox's `.CheckboxInput`) are exported as the parent's,
marked `nested`, because designers set them on the parent.

## Rules

- Figma is the source of truth. Don't edit `components.json`, and report problems in Figma (a wrong
  description, a typo in a default) rather than patching around them in code.
- Every Figma call in this flow is read-only. Never write to the Figma file.
- Capitalized Figma properties like `Populated` and `State` are Figma-only on purpose. Map them with
  `code: null`; don't suggest renaming them.
