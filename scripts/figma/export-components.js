// Runs INSIDE Figma via the Figma MCP `use_figma` tool (Plugin API), read-only.
// Don't pass this file as is: `npm run -s components:export` prints it with CODE_COMPONENTS filled in
// from src/components/manifest.json, and that output is what runs in Figma.
// Returns { snapshot, fingerprint, notInCode, missingInFigma }: `snapshot` is written verbatim to
// src/components/figma/components.json (the Figma component manifest); `fingerprint` must equal
// `node scripts/components-fingerprint.mjs` afterwards (same algorithm as that file).
// Used by the /sync-components skill (.claude/skills/sync-components/SKILL.md).
//
// Exports only the components that are built in code (CODE_COMPONENTS): component sets, and
// components that aren't a variant of a set. Components not built yet are listed by name in
// `notInCode`, for the report only; their details are added once they're built. `missingInFigma`
// lists coded components Figma doesn't have. Names starting with "." or "_" are private building
// blocks and are skipped, and so is the Icons page: icons are synced by /sync-icons.

const CODE_COMPONENTS = /*CODE_COMPONENTS*/ null;
if (!Array.isArray(CODE_COMPONENTS)) throw new Error('Run `npm run -s components:export` and pass its output instead of this file.');

const SKIP_PAGES = new Set(['Cover', 'Styles', '---', 'Icons']);
const clean = (name) => name.replace(/#[^#]*$/, ''); // "Label#123:4" -> "Label"

const components = [];
const notInCode = [];
for (const page of figma.root.children) {
  if (SKIP_PAGES.has(page.name)) continue;
  await page.loadAsync();
  const nodes = page
    .findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })
    .filter((n) => (n.type === 'COMPONENT_SET' || n.parent.type !== 'COMPONENT_SET') && !/^[._]/.test(n.name));
  for (const node of nodes) {
    if (!CODE_COMPONENTS.includes(node.name)) {
      notInCode.push(node.name);
      continue;
    }
    const properties = [];
    for (const [key, def] of Object.entries(node.componentPropertyDefinitions)) {
      const prop = { name: clean(key), type: def.type };
      if (def.type === 'VARIANT') prop.options = def.variantOptions;
      if (def.type === 'INSTANCE_SWAP') {
        const main = await figma.getNodeByIdAsync(def.defaultValue);
        prop.default = main ? main.name : def.defaultValue;
      } else prop.default = def.defaultValue;
      properties.push(prop);
    }
    properties.sort((a, b) => a.name.localeCompare(b.name));
    const entry = { name: node.name, page: page.name, nodeId: node.id, key: node.key, properties };
    if (node.description) entry.description = node.description;
    // Which variant combinations are actually drawn, so a missing state shows up.
    if (node.type === 'COMPONENT_SET') entry.variants = node.children.map((v) => v.name).sort();
    components.push(entry);
  }
}
components.sort((a, b) => a.name.localeCompare(b.name));

const snapshot = { source: { fileKey: figma.fileKey, exportedAt: new Date().toISOString() }, components };

// Fingerprint: keep identical to scripts/components-fingerprint.mjs
const lines = [];
for (const c of components) {
  lines.push(`${c.name}|${c.description ?? ''}|${(c.variants ?? []).join(';')}`);
  for (const p of c.properties) lines.push(`${c.name}.${p.name}|${p.type}|${JSON.stringify(p.default)}|${(p.options ?? []).join(';')}`);
}
lines.sort();
const s = lines.join('\n');
let h = 2166136261;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }

const missingInFigma = CODE_COMPONENTS.filter((name) => !components.some((c) => c.name === name));
return { fingerprint: { count: components.length, hash: h.toString(16) }, notInCode: notInCode.sort(), missingInFigma, snapshot };
