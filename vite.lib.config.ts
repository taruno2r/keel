import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Library build of the published package (@taruno2r/keel): `npm run build:lib`.
// Outputs dist-lib/index.js (ES modules) and dist-lib/style.css (tokens, base styles and every component's CSS);
// types come from `tsc -p tsconfig.lib.json`. React is a peer dependency, so it isn't bundled.
// The demo app keeps its own build (`npm run build`, vite.config.ts).
export default defineConfig({
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    sourcemap: true,
    // One CSS file for the whole package, imported once by the consumer.
    cssCodeSplit: false,
    lib: {
      entry: 'src/lib.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'],
    },
  },
})
