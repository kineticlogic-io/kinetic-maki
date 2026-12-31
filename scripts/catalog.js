// Reads catalog.json and the SVG files it lists.
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = fileURLToPath(new URL('..', import.meta.url))

export const readCatalog = () => JSON.parse(readFileSync(`${ROOT}catalog.json`, 'utf8'))
export const readSvg = file => readFileSync(ROOT + file, 'utf8')

/** The path elements of an SVG. Outlined symbols draw the outline first, as the path with id "outline". */
export const elementsOf = svg => [...svg.matchAll(/<path\b[^>]*>/g)].map(([tag]) => ({
  id: /\sid="([^"]*)"/.exec(tag)?.[1] ?? '',
  fill: /\sfill="(#[0-9a-fA-F]+)"/.exec(tag)?.[1] ?? '',
  d: /\sd="([^"]*)"/.exec(tag)?.[1] ?? '',
  evenodd: tag.includes('evenodd'),
}))

/** The drawn paths of an SVG, as [fill or '', path data, uses the even-odd rule]. */
export const pathsOf = svg => elementsOf(svg).map(e => [e.fill, e.d, e.evenodd])

/** Every symbol, in the shape the site draws. */
export function siteSymbols() {
  return readCatalog().map(s => {
    const name = basename(s.file, '.svg')
    const svg = readSvg(s.file)
    return {
      id: `${s.collection}-${name}`, name, label: s.label, coll: s.collection, group: s.group,
      cite: s.source === 'Original design' ? '' : s.source, tags: s.tags.join(' '), file: s.file,
      box: Number(/viewBox="0 0 ([\d.]+) /.exec(svg)[1]), paths: pathsOf(svg),
    }
  })
}
