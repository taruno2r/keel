// Part of `npm run build:lib`. Removes side-effect CSS imports (`import './Button.css';`) from the package's
// type declarations in dist-lib/types. TypeScript keeps them in some .d.ts files, but the CSS isn't there (it's
// bundled into dist-lib/style.css), so a consumer's TypeScript could fail to resolve them.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../dist-lib/types', import.meta.url).pathname
const cssImport = /^import ['"][^'"]+\.css['"];\r?\n/gm
let changed = 0

const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path)
    else if (name.endsWith('.d.ts')) {
      const text = readFileSync(path, 'utf8')
      const next = text.replace(cssImport, '')
      if (next !== text) {
        writeFileSync(path, next)
        changed++
      }
    }
  }
}

walk(root)
console.log(`✓ Removed CSS imports from ${changed} type declaration file${changed === 1 ? '' : 's'}`)

// Types for `import '@taruno2r/keel/style.css'`, so a consumer's TypeScript accepts the import even when its
// project doesn't declare `*.css` modules (Vite and Astro projects usually do).
writeFileSync(new URL('../dist-lib/style.css.d.ts', import.meta.url), '// The package\'s CSS: tokens, base styles and every component.\nexport {}\n')
console.log('✓ Wrote dist-lib/style.css.d.ts')
