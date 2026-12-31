import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { ROOT, siteSymbols } from '../scripts/catalog.js'

const ID = 'virtual:symbols'
/** Serves the symbols to the pages from catalog.json and the SVG files. */
const symbols = {
  name: 'symbols',
  resolveId: id => (id === ID ? `\0${ID}` : null),
  load: id => (id === `\0${ID}` ? `export default ${JSON.stringify(siteSymbols())}` : null),
}

/** Paints the reader's theme before first render: their saved choice, else their system setting. */
const THEME = `(function () {
  var t = null
  try { t = localStorage.getItem('theme') } catch (e) {}
  if (t !== 'dark' && t !== 'light') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  document.documentElement.dataset.theme = t
})()`
const theme = { name: 'theme', transformIndexHtml: () => [{ tag: 'script', children: THEME, injectTo: 'head' }] }

const { version } = JSON.parse(readFileSync(`${ROOT}package.json`, 'utf8'))
const pages = readdirSync(`${ROOT}site`).filter(f => f.endsWith('.html'))

// `--mode preview` builds the whole guide into one HTML file whose pages are reached by hash.
export default defineConfig(({ mode }) => ({
  plugins: [symbols, theme],
  define: { __VERSION__: JSON.stringify(version) },
  esbuild: { jsx: 'automatic' },
  base: './',
  build: {
    outDir: mode === 'preview' ? 'dist-preview' : 'dist', emptyOutDir: true, chunkSizeWarningLimit: 4000, assetsInlineLimit: 0,
    rollupOptions: {
      input: (mode === 'preview' ? ['index.html'] : pages).map(f => `${ROOT}site/${f}`),
      onwarn(w, warn) { if (w.code !== 'MODULE_LEVEL_DIRECTIVE') warn(w) },
    },
  },
}))
