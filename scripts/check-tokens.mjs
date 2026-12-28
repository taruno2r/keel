// Fails (exit 1) when:
//   1. src/tokens/generated/ is out of date with src/tokens/figma/variables.json
//      (someone edited the snapshot or generated files without running `npm run tokens`), or
//   2. a token, effect style or text style in the snapshot isn't shown on any Storybook page
//      (no entry in src/docs/foundations/coverage.ts matches it), or
//   3. hand-written CSS in src/ uses a --keel-* variable that the generated tokens don't define.
//
//   npm run tokens:check

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { coverage } from '../src/docs/foundations/coverage.ts';

const root = join(import.meta.dirname, '..');
const generated = join(root, 'src/tokens/generated');
let failed = false;

// 1. Generated files are up to date
const listFiles = (dir) =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? listFiles(join(dir, f)) : [join(dir, f)]));
const tmp = mkdtempSync(join(tmpdir(), 'tokens-check-'));
try {
  try {
    execFileSync(process.execPath, [join(root, 'scripts/build-tokens.mjs'), '--out', tmp], { stdio: 'pipe' });
  } catch (e) {
    console.error(`✗ Token generation failed:\n${String(e.stderr || e.message).trim()}`);
    process.exit(1);
  }
  const want = new Map(listFiles(tmp).map((f) => [relative(tmp, f), readFileSync(f, 'utf8')]));
  const have = new Map(listFiles(generated).map((f) => [relative(generated, f), readFileSync(f, 'utf8')]));
  const stale = [...new Set([...want.keys(), ...have.keys()])].filter((f) => want.get(f) !== have.get(f));
  if (stale.length) {
    failed = true;
    console.error(`✗ Generated tokens are out of date. Run \`npm run tokens\`. Differing files:\n${stale.map((f) => `    src/tokens/generated/${f}`).join('\n')}`);
  } else {
    console.log('✓ Generated tokens match the Figma snapshot');
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// 2. Every token is shown in Storybook
const snapshot = JSON.parse(readFileSync(join(root, 'src/tokens/figma/variables.json'), 'utf8'));
const entries = Object.values(coverage).flatMap((page) => Object.values(page));
// Effect styles are checked as if they were a collection named EFFECT_STYLES (see coverage.ts).
const EFFECT_STYLES = 'Effect styles';
const TEXT_STYLES = 'Text styles';
const groups = [
  ...snapshot.collections.map((c) => [c.name, c.variables.map((v) => v.name)]),
  [EFFECT_STYLES, (snapshot.effectStyles ?? []).map((s) => s.name)],
  [TEXT_STYLES, (snapshot.textStyles ?? []).map((s) => s.name)],
];
const uncovered = groups.flatMap(([col, names]) =>
  names.filter((n) => !entries.some(([c, prefix]) => c === col && n.startsWith(prefix))).map((n) => `${col} / ${n}`),
);
if (uncovered.length) {
  failed = true;
  console.error(
    `✗ ${uncovered.length} token(s) are not shown on any Storybook page. ` +
      `Add an entry to src/docs/foundations/coverage.ts and render it on a Foundations page:\n` +
      uncovered.map((u) => `    ${u}`).join('\n'),
  );
} else {
  const total = snapshot.collections.reduce((n, c) => n + c.variables.length, 0);
  const styles = snapshot.effectStyles?.length ?? 0;
  const texts = snapshot.textStyles?.length ?? 0;
  console.log(`✓ All ${total} tokens, ${styles} effect styles and ${texts} text styles are shown in Storybook`);
}

// 3. Every --keel-* variable the hand-written CSS uses exists, so a renamed or removed Figma variable or style
//    can't leave a component reading a variable that's gone (CSS would ignore it without an error).
// Defined: every token, plus the component-level variables a component sets itself (`--keel-card-padding: …` in
// its CSS, or `'--keel-card-padding'` set from its TSX).
const defined = new Set();
const srcFiles = listFiles(join(root, 'src'));
for (const f of srcFiles.filter((f) => f.endsWith('.css')))
  for (const m of readFileSync(f, 'utf8').matchAll(/(--keel-[a-z0-9-]+)\s*:/g)) defined.add(m[1]);
for (const f of srcFiles.filter((f) => f.endsWith('.tsx') && !f.startsWith(generated)))
  for (const m of readFileSync(f, 'utf8').matchAll(/['"`](--keel-[a-z0-9-]+)['"`]/g)) defined.add(m[1]);
const missing = [];
for (const f of srcFiles.filter((f) => f.endsWith('.css') && !f.startsWith(generated)))
  for (const m of readFileSync(f, 'utf8').matchAll(/var\(\s*(--keel-[a-z0-9-]+)/g))
    if (!defined.has(m[1])) missing.push(`${relative(root, f)}: ${m[1]}`);
if (missing.length) {
  failed = true;
  console.error(`✗ ${missing.length} CSS reference(s) to a --keel-* variable that doesn't exist:\n${[...new Set(missing)].map((m) => `    ${m}`).join('\n')}`);
} else {
  console.log('✓ Every --keel-* variable used in the CSS exists');
}

process.exit(failed ? 1 : 0);
