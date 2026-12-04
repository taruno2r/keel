// Prints scripts/figma/export-components.js with the names of the coded components filled in (from
// src/components/manifest.json), ready to pass verbatim as the `code` of one `use_figma` call. That
// way the Figma export only includes components that are built in code.
//
//   npm run -s components:export
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const names = JSON.parse(readFileSync(join(root, 'src/components/manifest.json'), 'utf8')).components.map((c) => c.name);
const script = readFileSync(join(root, 'scripts/figma/export-components.js'), 'utf8');
const marker = '/*CODE_COMPONENTS*/ null';
if (!script.includes(marker)) throw new Error(`scripts/figma/export-components.js has no ${marker} to fill in`);
process.stdout.write(script.replace(marker, JSON.stringify(names)));
