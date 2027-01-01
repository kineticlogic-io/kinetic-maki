// Builds the guide for GitHub Pages from docs/src/ into docs/: npm run docs
//
// docs/*.html and docs/assets/ are generated. Edit docs/src/ and rebuild.
import { readdirSync, readFileSync, rmSync } from 'node:fs'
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
const DOCS = `${ROOT}docs`
const pages = readdirSync(`${DOCS}/src`).filter(f => f.endsWith('.html'))

/** docs/ also holds the sources, so only the previous build is cleared. */
const clean = {
  name: 'clean-docs', apply: 'build',
  buildStart() {
    rmSync(`${DOCS}/assets`, { recursive: true, force: true })
    for (const f of pages) rmSync(`${DOCS}/${f}`, { force: true })
  },
}

// `--mode preview` builds the whole guide into one HTML file whose pages are reached by hash.
export default defineConfig(({ mode }) => ({
  root: `${DOCS}/src`,
  plugins: [symbols, theme, ...(mode === 'preview' ? [] : [clean])],
  define: { __VERSION__: JSON.stringify(version) },
  esbuild: { jsx: 'automatic' },
  base: './',
  build: {
    outDir: mode === 'preview' ? `${ROOT}dist-preview` : DOCS, emptyOutDir: mode === 'preview', chunkSizeWarningLimit: 4000, assetsInlineLimit: 0,
    rollupOptions: {
      input: (mode === 'preview' ? ['index.html'] : pages).map(f => `${DOCS}/src/${f}`),
      onwarn(w, warn) { if (w.code !== 'MODULE_LEVEL_DIRECTIVE') warn(w) },
    },
  },
}))
