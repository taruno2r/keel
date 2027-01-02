// Generates CSS custom properties (and a typed manifest for Storybook) from the
// Figma variables snapshot at src/tokens/figma/variables.json.
//
//   npm run tokens
//
// Rules:
// - Single-mode collections become `:root { ... }` in their own file.
// - The THEME_COLLECTION's modes are themes: one file per mode, scoped to
//   [data-theme='<mode>']. The first mode is also applied to :root as the default.
// - Any OTHER multi-mode collection is an error: its modes need a deliberate
//   mapping (e.g. Desktop/Mobile -> media queries), so add one here first.
// - Aliases become var(--keel-...) references, so the primitive -> semantic chain is kept.
// - FLOATs are px, except those matched by NON_PX below (unitless numbers, durations). Font weight names become numeric CSS weights.
// - Effect styles (Figma's shadows) become one box-shadow value each in effects.css: "Shadow/md" -> --keel-shadow-md.
//   A field bound to a variable uses var(--keel-...); an unbound field uses its raw value. Only visible drop and
//   inner shadows with normal blending are supported; anything else is an error, so it gets a deliberate mapping here.
// - Text styles become one `font` value and one class each in text-styles.css: "Typography/Heading/H1" ->
//   --keel-typography-heading-h1 and .keel-typography-heading-h1. Bound fields use var(--keel-...).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const snapshotPath = join(root, 'src/tokens/figma/variables.json');
// `--out <dir>` writes elsewhere (used by scripts/check-tokens.mjs to compare).
const outArg = process.argv.indexOf('--out');
const outDir = outArg > -1 ? process.argv[outArg + 1] : join(root, 'src/tokens/generated');
const PREFIX = 'keel';
const THEME_COLLECTION = 'Accent';

const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'));

const unmapped = snapshot.collections.filter((c) => c.modes.length > 1 && c.name !== THEME_COLLECTION);
if (unmapped.length) {
  console.error(
    unmapped
      .map((c) => `✗ Collection "${c.name}" has modes ${c.modes.join(', ')}, but only "${THEME_COLLECTION}" modes map to themes.`)
      .join('\n') + `\n  Decide how these modes should work in CSS and add that mapping to scripts/build-tokens.mjs.`,
  );
  process.exit(1);
}

const slug = (s) =>
  s
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

// Figma names carry the prefix on their top folder ("keel-color/slate/50");
// drop it so the CSS name gets it once: --keel-color-slate-50.
const unprefixed = (figmaName) => figmaName.replace(new RegExp(`^${PREFIX}-`, 'i'), '');

// A font family's CSS stack: the Figma font, then a generic fallback. A family variable named .../serif
// ("keel-typography/font-family/serif") falls back to serif; every other family to the system sans-serif.
const fontStack = (family, variableName = '') =>
  /\/serif$/i.test(variableName) ? `'${family}', serif` : `'${family}', system-ui, sans-serif`;

// "keel-font/font-family/sans" -> "font/family/sans" (drop the repeated "font" word, for a top folder named "font")
export const cssVarName = (figmaName) =>
  `--${PREFIX}-` +
  unprefixed(figmaName)
    .replace(/^font\/font[ -]/i, 'font/')
    .split('/')
    .map(slug)
    .join('-');

const FONT_WEIGHTS = {
  thin: 100,
  extralight: 200,
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
};
const fontWeight = (s) => FONT_WEIGHTS[s.replace(/\s+/g, '').toLowerCase()];

// Font families and weights sit in a "font-family" / "font-weight" folder ("keel-typography/font-family/sans").
const isFontFamily = (name) => /(^|\/)font[ -]family\//i.test(unprefixed(name));
const isFontWeight = (name) => /(^|\/)font[ -]weight\//i.test(unprefixed(name));

// FLOATs that aren't lengths. Figma stores numbers as 32-bit floats (0.93 -> 0.9300000071525574),
// so values are rounded to 6 significant digits.
// - interactive/disabled is a Figma layer opacity in percent (25 = 25%) -> CSS opacity 0..1.
// - interactive/active/scale-* are transform scale factors.
// - motion/duration-* are milliseconds.
// - interactive/focus-ring/* are lengths (px). They're aliases today, which skip this table, but a raw
//   value still needs a rule because of the group guard.
// Any other token in a NON_PX_GROUPS folder is an error, so a new one gets a deliberate unit here.
const tidy = (n) => Number(n.toPrecision(6));
const NON_PX = [
  [/^interactive\/disabled$/, (v) => String(tidy(v / 100))],
  [/^interactive\/active\/scale-/, (v) => String(tidy(v))],
  [/^motion\/duration-/, (v) => `${tidy(v)}ms`],
  [/^interactive\/focus-ring\//, (v) => (v === 0 ? '0' : `${tidy(v)}px`)],
];
const NON_PX_GROUPS = /^(interactive|motion)\//;

function cssValue(variable, entry) {
  // A colour alias with its own opacity (Figma stores percent): mix the aliased colour with transparent.
  if (entry.alias && entry.opacity != null) return `color-mix(in srgb, var(${cssVarName(entry.alias)}) ${tidy(entry.opacity)}%, transparent)`;
  if (entry.alias) return `var(${cssVarName(entry.alias)})`;
  const v = entry.value;
  if (variable.type === 'FLOAT') {
    const rule = NON_PX.find(([re]) => re.test(unprefixed(variable.name)));
    if (rule) return rule[1](v);
    if (NON_PX_GROUPS.test(unprefixed(variable.name)))
      throw new Error(`No unit rule for ${variable.name}: add one to NON_PX in scripts/build-tokens.mjs`);
    return v === 0 ? '0' : `${v}px`;
  }
  if (variable.type === 'COLOR') return v;
  if (isFontFamily(variable.name)) return fontStack(v, variable.name);
  if (isFontWeight(variable.name)) {
    const w = fontWeight(v);
    if (!w) throw new Error(`Unknown font weight "${v}" in ${variable.name}`);
    return String(w);
  }
  return JSON.stringify(v);
}

// Natural sort by path segments; font weights sort by numeric weight.
const sortKey = (v) =>
  v.name
    .split('/')
    .map((seg) => {
      if (isFontWeight(v.name) && fontWeight(seg)) return String(fontWeight(seg)).padStart(6, '0');
      return /^\d+$/.test(seg) ? seg.padStart(6, '0') : seg.toLowerCase();
    })
    .join('/');
const sorted = (vars) => [...vars].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

const header = (collection, mode) =>
  `/*\n * GENERATED by scripts/build-tokens.mjs. Do not edit by hand.\n` +
  ` * Source: Figma file ${snapshot.source.fileKey}, collection "${collection}"` +
  (mode ? `, mode "${mode}"` : '') +
  `\n * Exported: ${snapshot.source.exportedAt}\n */\n`;

const block = (selector, collection, mode) =>
  `${selector} {\n` +
  sorted(collection.variables)
    .map((v) => `  ${cssVarName(v.name)}: ${cssValue(v, v.values[mode])};`)
    .join('\n') +
  `\n}\n`;

rmSync(outDir, { recursive: true, force: true });
const write = (rel, content) => {
  const p = join(outDir, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  return rel;
};

const files = [];
const themes = [];
const manifest = [];

for (const collection of snapshot.collections) {
  const multiMode = collection.modes.length > 1;
  if (!multiMode) {
    const mode = collection.modes[0];
    files.push(write(`${slug(collection.name)}.css`, header(collection.name) + block(':root', collection, mode)));
  } else {
    collection.modes.forEach((mode, i) => {
      const theme = slug(mode);
      themes.push(theme);
      const selector = i === 0 ? `:root,\n[data-theme='${theme}']` : `[data-theme='${theme}']`;
      files.push(write(`themes/${theme}.css`, header(collection.name, mode) + block(selector, collection, mode)));
    });
  }
  for (const v of sorted(collection.variables)) {
    const values = {};
    for (const mode of collection.modes) {
      const e = v.values[mode];
      values[multiMode ? slug(mode) : 'value'] = e.alias ? { alias: cssVarName(e.alias), figmaAlias: e.alias, ...(e.opacity != null ? { opacity: e.opacity } : {}) } : { value: cssValue(v, e) };
    }
    manifest.push({ collection: collection.name, figmaName: v.name, cssVar: cssVarName(v.name), type: v.type, values });
  }
}

// Effect styles -> box-shadow values
const varNames = new Set(snapshot.collections.flatMap((c) => c.variables.map((v) => v.name)));
const effectStyles = [];
for (const style of snapshot.effectStyles ?? []) {
  const layers = style.effects
    .filter((e) => e.visible)
    .map((e) => {
      if (e.type !== 'DROP_SHADOW' && e.type !== 'INNER_SHADOW')
        throw new Error(`Effect style ${style.name} has a ${e.type} effect: add a CSS mapping for it to scripts/build-tokens.mjs`);
      if (e.blendMode && e.blendMode !== 'NORMAL')
        throw new Error(`Effect style ${style.name} uses blend mode ${e.blendMode}: CSS box-shadow can't blend, so add a mapping first`);
      const field = (key, raw) => {
        const bound = e.bound?.[key];
        if (bound) {
          if (!varNames.has(bound)) throw new Error(`Effect style ${style.name} binds ${key} to ${bound}, which isn't in the snapshot`);
          return `var(${cssVarName(bound)})`;
        }
        return raw;
      };
      const px = (n) => (n === 0 ? '0' : `${tidy(n)}px`);
      return [
        e.type === 'INNER_SHADOW' ? 'inset' : null,
        field('offsetX', px(e.offset.x)),
        field('offsetY', px(e.offset.y)),
        field('radius', px(e.radius)),
        field('spread', px(e.spread ?? 0)),
        field('color', e.color),
      ]
        .filter(Boolean)
        .join(' ');
    });
  if (!layers.length) throw new Error(`Effect style ${style.name} has no visible effects`);
  effectStyles.push({ figmaName: style.name, cssVar: cssVarName(style.name), value: layers.join(', '), ...(style.description ? { description: style.description } : {}) });
}
// Shadows read theme colours, and a custom property resolves its var()s where it's declared. So they're declared
// again on every themed element, or a [data-theme] subtree would keep the root theme's shadow colour.
// Figma's order is kept (sm, md, lg).
if (effectStyles.length) {
  files.push(
    write(
      'effects.css',
      `/*\n * GENERATED by scripts/build-tokens.mjs. Do not edit by hand.\n * Source: Figma file ${snapshot.source.fileKey}, effect styles\n * Exported: ${snapshot.source.exportedAt}\n */\n` +
        `:root,\n[data-theme] {\n${effectStyles.map((st) => `  ${st.cssVar}: ${st.value};`).join('\n')}\n}\n`,
    ),
  );
}

// Text styles -> one `font` shorthand value each, plus a class that applies the whole style:
// "Typography/Heading/H1" -> --keel-typography-heading-h1 (use as `font: var(--keel-typography-heading-h1)`)
// and .keel-typography-heading-h1. A field bound to a variable uses var(--keel-...); an unbound field uses its
// raw value. Text decoration, case and letter spacing aren't part of `font`, so only the class carries them.
// Paragraph spacing other than 0 is an error: it needs a deliberate mapping (margins) here first.
const TEXT_CASE = { ORIGINAL: null, UPPER: 'uppercase', LOWER: 'lowercase', TITLE: 'capitalize' };
const TEXT_DECORATION = { NONE: null, UNDERLINE: 'underline', STRIKETHROUGH: 'line-through' };
const definedVars = new Set(manifest.map((t) => t.cssVar).concat(effectStyles.map((e) => e.cssVar)));
const textStyles = [];
for (const style of snapshot.textStyles ?? []) {
  const where = `Text style ${style.name}`;
  const field = (key, raw) => {
    const bound = style.bound?.[key];
    if (!bound) return raw;
    if (!varNames.has(bound)) throw new Error(`${where} binds ${key} to ${bound}, which isn't in the snapshot`);
    return `var(${cssVarName(bound)})`;
  };
  const weight = fontWeight(style.fontStyle);
  if (!weight && !style.bound?.fontStyle) throw new Error(`${where} has an unknown font style "${style.fontStyle}"`);
  if (/italic/i.test(style.fontStyle)) throw new Error(`${where} is italic: add font-style to the text style mapping first`);
  const lh = style.lineHeight;
  const rawLineHeight = lh.unit === 'AUTO' ? 'normal' : lh.unit === 'PERCENT' ? String(tidy(lh.value / 100)) : `${tidy(lh.value)}px`;
  const value = `${field('fontStyle', String(weight))} ${field('fontSize', `${tidy(style.fontSize)}px`)}/${field('lineHeight', rawLineHeight)} ${field('fontFamily', fontStack(style.fontFamily))}`;
  if (!(style.textCase in TEXT_CASE)) throw new Error(`${where} has text case ${style.textCase}: add a CSS mapping for it first`);
  if (!(style.textDecoration in TEXT_DECORATION)) throw new Error(`${where} has text decoration ${style.textDecoration}: add a CSS mapping for it first`);
  if (style.paragraphSpacing) throw new Error(`${where} has paragraph spacing ${style.paragraphSpacing}: add a CSS mapping for it first`);
  const ls = style.letterSpacing;
  const letterSpacing = ls.value === 0 ? null : field('letterSpacing', ls.unit === 'PERCENT' ? `${tidy(ls.value / 100)}em` : `${tidy(ls.value)}px`);
  const cssVar = cssVarName(style.name);
  if (definedVars.has(cssVar)) throw new Error(`${where} becomes ${cssVar}, which is already a token's name`);
  textStyles.push({
    figmaName: style.name,
    cssVar,
    className: cssVar.slice(2),
    value,
    ...(TEXT_CASE[style.textCase] ? { textTransform: TEXT_CASE[style.textCase] } : {}),
    ...(TEXT_DECORATION[style.textDecoration] ? { textDecoration: TEXT_DECORATION[style.textDecoration] } : {}),
    ...(letterSpacing ? { letterSpacing } : {}),
    ...(style.description ? { description: style.description } : {}),
  });
}
if (textStyles.length) {
  const rule = (t) =>
    `.${t.className} {\n  font: var(${t.cssVar});\n` +
    (t.textTransform ? `  text-transform: ${t.textTransform};\n` : '') +
    (t.textDecoration ? `  text-decoration: ${t.textDecoration};\n` : '') +
    (t.letterSpacing ? `  letter-spacing: ${t.letterSpacing};\n` : '') +
    `}\n`;
  files.push(
    write(
      'text-styles.css',
      `/*\n * GENERATED by scripts/build-tokens.mjs. Do not edit by hand.\n * Source: Figma file ${snapshot.source.fileKey}, text styles\n * Exported: ${snapshot.source.exportedAt}\n *\n` +
        ` * Each Figma text style is a \`font\` value (font: var(--keel-typography-heading-h1)) and a class that applies\n * the whole style, including text decoration and case.\n */\n` +
        `:root {\n${textStyles.map((t) => `  ${t.cssVar}: ${t.value};`).join('\n')}\n}\n\n` +
        textStyles.map(rule).join('\n'),
    ),
  );
}

write(
  'index.css',
  `/* GENERATED by scripts/build-tokens.mjs. Do not edit by hand. */\n` +
    files.map((f) => `@import './${f}';`).join('\n') +
    '\n',
);

write(
  'tokens.ts',
  `// GENERATED by scripts/build-tokens.mjs. Do not edit by hand.\n\n` +
    `export type TokenValue = { value: string } | { alias: string; figmaAlias: string; opacity?: number }\n\n` +
    `export interface Token {\n  collection: string\n  figmaName: string\n  cssVar: string\n  type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN'\n  values: Record<string, TokenValue>\n}\n\n` +
    `export const themes = ${JSON.stringify(themes)} as const\nexport type Theme = (typeof themes)[number]\n\n` +
    `export const tokens: Token[] = ${JSON.stringify(manifest, null, 2)}\n\n` +
    `/** Figma effect styles (shadows), each as one CSS box-shadow value. */\n` +
    `export interface EffectStyle {\n  figmaName: string\n  cssVar: string\n  value: string\n  description?: string\n}\n\n` +
    `export const effectStyles: EffectStyle[] = ${JSON.stringify(effectStyles, null, 2)}\n\n` +
    `/** Figma text styles, each as one CSS \`font\` value and a class that applies the whole style. */\n` +
    `export interface TextStyle {\n  figmaName: string\n  cssVar: string\n  className: string\n  value: string\n  textTransform?: string\n  textDecoration?: string\n  letterSpacing?: string\n  description?: string\n}\n\n` +
    `export const textStyles: TextStyle[] = ${JSON.stringify(textStyles, null, 2)}\n`,
);

console.log(`Generated ${manifest.length} tokens, ${effectStyles.length} effect styles and ${textStyles.length} text styles, themes: ${themes.join(', ')}`);
console.log(files.map((f) => `  src/tokens/generated/${f}`).join('\n'));
