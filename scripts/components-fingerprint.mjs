// Order-independent fingerprint of the Figma component snapshot. The same algorithm runs inside
// Figma (scripts/figma/export-components.js), so equal fingerprints mean the snapshot in the repo
// exactly matches the components in the Figma file.
export function fingerprint(snapshot) {
  const lines = [];
  for (const c of snapshot.components) {
    lines.push(`${c.name}|${c.description ?? ''}|${(c.variants ?? []).join(';')}`);
    for (const p of c.properties)
      lines.push(
        `${c.name}.${p.name}|${p.type}|${JSON.stringify(p.default)}|${(p.options ?? []).join(';')}` +
          // A slot's limits (min..max items), so a changed limit changes the fingerprint.
          (p.type === 'SLOT' ? `|${p.min ?? ''}..${p.max ?? ''}` : ''),
      );
  }
  lines.sort();
  const s = lines.join('\n');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return { count: snapshot.components.length, hash: h.toString(16) };
}

// CLI: node scripts/components-fingerprint.mjs [path/to/components.json]
if (import.meta.url === `file://${process.argv[1]}`) {
  const { readFileSync } = await import('node:fs');
  const path = process.argv[2] ?? new URL('../src/components/figma/components.json', import.meta.url);
  console.log(JSON.stringify(fingerprint(JSON.parse(readFileSync(path, 'utf8')))));
}
