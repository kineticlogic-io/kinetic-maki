// Checks that catalog.json and symbols/ agree and that every symbol is a usable SVG.
import { readdirSync, readFileSync } from 'node:fs'
import { pathsOf, readCatalog, readSvg, ROOT } from './catalog.js'

const problems = []
const notices = readFileSync(`${ROOT}NOTICES.md`, 'utf8')
const catalog = readCatalog()
const listed = new Set(catalog.map(s => s.file))
const present = readdirSync(`${ROOT}symbols`, { recursive: true, withFileTypes: true })
  .filter(e => e.isFile())
  .map(e => `${e.parentPath}/${e.name}`.replaceAll('\\', '/').slice(ROOT.length))

if (listed.size !== catalog.length) problems.push('catalog.json lists a file twice')
for (const file of present) if (!listed.has(file)) problems.push(`${file}: not in catalog.json`)
for (const s of catalog) {
  if (!present.includes(s.file)) { problems.push(`${s.file}: listed but missing`); continue }
  if (!/^symbols\/[a-z_]+\/[a-z0-9_]+\.svg$/.test(s.file)) problems.push(`${s.file}: use lower-case names with underscores`)
  for (const key of ['label', 'collection', 'group', 'source']) if (!s[key]) problems.push(`${s.file}: no ${key}`)
  if (/Savage/.test(s.source) !== notices.includes(`- \`${s.file}\``)) problems.push(`${s.file}: its source and the Savage list in NOTICES.md disagree`)
  const svg = readSvg(s.file)
  if (!/<svg\b[^>]*\sviewBox="0 0 [\d.]+ [\d.]+"/.test(svg)) problems.push(`${s.file}: no viewBox from 0 0`)
  if (/<(script|image|foreignObject)\b/.test(svg)) problems.push(`${s.file}: only shapes are allowed`)
  const paths = pathsOf(svg)
  if (!paths.length || paths.some(([, d]) => !d)) problems.push(`${s.file}: no path data`)
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`${catalog.length} symbols checked`)
