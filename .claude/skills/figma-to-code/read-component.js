// Runs INSIDE Figma via the Figma MCP `use_figma` tool (Plugin API). Read-only.
// Used by the figma-to-code skill (.claude/skills/figma-to-code/SKILL.md), step 2.
//
// Before passing this file as the `code` of a `use_figma` call, replace the two placeholders:
//   NODE_IDS: the component set (or standalone component) to read, and optionally a sibling to compare
//             with, like ['10454:528', '5043:203'] for TextArea and TextField. Node IDs use ":".
//   VARIANTS: null for every variant, or a list of variant names to read, like
//             ['State=default, disabled=false, error=false']. Use a list when the return gets large.
//
// Returns, for each node: page, name, description, properties (cleaned names, types, defaults, options),
// the drawn variants, and for each variant read a compact layer tree with layout, variable bindings
// ("Collection:variable", marked REMOTE when from another library), text styles and truncation. `issues`
// lists likely parity problems to check with the user before writing code.

const NODE_IDS = /*NODE_IDS*/ null;
const VARIANTS = /*VARIANTS*/ null;
if (!Array.isArray(NODE_IDS)) throw new Error('Fill in NODE_IDS (and VARIANTS) before running this script.');

const clean = (name) => name.replace(/#[^#]*$/, '');
const round = (n) => (typeof n === 'number' ? Math.round(n * 100) / 100 : n);
const variableNames = new Map();
const variableName = async (id) => {
  if (variableNames.has(id)) return variableNames.get(id);
  const v = await figma.variables.getVariableByIdAsync(id);
  let name = id;
  if (v) {
    const c = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
    name = `${v.remote ? 'REMOTE ' : ''}${c ? c.name : '?'}:${v.name}`;
  }
  variableNames.set(id, name);
  return name;
};

// Values that should come from a variable when they aren't zero.
const BINDABLE = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'itemSpacing', 'topLeftRadius', 'strokeTopWeight', 'opacity'];
// Font family and weight are bound to Primitives in Keel on purpose.
const PRIMITIVE_OK = new Set(['fontFamily', 'fontStyle']);

async function readNode(node, variant, issues) {
  const r = { name: node.name, type: node.type, size: [round(node.width), round(node.height)] };
  if (node.visible === false) r.hidden = true;

  // Dev Mode annotations: design notes for code, like "Gap can be any spacing variable". Each one is also
  // listed in `issues`, so it's never missed.
  if (Array.isArray(node.annotations) && node.annotations.length) {
    r.annotations = [];
    for (const a of node.annotations) {
      const text = a.labelMarkdown || a.label || '';
      const props = (a.properties || []).map((p) => p.type);
      r.annotations.push(props.length ? { text, properties: props } : { text });
      issues.push(`${variant} › ${node.name}: annotation "${text}"${props.length ? ` (pinned: ${props.join(', ')})` : ''}`);
    }
  }

  if ('layoutMode' in node && node.layoutMode !== 'NONE') {
    r.layout = {
      mode: node.layoutMode,
      padding: [node.paddingTop, node.paddingRight, node.paddingBottom, node.paddingLeft],
      gap: node.itemSpacing,
      align: [node.primaryAxisAlignItems, node.counterAxisAlignItems],
    };
  }
  if ('layoutSizingHorizontal' in node && node.parent && node.parent.type !== 'COMPONENT_SET') {
    r.sizing = [node.layoutSizingHorizontal, node.layoutSizingVertical];
  }
  for (const key of ['minWidth', 'maxWidth', 'minHeight', 'maxHeight']) if (node[key] != null) r[key] = node[key];
  if ('opacity' in node && node.opacity !== 1) r.opacity = round(node.opacity);

  // Variable bindings.
  const bound = {};
  if (node.boundVariables) {
    for (const [key, value] of Object.entries(node.boundVariables)) {
      const list = Array.isArray(value) ? value : [value];
      const names = [...new Set(await Promise.all(list.filter((a) => a && a.id).map((a) => variableName(a.id))))];
      if (!names.length) continue;
      bound[key] = names.join(', ');
      for (const name of names) {
        if (name.startsWith('REMOTE ')) issues.push(`${variant} › ${node.name}: ${key} uses a variable from another library (${name})`);
        else if (name.startsWith('Primitives:') && !PRIMITIVE_OK.has(key)) issues.push(`${variant} › ${node.name}: ${key} uses a primitive (${name}); check for a semantic token`);
      }
    }
  }
  // Paints show their own variable below, and four identical sides or corners read as one.
  delete bound.fills;
  delete bound.strokes;
  const merge = (keys, as) => {
    const values = keys.map((k) => bound[k]);
    if (values[0] && values.every((v) => v === values[0])) {
      for (const k of keys) delete bound[k];
      bound[as] = values[0];
    }
  };
  merge(['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'], 'radius');
  merge(['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'], 'strokeWeight');
  merge(['paddingTop', 'paddingBottom'], 'paddingY');
  merge(['paddingLeft', 'paddingRight'], 'paddingX');
  if (Object.keys(bound).length) r.bound = bound;

  // Paints, and whether they're bound.
  for (const kind of ['fills', 'strokes']) {
    if (!(kind in node) || !Array.isArray(node[kind]) || !node[kind].length) continue;
    r[kind] = [];
    for (const paint of node[kind]) {
      if (paint.visible === false) continue;
      const v = paint.boundVariables && paint.boundVariables.color ? await variableName(paint.boundVariables.color.id) : null;
      r[kind].push(v ? { type: paint.type, variable: v } : { type: paint.type });
      if (paint.type === 'SOLID' && !v && node.type !== 'COMPONENT_SET') issues.push(`${variant} › ${node.name}: a ${kind === 'fills' ? 'fill' : 'stroke'} colour isn't bound to a variable`);
    }
  }

  // Numbers that should be bound.
  if (node.type !== 'INSTANCE' && node.type !== 'TEXT') {
    for (const key of BINDABLE) {
      if (!(key in node) || typeof node[key] !== 'number' || node[key] === 0 || (key === 'opacity' && node[key] === 1)) continue;
      if (key === 'strokeTopWeight' && !(node.strokes && node.strokes.length)) continue;
      const merged = { topLeftRadius: 'radius', strokeTopWeight: 'strokeWeight', paddingTop: 'paddingY', paddingBottom: 'paddingY', paddingLeft: 'paddingX', paddingRight: 'paddingX' }[key];
      if (!bound[key] && !(merged && bound[merged])) issues.push(`${variant} › ${node.name}: ${key} = ${round(node[key])} isn't bound to a variable`);
    }
  }

  if (node.type === 'TEXT') {
    const style = node.textStyleId && typeof node.textStyleId === 'string' ? await figma.getStyleByIdAsync(node.textStyleId) : null;
    r.text = {
      characters: node.characters.slice(0, 60),
      style: style ? style.name : null,
      autoResize: node.textAutoResize,
      truncation: node.textTruncation,
      maxLines: node.maxLines,
    };
    if (!style) issues.push(`${variant} › ${node.name}: text has no text style`);
  }

  if (node.type === 'INSTANCE') {
    const main = await node.getMainComponentAsync();
    r.instanceOf = main ? (main.parent && main.parent.type === 'COMPONENT_SET' ? `${main.parent.name} (${main.name})` : main.name) : null;
    if (node.isExposedInstance) {
      r.exposed = true;
      issues.push(`${variant} › ${node.name}: nested instance is exposed, so all of ${r.instanceOf}'s properties (like its size) can be changed from the parent`);
    }
    return r; // Its insides belong to the nested component.
  }
  if ('children' in node) {
    r.children = [];
    for (const child of node.children) r.children.push(await readNode(child, variant, issues));
  }
  return r;
}

const results = [];
for (const id of NODE_IDS) {
  const node = await figma.getNodeByIdAsync(id);
  if (!node) throw new Error(`No node ${id}`);
  // Read properties from the set, never from a variant.
  const owner = node.type === 'COMPONENT' && node.parent && node.parent.type === 'COMPONENT_SET' ? node.parent : node;
  if (owner.type !== 'COMPONENT_SET' && owner.type !== 'COMPONENT') throw new Error(`${id} is a ${owner.type}, not a component`);
  let page = owner;
  while (page && page.type !== 'PAGE') page = page.parent;

  const properties = Object.entries(owner.componentPropertyDefinitions)
    .map(([key, def]) => ({ name: clean(key), type: def.type, default: def.defaultValue, ...(def.variantOptions ? { options: def.variantOptions } : {}) }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const issues = [];
  if (!owner.description) issues.push(`${owner.name}: no component description`);
  // Annotations on the set itself (readNode covers the variants and their layers).
  if (owner.type === 'COMPONENT_SET' && Array.isArray(owner.annotations))
    for (const a of owner.annotations) issues.push(`${owner.name}: annotation "${a.labelMarkdown || a.label || ''}"`);
  const variants = owner.type === 'COMPONENT_SET' ? owner.children : [owner];
  const read = [];
  for (const v of variants) {
    if (VARIANTS && !VARIANTS.includes(v.name)) continue;
    read.push(await readNode(v, v.name, issues));
  }

  results.push({
    id: owner.id,
    key: owner.key,
    name: owner.name,
    page: page ? page.name : null,
    description: owner.description,
    properties,
    drawnVariants: owner.type === 'COMPONENT_SET' ? owner.children.map((v) => v.name) : [],
    variants: read,
    issues: [...new Set(issues)],
  });
}

const out = { components: results };
const bytes = JSON.stringify(out).length;
if (bytes > 90000) {
  return { tooLarge: bytes, hint: 'Pass a VARIANTS list (start with the default variant and one error or disabled one).', issues: results.map((r) => r.issues) };
}
return out;
