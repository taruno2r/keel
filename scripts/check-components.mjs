// Compares the Figma components (src/components/figma/components.json) with the coded components
// (src/components/manifest.json), using src/components/figma/mapping.json for the properties
// that differ on purpose. The snapshot only holds components that are built in code. Fails
// (exit 1) on any mismatch:
//   - a coded component missing from the snapshot, or a snapshot component that isn't in code
//   - a Figma property with no code prop, or a code prop with no Figma property
//   - variant options or defaults that differ, like a Figma size code doesn't support
//   - a slot's limits (how many items it takes) that mapping.json doesn't record as code's limits
//   - mapping entries that no longer match anything
//
//   npm run components:check
//
// It compares the snapshots in the repo. To pick up changes made in Figma, run /sync-components
// first; to pick up changes in code, run `npm run manifest` first.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fingerprint } from './components-fingerprint.mjs';

const root = join(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(join(root, path), 'utf8'));
const figma = read('src/components/figma/components.json');
const code = read('src/components/manifest.json');
const mapping = read('src/components/figma/mapping.json');

const errors = [];
const figmaByName = new Map(figma.components.map((c) => [c.name, c]));
const codeByName = new Map(code.components.map((c) => [c.name, c]));

// "'a' | 'b'" -> ['a', 'b']; anything that isn't only string literals -> null.
const literals = (type) => {
  const parts = type.split('|').map((s) => s.trim());
  return parts.every((s) => /^'[^']*'$/.test(s)) ? parts.map((s) => s.slice(1, -1)) : null;
};
const unquote = (value) => (typeof value === 'string' ? value.replace(/^'(.*)'$/, '$1') : value);
const isBooleanVariant = (options) => [...options].sort().join() === 'false,true';
// A slot's limits in words: "2 to 5", "up to 5", "at least 1" or "any number of".
const limitsText = ({ min, max } = {}) =>
  min != null && max != null ? `${min} to ${max}` : max != null ? `up to ${max}` : min != null ? `at least ${min}` : 'any number of';

function compare(f, c, map = { properties: {}, codeOnly: {} }) {
  const say = (message) => errors.push(`${f.name}: ${message}`);
  const codeProps = new Map(c.props.map((p) => [p.name, p]));
  const covered = new Set();
  const figmaNames = new Set(f.properties.map((p) => p.name));

  for (const p of f.properties) {
    const m = map.properties?.[p.name];
    if (m && !m.note) say(`mapping for Figma property "${p.name}" needs a note saying why.`);
    // A slot's limits can't be read from the code manifest, so mapping.json records the limits code
    // applies (or documents), as `limits: { min, max }`, and they must equal Figma's.
    if (p.type === 'SLOT') {
      const figmaLimits = limitsText({ min: p.min, max: p.max });
      const codeLimits = limitsText(m?.limits);
      if (figmaLimits !== codeLimits)
        say(`slot "${p.name}" takes ${figmaLimits} items in Figma but ${codeLimits} in mapping.json (limits). Update the code's limits, then mapping.json.`);
    }
    if (m && m.code === null) continue;
    const target = m ? m.code : p.name;
    const cp = codeProps.get(target);
    if (!cp) {
      say(`Figma property "${p.name}" has no code prop "${target}". Add it in code, or map it in mapping.json.`);
      continue;
    }
    covered.add(target);
    if (m) continue; // A mapped property differs on purpose; its note says how.

    if (p.type === 'VARIANT' && isBooleanVariant(p.options)) {
      if (cp.type !== 'boolean') say(`"${p.name}" is true/false in Figma but ${cp.type} in code.`);
    } else if (p.type === 'VARIANT') {
      const values = literals(cp.type);
      if (!values) {
        say(`"${p.name}" is one of ${p.options.join(', ')} in Figma but ${cp.type} in code.`);
        continue;
      }
      const missing = p.options.filter((o) => !values.includes(o));
      const extra = values.filter((v) => !p.options.includes(v));
      if (missing.length) say(`"${p.name}" = ${missing.join(', ')} is in Figma but not in code.`);
      if (extra.length) say(`"${p.name}" = ${extra.join(', ')} is in code but not in Figma.`);
      if (cp.default !== undefined && unquote(cp.default) !== p.default)
        say(`"${p.name}" defaults to ${p.default} in Figma but ${unquote(cp.default)} in code.`);
    } else if (p.type === 'BOOLEAN' && cp.type !== 'boolean') {
      say(`"${p.name}" is a boolean in Figma but ${cp.type} in code.`);
    } else if (p.type === 'TEXT' && !['string', 'ReactNode'].includes(cp.type)) {
      say(`"${p.name}" is text in Figma but ${cp.type} in code.`);
    }
  }

  for (const name of codeProps.keys()) {
    if (covered.has(name)) continue;
    if (map.codeOnly?.[name]) continue;
    say(`code prop "${name}" has no Figma property. Add it in Figma, or list it under codeOnly in mapping.json with why.`);
  }
  for (const name of Object.keys(map.properties ?? {}))
    if (!figmaNames.has(name)) say(`mapping.json maps Figma property "${name}", which Figma no longer has.`);
  for (const name of Object.keys(map.codeOnly ?? {}))
    if (!codeProps.has(name)) say(`mapping.json lists code prop "${name}" under codeOnly, but the code has no such prop.`);
}

for (const f of figma.components) {
  const c = codeByName.get(f.name);
  if (c) compare(f, c, mapping.components[f.name]);
  else errors.push(`${f.name}: in the Figma snapshot but not in code. Run /sync-components to refresh the snapshot.`);
}
for (const name of codeByName.keys())
  if (!figmaByName.has(name))
    errors.push(`${name}: in code but not in the Figma snapshot. Run /sync-components; if Figma has no ${name}, it was renamed or deleted there.`);
for (const name of Object.keys(mapping.components))
  if (!codeByName.has(name)) errors.push(`${name}: mapping.json has an entry, but there's no ${name} in code.`);

// Differences that mapping.json allows on purpose, listed on every run so they stay visible: a renamed
// property, a Figma-only property, or a code-only prop. Each is a place where Figma and code don't match
// one to one, to flag whenever a component is created or updated.
const allowed = [];
for (const [name, map] of Object.entries(mapping.components)) {
  for (const [prop, m] of Object.entries(map.properties ?? {})) {
    if (m.code === null) allowed.push(`${name}: Figma "${prop}" has no code prop (${m.note})`);
    else if (m.code !== prop) allowed.push(`${name}: Figma "${prop}" is code "${m.code}"`);
    if (m.limits) allowed.push(`${name}: slot "${prop}" takes ${limitsText(m.limits)} items`);
  }
  for (const prop of Object.keys(map.codeOnly ?? {})) allowed.push(`${name}: code "${prop}" has no Figma property`);
}

const fp = fingerprint(figma);
if (errors.length) {
  console.error(`✗ Figma and code components differ:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log(`✓ All ${codeByName.size} coded components match the Figma snapshot (fingerprint ${fp.hash})`);
if (allowed.length) console.log(`  Allowed differences (mapping.json), ${allowed.length}:\n${allowed.map((a) => `  - ${a}`).join('\n')}`);
