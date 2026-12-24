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
// blocks and are skipped, and so is the Icons page: icons are synced by /sync-icons. Properties of an
// exposed nested instance (even a private one) are exported as the parent's, marked with `nested`.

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
      // A slot's limits: how many items it takes (Footer's Links: 1 to 5). Left out when it has none.
      if (def.type === 'SLOT' && def.slotSettings) {
        if (def.slotSettings.minChildren != null) prop.min = def.slotSettings.minChildren;
        if (def.slotSettings.maxChildren != null) prop.max = def.slotSettings.maxChildren;
      }
      if (def.type === 'INSTANCE_SWAP') {
        const main = await figma.getNodeByIdAsync(def.defaultValue);
        prop.default = main ? main.name : def.defaultValue;
      } else prop.default = def.defaultValue;
      properties.push(prop);
    }
    // Exposed nested instances: their properties show in the parent's panel in Figma, so they're the
    // parent's properties too (Checkbox exposes its .CheckboxInput, so selected, error and the rest are
    // set on Checkbox). Read from the default variant; `nested` names the instance they come from. A name
    // the parent already uses, or one that two exposed instances share, is prefixed with the instance name,
    // like "Label.required". Only the
    // component's own instances count: not ones inside another instance or a slot (CheckboxGroup's slot
    // holds Checkboxes, whose exposed boxes belong to Checkbox).
    const first = node.type === 'COMPONENT_SET' ? node.defaultVariant || node.children[0] : node;
    const own = new Set(properties.map((p) => p.name));
    const direct = (n) => {
      for (let p = n.parent; p && p !== first; p = p.parent) if (p.type === 'INSTANCE' || p.type === 'SLOT') return false;
      return true;
    };
    const exposed = first.findAll((n) => n.type === 'INSTANCE' && n.isExposedInstance && direct(n));
    // Several exposed instances with the same properties (Modal's Primary Action and Secondary Action
    // Buttons) would export the same names twice, so then every nested name gets its instance's name, like
    // "Primary Action.label".
    const seen = new Set();
    let clash = false;
    for (const inst of exposed)
      for (const key of Object.keys(inst.componentProperties)) {
        if (seen.has(clean(key))) clash = true;
        seen.add(clean(key));
      }
    for (const inst of exposed) {
      const main = await inst.getMainComponentAsync();
      const owner = main && main.parent && main.parent.type === 'COMPONENT_SET' ? main.parent : main;
      const defs = owner ? owner.componentPropertyDefinitions : {};
      for (const [key, value] of Object.entries(inst.componentProperties)) {
        const name = clean(key);
        const prop = { name: clash || own.has(name) ? `${inst.name}.${name}` : name, type: value.type, nested: inst.name };
        if (value.type === 'VARIANT') prop.options = defs[key] ? defs[key].variantOptions : [];
        if (value.type === 'INSTANCE_SWAP') {
          const swapped = await figma.getNodeByIdAsync(value.value);
          prop.default = swapped ? swapped.name : value.value;
        } else prop.default = value.value;
        properties.push(prop);
      }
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
  for (const p of c.properties)
    lines.push(`${c.name}.${p.name}|${p.type}|${JSON.stringify(p.default)}|${(p.options ?? []).join(';')}` + (p.type === 'SLOT' ? `|${p.min ?? ''}..${p.max ?? ''}` : ''));
}
lines.sort();
const s = lines.join('\n');
let h = 2166136261;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }

const missingInFigma = CODE_COMPONENTS.filter((name) => !components.some((c) => c.name === name));
return { fingerprint: { count: components.length, hash: h.toString(16) }, notInCode: notInCode.sort(), missingInFigma, snapshot };
