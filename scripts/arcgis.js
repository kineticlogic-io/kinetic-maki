// Builds dist-arcgis/kinetic-maki.stylx, an ArcGIS Pro style with every symbol in catalog.json.
// A .stylx file is an SQLite database whose ITEMS rows hold symbols as CIM JSON:
// https://github.com/Esri/cim-spec
import { mkdirSync, renameSync, rmSync } from 'node:fs'
import { basename } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { elementsOf, readCatalog, readSvg, ROOT } from './catalog.js'
import { rings } from './geometry.js'

const SETS = {
  crisis: 'Crisis and conflict', motion: 'Motion events', aircraft: 'Aircraft', vehicles: 'Vehicles', ships: 'Ships', faa: 'FAA charting', weather: 'Aviation weather', noaa: 'NOAA nautical chart',
}
/** Points per drawing unit. Aircraft share one scale, and so do vehicles and ships, so their relative sizes show. */
const SCALE = { aircraft: 2 / 3, vehicles: 3.9, ships: 0.15 }
const SIZE = 18 // points, for symbols on the 15 x 15 grid
const BADGE = { color: '#1f4e79', ink: '#ffffff' }
/** The sets drawn on a badge, as the guide draws it, in symbol sizes. Motion events sit on a circle. */
const BADGES = { crisis: { pad: 0.17, radius: 0.24 }, motion: { pad: 0.28, radius: 0.78 } }

const rgb = hex => {
  const full = hex.length === 4 ? [...hex.slice(1)].map(c => c + c).join('') : hex.slice(1)
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16)).concat(255)
}

/** One symbol layer: shapes of one color. Its name lets Pro set its color, and lets attributes drive it. */
const layer = (name, shapes, color, frame, size, colorLocked) => ({
  type: 'CIMVectorMarker', enable: true, ...(colorLocked && { colorLocked }), name, primitiveName: name,
  anchorPointUnits: 'Relative', dominantSizeAxis3D: 'Y', size, billboardMode3D: 'FaceNearPlane', frame,
  markerGraphics: shapes.map(r => ({
    type: 'CIMMarkerGraphic', geometry: { rings: r },
    symbol: {
      type: 'CIMPolygonSymbol', angleAlignment: 'Map',
      symbolLayers: [{ type: 'CIMSolidFill', enable: true, ...(colorLocked && { colorLocked }), primitiveName: name, color: rgb(color) }],
    },
  })),
  scaleSymbolsProportionally: true, respectFrame: true,
})

/** CIM draws the first layer on top, SVG the last. */
const point = layers => ({ type: 'CIMPointSymbol', symbolLayers: layers.toReversed(), haloSize: 1, scaleX: 1, angleAlignment: 'Display' })

/** The style items for one catalog entry. */
export function itemsOf(entry) {
  const svg = readSvg(entry.file)
  const [, width, height] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg).map(Number)
  const drawn = elementsOf(svg).map(e => ({ ...e, rings: rings(e.d, e.evenodd, height) }))
  const outlined = drawn.some(e => e.id === 'outline')
  const size = Number((height * (SCALE[entry.collection] ?? SIZE / 15)).toFixed(2))
  const frame = { xmin: 0, ymin: 0, xmax: width, ymax: height }

  // Neighbouring shapes of one color are one layer. The outline is always its own.
  const parts = []
  for (const e of drawn) {
    const color = e.fill || '#000000', last = parts.at(-1), outline = e.id === 'outline'
    if (last && !outline && !last.outline && last.color === color) last.shapes.push(e.rings)
    else parts.push({ color, outline, shapes: [e.rings] })
  }
  const bodies = parts.filter(p => !p.outline).length
  let n = 0
  const layers = parts.map(p => {
    const name = p.outline ? 'outline' : bodies > 1 ? `fill ${++n}` : 'fill'
    // Pro's one-click color skips locked layers, so it changes the fill and leaves the outline.
    return layer(name, p.shapes, p.color, frame, size, p.outline)
  })

  const set = SETS[entry.collection] ?? entry.collection
  const id = `${entry.collection}/${basename(entry.file, '.svg')}`
  const item = {
    key: id, name: entry.label, category: `${set}: ${entry.group}`,
    tags: [...new Set([set, entry.group, ...entry.tags, ...(outlined ? ['outline'] : [])])].join(';'), symbol: point(layers),
  }
  const shape = BADGES[entry.collection]
  if (!shape || drawn.some(e => e.fill)) return [item]

  const pad = shape.pad * height, r = shape.radius * height, w = width + pad, h = height + pad
  const square = `M${r - pad} ${-pad}H${w - r}A${r} ${r} 0 0 1 ${w} ${r - pad}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${r - pad}A${r} ${r} 0 0 1 ${-pad} ${h - r}V${r - pad}A${r} ${r} 0 0 1 ${r - pad} ${-pad}Z`
  const wide = { xmin: -pad, ymin: -pad, xmax: w, ymax: h }
  const badgeSize = Number((size * (h + pad) / height).toFixed(2))
  const badge = point([
    layer('badge', [rings(square, false, height)], BADGE.color, wide, badgeSize, false),
    layer('symbol', drawn.map(e => e.rings), BADGE.ink, wide, badgeSize, true),
  ])
  return [{ ...item, key: `${id}/badge`, category: `${set}, blue badge: ${entry.group}`, tags: `${item.tags};badge`, symbol: badge }, item]
}

// The tables and settings of a style saved by ArcGIS Pro 3.2.
const SCHEMA = `
CREATE TABLE ITEMS (ID INTEGER PRIMARY KEY, CLASS INTEGER, CATEGORY TEXT, NAME TEXT, TAGS TEXT, CONTENT TEXT, KEY TEXT UNIQUE);
CREATE INDEX ITEMS_ID ON ITEMS (ID);
CREATE INDEX ITEMS_CLASS ON ITEMS (CLASS);
CREATE INDEX ITEMS_KEY ON ITEMS (KEY);
CREATE TABLE CLASSES (ID INTEGER PRIMARY KEY, NAME TEXT);
CREATE INDEX CLASSES_ID ON CLASSES (ID);
CREATE TABLE meta (key TEXT, value TEXT);
CREATE TABLE BINARY_CLASSES (ID INTEGER PRIMARY KEY, NAME TEXT);
CREATE INDEX BINARY_CLASSES_ID ON BINARY_CLASSES (ID);
CREATE TABLE BINARIES (ID INTEGER PRIMARY KEY, MD5 STRING UNIQUE, CLASS INTEGER, CONTENT BLOB);
CREATE INDEX BINARIES_ID ON BINARIES (ID);
CREATE INDEX BINARIES_MD5 ON BINARIES (MD5);
CREATE INDEX BINARIES_CLASS ON BINARIES (CLASS);
CREATE TABLE STYLE_ITEM_BINARY_REFERENCES (ID INTEGER PRIMARY KEY, ITEMS_ID INTEGER NOT NULL, BINARIES_ID INTEGER NOT NULL, FOREIGN KEY(ITEMS_ID) REFERENCES ITEMS(ID), FOREIGN KEY(BINARIES_ID) REFERENCES BINARIES(ID), UNIQUE(ITEMS_ID, BINARIES_ID));
`
const CLASSES = ['Color', 'Color Scheme', 'Point Symbol', 'Line Symbol', 'Polygon Symbol', 'Text Symbol', 'North Arrow', 'Scale Bar',
  'Standard Label Placement', 'Maplex Label Placement', 'Grid', 'Mesh Symbol', 'Legend', 'Table Frame', 'Map Surround']
const POINT_SYMBOL = 3
const META = {
  version: '1.0', cim_version: '3.2.0', build: '49706', content: 'json', forceRGB: 'true', vectorizeCM: 'true', densifyCurves: 'true',
  colorModel: 'RGB', RGBColorProfile: 'sRGB IEC61966-2-1 noBPC', CMYKColorProfile: 'U.S. Web Coated (SWOP) v2', readonly: 'false',
}

const folder = `${ROOT}dist-arcgis`, file = `${folder}/kinetic-maki.stylx`
mkdirSync(folder, { recursive: true })
rmSync(`${file}.tmp`, { force: true })
const db = new DatabaseSync(`${file}.tmp`)
db.exec(`BEGIN;${SCHEMA}`)
const add = (table, columns) => db.prepare(`INSERT INTO ${table} (${columns}) VALUES (${columns.split(',').map(() => '?')})`)
const addClass = add('CLASSES', 'ID,NAME'), addMeta = add('meta', 'key,value'), addItem = add('ITEMS', 'CLASS,CATEGORY,NAME,TAGS,CONTENT,KEY')
CLASSES.forEach((name, i) => addClass.run(i + 1, name))
for (const [key, value] of Object.entries(META)) addMeta.run(key, value)
add('BINARY_CLASSES', 'ID,NAME').run(1, 'GLB')
const catalog = readCatalog(), items = catalog.flatMap(itemsOf)
for (const i of items) addItem.run(POINT_SYMBOL, i.category, i.name, i.tags, JSON.stringify(i.symbol), i.key)
db.exec('COMMIT')
db.close()
renameSync(`${file}.tmp`, file)
console.log(`${file.slice(ROOT.length)}: ${items.length} items from ${catalog.length} symbols`)
