---
name: sync-tokens
description: Sync design tokens from the Keel Figma file into this repo and Storybook. Pulls every Figma variable, verifies the copy is exact, regenerates the CSS tokens, makes sure every token appears on a Storybook page, and reports what changed. Use when the user says "sync tokens", "update tokens from Figma", "I changed variables in Figma", or runs /sync-tokens.
---

# Sync tokens from Figma

Source of truth: the Figma file whose key is in `src/tokens/figma/variables.json` → `source.fileKey`
(Keel, `8IEdts3bNiwKEwISZ9Md9D`). The repo keeps an exact snapshot of its variables, effect styles
(shadows) and text styles; everything else is generated from it.

## Steps

1. **Branch.** If on `master`, create `figma-sync-<YYYY-MM-DD>` first. Never commit or push unless asked.

2. **Export from Figma** (read-only).
   - Load the `figma:figma-use` skill, then `create_session` with the file key.
   - Read `scripts/figma/export-variables.js` and pass its contents **verbatim** as the `code` of one `use_figma` call.
   - It returns `{ fingerprint, problems, snapshot }`. The fingerprint's `count` is variables plus effect styles plus text styles.

3. **Compare.** Run `node scripts/fingerprint.mjs`. If `count` and `hash` equal the Figma `fingerprint`,
   the repo is already in sync: say so and stop.

4. **Write the snapshot.** Write `snapshot` to `src/tokens/figma/variables.json` as JSON with 2-space
   indentation and a trailing newline. Run `node scripts/fingerprint.mjs` again: it **must** equal the
   Figma fingerprint. If not, the copy is wrong; rewrite it. Never hand-edit values to make it match.

5. **Report `problems`.** Each one is a variable aliasing, or an effect or text style binding, something outside the file's
   collections (usually a deleted variable). A variable's raw value was inlined; an effect style field falls back to
   its raw value, and so does a text style field. Tell the user which variable or style to fix in Figma.

6. **Regenerate.** `npm run tokens`. If it fails because a collection other than `Theme` has several modes,
   stop and ask the user how those modes should map to CSS (e.g. Desktop/Mobile → media queries).
   Don't guess. If it fails on an effect style (a blur effect, a blend mode, a binding to a missing variable),
   stop and tell the user: each new kind of effect needs a deliberate CSS mapping in `scripts/build-tokens.mjs`.
   The same goes for a text style with paragraph spacing, italics or a new text case or decoration.

7. **Summarize.** `npm run tokens:diff` lists added, removed and changed variables, collections, effect styles and
   text styles.

8. **Storybook coverage.** `npm run tokens:check`.
   - Tokens matching an existing entry in `src/docs/foundations/coverage.ts` appear automatically.
   - For uncovered tokens: add an entry to `coverage.ts` and render it on the right Foundations page,
     following that page's existing patterns (new primitive group → new section on Primitives; new
     collection → ask the user whether it gets its own page).
   - If a collection was renamed, update its name in `coverage.ts`.
   - Effect styles are covered as the collection `'Effect styles'` (e.g. `['Effect styles', 'Shadow/']`, shown on
     Foundations/Shadow), and text styles as `'Text styles'` (`['Text styles', 'Typography/']`, on
     Foundations/Typography). A new style folder needs its own entry and a place on a page.

9. **Breakage.** `npm run tokens:check` fails when hand-written CSS uses a `--keel-*` variable that no longer
   exists. For each removed or renamed variable or style, also `git grep` its old CSS variable
   (e.g. `--keel-color-surface-card`) and its Figma name (`Typography/Heading/H6` in comments) outside
   `src/tokens/generated/`. Fix the reference if the replacement is
   obvious; otherwise list it for the user.

10. **Verify.** `npx tsc -b`, `npm run lint`, `npm run tokens:check`, `npm run test-storybook`. If Storybook
    is running, screenshot the affected Foundations pages and look at them.

11. **Report.** The diff summary, any `problems`, coverage changes, breakage, and check results.

## Rules

- Figma is the source of truth. Don't edit `src/tokens/generated/` or invent values. If something
  looks wrong in Figma, report it rather than patching it in code.
- Every Figma call in this flow is read-only. Never write to the Figma file.
