// Runs INSIDE Figma via the Figma MCP `use_figma` tool (Plugin API), read-only.
// Returns { snapshot, fingerprint }: the variables, the effect styles (shadows) and the text styles. `snapshot` is written verbatim to
// src/tokens/figma/variables.json; `fingerprint` must equal
// `node scripts/fingerprint.mjs` afterwards (same algorithm as scripts/fingerprint.mjs).
// Used by the /sync-tokens skill (.claude/skills/sync-tokens/SKILL.md).

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const nameById = {};
for (const v of await figma.variables.getLocalVariablesAsync()) nameById[v.id] = v.name;
const hex = (c) => {
  const h = (x) => Math.round(x * 255).toString(16).padStart(2, '0');
  return '#' + h(c.r) + h(c.g) + h(c.b) + (c.a !== undefined && c.a < 1 ? h(c.a) : '');
};
const problems = [];
const conv = async (val, where) => {
  // A colour alias with its own opacity (percent) comes as { color: <alias>, opacity }, like the overlay at
  // 20% of slate/800. Keep the opacity next to the alias.
  if (val && val.color && val.color.type === 'VARIABLE_ALIAS' && typeof val.opacity === 'number') {
    const e = await conv(val.color, where);
    return val.opacity === 100 || !e.alias ? e : { ...e, opacity: val.opacity };
  }
  if (val && val.type === 'VARIABLE_ALIAS') {
    if (nameById[val.id]) return { alias: nameById[val.id] };
    const ext = await figma.variables.getVariableByIdAsync(val.id);
    problems.push(`${where} aliases a variable that is not in the file's collections: ${ext ? ext.name : val.id}`);
    const raw = ext ? Object.values(ext.valuesByMode)[0] : null;
    return { value: raw && typeof raw === 'object' && 'r' in raw ? hex(raw) : raw };
  }
  return { value: val && typeof val === 'object' && 'r' in val ? hex(val) : val };
};

const snapshot = { source: { fileKey: figma.fileKey, exportedAt: new Date().toISOString() }, collections: [] };
for (const c of collections) {
  const modes = c.modes.map((m) => m.name);
  const variables = [];
  for (const id of c.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    const values = {};
    for (const m of c.modes) values[m.name] = await conv(v.valuesByMode[m.modeId], `${c.name}/${v.name} (${m.name})`);
    const entry = { name: v.name, type: v.resolvedType, values };
    if (v.description) entry.description = v.description;
    variables.push(entry);
  }
  snapshot.collections.push({ name: c.name, modes, variables });
}

// Effect styles (shadows). Each effect keeps its raw values and the variables bound to its fields, so code can
// build the shadow from tokens. Unknown effect types are exported as they are; scripts/build-tokens.mjs decides.
snapshot.effectStyles = [];
for (const st of await figma.getLocalEffectStylesAsync()) {
  const effects = st.effects.map((e) => {
    const out = { type: e.type, visible: e.visible };
    if (e.offset) out.offset = { x: e.offset.x, y: e.offset.y };
    if (e.radius !== undefined) out.radius = e.radius;
    if (e.spread !== undefined) out.spread = e.spread;
    if (e.color) out.color = hex(e.color);
    if (e.blendMode) out.blendMode = e.blendMode;
    const bound = {};
    for (const [k, a] of Object.entries(e.boundVariables || {})) {
      if (nameById[a.id]) bound[k] = nameById[a.id];
      else problems.push(`Effect style ${st.name} binds ${k} to a variable that is not in the file's collections: ${a.id}`);
    }
    if (Object.keys(bound).length) out.bound = bound;
    return out;
  });
  const entry = { name: st.name, effects };
  if (st.description) entry.description = st.description;
  snapshot.effectStyles.push(entry);
}

// Text styles (Typography/Heading/H1…). Each keeps its raw values and the variables bound to its fields
// (fontFamily, fontStyle, fontSize, lineHeight…), so code can build the style from tokens.
snapshot.textStyles = [];
for (const st of await figma.getLocalTextStylesAsync()) {
  const bound = {};
  for (const [k, a] of Object.entries(st.boundVariables || {})) {
    if (nameById[a.id]) bound[k] = nameById[a.id];
    else problems.push(`Text style ${st.name} binds ${k} to a variable that is not in the file's collections: ${a.id}`);
  }
  const entry = {
    name: st.name,
    fontFamily: st.fontName.family,
    fontStyle: st.fontName.style,
    fontSize: st.fontSize,
    lineHeight: st.lineHeight.unit === 'AUTO' ? { unit: 'AUTO' } : { unit: st.lineHeight.unit, value: st.lineHeight.value },
    letterSpacing: { unit: st.letterSpacing.unit, value: st.letterSpacing.value },
    paragraphSpacing: st.paragraphSpacing,
    textCase: st.textCase,
    textDecoration: st.textDecoration,
  };
  if (Object.keys(bound).length) entry.bound = bound;
  if (st.description) entry.description = st.description;
  snapshot.textStyles.push(entry);
}

// Fingerprint: keep identical to scripts/fingerprint.mjs
const lines = [];
for (const c of snapshot.collections)
  for (const v of c.variables)
    lines.push(`${c.name}|${v.name}|${v.type}|` + c.modes.map((m) => { const e = v.values[m]; return m + '=' + (e.alias ? '@' + e.alias + (e.opacity != null ? '~' + e.opacity : '') : e.value); }).join(';'));
for (const st of snapshot.effectStyles)
  lines.push(`style|${st.name}|` + st.effects.map((e) => [e.type, e.visible, e.offset ? e.offset.x + ',' + e.offset.y : '', e.radius ?? '', e.spread ?? '', e.color ?? '', e.blendMode ?? '', Object.entries(e.bound || {}).sort().map(([k, v]) => k + '=@' + v).join(',')].join(':')).join(';'));
for (const t of snapshot.textStyles)
  lines.push(`text|${t.name}|${t.fontFamily}|${t.fontStyle}|${t.fontSize}|${t.lineHeight.unit}:${t.lineHeight.value ?? ''}|${t.letterSpacing.unit}:${t.letterSpacing.value}|${t.paragraphSpacing}|${t.textCase}|${t.textDecoration}|` + Object.entries(t.bound || {}).sort().map(([k, v]) => k + '=@' + v).join(','));
lines.sort();
const s = lines.join('\n');
let h = 2166136261;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }

return { fingerprint: { count: lines.length, hash: h.toString(16) }, problems, snapshot };
