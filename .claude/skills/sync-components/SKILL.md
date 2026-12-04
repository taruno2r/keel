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

7. **Missing states.** For components in code, look at `variants` in the snapshot. A combination that isn't
   drawn (like a disabled button only in `State` = `default`) is fine when it's on purpose; flag any that
   look like a gap, following the Introduction rule that a component's states come from its Figma variants.

8. **Verify.** `npx tsc -b`, `npm run lint`, `npm run manifest:check`, `npm run components:check`.

9. **Report.** What changed in Figma, every difference from the code and what was done about it, and
   anything left for the user to decide.

## Rules

- Figma is the source of truth. Don't edit `components.json`, and report problems in Figma (a wrong
  description, a typo in a default) rather than patching around them in code.
- Every Figma call in this flow is read-only. Never write to the Figma file.
- Capitalized Figma properties like `Populated` and `State` are Figma-only on purpose. Map them with
  `code: null`; don't suggest renaming them.
