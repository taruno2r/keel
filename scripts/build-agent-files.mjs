// Adds the files agents need to the built Storybook, so an agent can learn Keel from the published
// site alone (https://taruno2r.github.io/keel/), without cloning the repo or running Storybook's MCP:
//
//   llms.txt                What Keel is, the rules for using it, and every component with a link
//   manifest.json           src/components/manifest.json: components, props, examples, icon names
//   AGENTS.md               The repo's instructions for agents
//   figma/components.json   The components as Figma has them
//   figma/mapping.json      How Figma properties map to code props
//
// Run it after `npm run build-storybook` (the Pages workflow does):
//
//   node scripts/build-agent-files.mjs [out-dir]     out-dir defaults to storybook-static
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, process.argv[2] ?? 'storybook-static');
const site = (process.env.KEEL_SITE_URL ?? 'https://taruno2r.github.io/keel/').replace(/\/?$/, '/');

const index = join(out, 'index.json');
if (!existsSync(index)) {
  console.error(`✗ ${out} has no Storybook build (index.json). Run \`npm run build-storybook\` first.`);
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(root, 'src/components/manifest.json'), 'utf8'));
const entries = Object.values(JSON.parse(readFileSync(index, 'utf8')).entries);

// Each component's Storybook docs page, from the built index, so the links are the real ones. Components sit in a
// group, like Components/Forms/TextField, so the group comes from the title too.
const docsPage = (name) => {
  const entry = entries.find((e) => e.type === 'docs' && /^Components\/(?:[^/]+\/)?[^/]+$/.test(e.title) && e.title.endsWith(`/${name}`));
  if (!entry) {
    console.error(`✗ No Storybook docs page for ${name} (Components/<group>/${name})`);
    process.exit(1);
  }
  const parts = entry.title.split('/');
  return { url: `${site}?path=/docs/${entry.id}`, group: parts.length === 3 ? parts[1] : 'Other' };
};

// The groups in Storybook's sidebar order (.storybook/preview.tsx), then any others alphabetically.
const GROUP_ORDER = ['Actions', 'Forms', 'Navigation', 'Feedback', 'Overlays', 'Content', 'Building blocks'];
const pages = manifest.components.map((c) => ({ c, ...docsPage(c.name) }));
const groups = [...new Set(pages.map((p) => p.group))].sort(
  (a, b) => (GROUP_ORDER.indexOf(a) + 1 || 99) - (GROUP_ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b),
);

const firstSentence = (text) => text.replace(/\s+/g, ' ').match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

const llms = `# Keel

> Keel is a React design system. Figma is the source of truth, and Storybook documents every component. Build UI
> only from the components listed here, with their props, and style layouts with Keel tokens (\`--keel-*\` CSS
> variables).

Rules for agents:

- Import components only from the package entry point: \`import { Button } from 'keel'\`.
- Use only these components and their props, and don't restyle them. If one can't do what you need, say so instead
  of working around it.
- A component that isn't listed here isn't built yet: don't invent it, say it's missing.
- Props typed \`IconName\` take one of the names in the manifest's \`iconNames\` list.
- Set text in Keel's text styles: \`font: var(--keel-typography-body-large)\` or the class \`.keel-typography-body-large\`.
  Headings h1 to h6 use Heading H1 to H6; for a heading that looks smaller than its level, add the class of the style
  it should look like (\`<h2 class="keel-typography-heading-h4">\`).

## Docs

- [Component manifest](${site}manifest.json): every component with its import, when to use it, its props (type,
  allowed values, default) and example code. Read this before building UI.
- [Instructions for agents](${site}AGENTS.md): the repo's AGENTS.md. Its file paths are relative to the repo; on this
  site the manifest is \`manifest.json\` and the Figma files are under \`figma/\`.
- [Storybook](${site}): live examples of every component and the token foundations.

## Components

Grouped by what they're for, as in Storybook's sidebar.

${groups
  .map((g) => `### ${g}\n\n${pages.filter((p) => p.group === g).map((p) => `- [${p.c.name}](${p.url}): ${firstSentence(p.c.description)}`).join('\n')}`)
  .join('\n\n')}

## Figma

- [Figma components](${site}figma/components.json): the components as Figma has them, with their properties, for
  building from a Figma design.
- [Figma to code mapping](${site}figma/mapping.json): how Figma properties map to code props (Figma's \`State\` is a
  browser state, \`Populated\` is the field's value, and so on).
`;

writeFileSync(join(out, 'llms.txt'), llms);
copyFileSync(join(root, 'src/components/manifest.json'), join(out, 'manifest.json'));
copyFileSync(join(root, 'AGENTS.md'), join(out, 'AGENTS.md'));
mkdirSync(join(out, 'figma'), { recursive: true });
copyFileSync(join(root, 'src/components/figma/components.json'), join(out, 'figma/components.json'));
copyFileSync(join(root, 'src/components/figma/mapping.json'), join(out, 'figma/mapping.json'));

console.log(`✓ Agent files written to ${out}: llms.txt (${manifest.components.length} components), manifest.json, AGENTS.md, figma/`);
