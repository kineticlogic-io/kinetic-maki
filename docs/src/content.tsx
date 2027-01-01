// What each page of the guide says. Symbol pages are drawn from the catalog.
import type { ReactNode } from 'react'
import NOTICES from '../../NOTICES.md?raw'
import { COLLECTIONS, groupsOf, slug, SYMBOLS, type MapSymbol } from './data'
import { hrefOf, PAGES, symbolAnchor } from './pages'
import { listSize, PX_PER_METRE, Sym } from './Sym'

const REPO = 'https://github.com/kineticlogic-io/kinetic-maki'

interface Selection { selected: MapSymbol | null; onSelect: (s: MapSymbol) => void }

/** A section heading, titled as the side menu lists it. */
function H2({ id }: { id: string }) {
  const title = PAGES.flatMap(p => p.sections).find(s => s.id === id)?.title
  return <h2 id={id} className="guide-heading">{title}</h2>
}

/** The row of symbols at the top of the overview. media/overview.png in the README shows the same ones. */
const SHOWCASE = [
  'conflict_security/explosion', 'humanitarian/refugee_camp', 'emergency_medical/hospital', 'humanitarian/aid_delivery', 'aircraft/boeing_737', 'vehicles/tank_m1', 'vehicles/fire_engine_side',
  'ships/container_ship_side', 'ships/arleigh_burke_side', 'faa_charting/heliport_towered', 'aviation_weather/tropical_storm', 'noaa_nautical_chart/anchorage',
]

function Overview() {
  return (
    <>
      <h1>Map symbols anyone can read</h1>
      <p className="lede">Point symbols for intelligence reports, conflict tracking and humanitarian monitoring, made for decision
        makers who may not know military symbology.</p>
      <div className="showcase">
        {SHOWCASE.map(file => SYMBOLS.find(s => s.file === `symbols/${file}.svg`)).map(s => s && <Sym key={s.id} s={s} size={PX_PER_METRE[s.coll] ? 64 : 54} />)}
      </div>
      <H2 id="start-here" />
      <div className="cards">
        <a className="card" href={hrefOf('getting-started')}><strong>Getting started</strong><span>Copy a symbol, put it on a web map and turn it to its heading.</span></a>
        <a className="card" href={hrefOf('getting-started', 'arcgis')}><strong>ArcGIS Pro</strong><span>Add every symbol at once with the style file.</span></a>
        <a className="card" href={hrefOf('sources-and-license')}><strong>Sources and license</strong><span>Where each symbol comes from, and what you may do with it.</span></a>
      </div>
      <H2 id="symbol-sets" />
      <div className="cards">
        {COLLECTIONS.map(c => (
          <a key={c.id} className="card" href={hrefOf(c.page)}>
            <span className="samples">{c.samples.map(n => SYMBOLS.find(s => s.coll === c.id && s.name === n)).map(s => s && <Sym key={s.id} s={s} size={PX_PER_METRE[c.id] ? 38 : 34} />)}</span>
            <strong>{c.title}</strong><span>{c.card}</span>
          </a>
        ))}
      </div>
      <H2 id="at-a-glance" />
      <div className="table-wrap"><table><tbody>
        <tr><td>Symbols</td><td>{SYMBOLS.length} point symbols: {COLLECTIONS.map(c => `${SYMBOLS.filter(s => s.coll === c.id).length} ${c.title.replace(/^[A-Z](?=[a-z])/, l => l.toLowerCase())}`).join(', ')}</td></tr>
        <tr><td>Format</td><td>SVG. Crisis, motion event and chart symbols use a 15 by 15 grid, and aircraft, vehicles and ships are drawn in metres</td></tr>
        <tr><td>Works with</td><td>MapLibre GL, Leaflet, deck.gl, ArcGIS Pro and anything else that shows SVG images</td></tr>
        <tr><td>License</td><td>CC0 1.0: free to use, change and share. A few symbols need <a href={hrefOf('sources-and-license', 'notices')}>a notice kept with them</a></td></tr>
      </tbody></table></div>
    </>
  )
}

const ADD_IMAGE = `const image = new Image(48, 48)
image.onload = () => {
  map.addImage('hospital', image, { pixelRatio: 2 })
  map.addLayer({
    id: 'hospitals',
    type: 'symbol',
    source: 'hospitals',
    layout: { 'icon-image': 'hospital' },
  })
}
image.src = '/symbols/emergency_medical/hospital.svg'`

const ROTATE = `layout: {
  'icon-image': 'boeing_737',
  'icon-rotate': ['get', 'heading'],
  'icon-rotation-alignment': 'map',
}`

function GettingStarted() {
  return (
    <>
      <h1>Getting started</h1>
      <p className="lede">Every symbol is a small SVG file that you can use anywhere, with no library to install.</p>
      <H2 id="get-a-symbol" />
      <p>Open a symbol on any of the symbol pages and choose <b>Copy SVG</b>, or take the files from the <code>symbols</code> folder
        of the <a href={REPO}>repository</a>. The file name is the symbol’s name, such as <code>hospital.svg</code>.</p>
      <H2 id="put-it-on-a-map" />
      <p>In MapLibre GL JS, load the SVG as an image after the map’s <code>load</code> event, then use it in a symbol layer.
        This example expects a GeoJSON source named <code>hospitals</code>.</p>
      <pre><code>{ADD_IMAGE}</code></pre>
      <H2 id="turn-symbols" />
      <p>Aircraft, vehicles and ships seen from above point north, so a heading in degrees turns them the right way. Balloons, and vehicles and ships
        whose name ends in <code>_side</code>, are drawn from the side and should stay upright.</p>
      <pre><code>{ROTATE}</code></pre>
      <H2 id="arcgis" />
      <p>Each <a href={`${REPO}/releases`}>release</a> has a <code>kinetic-maki.stylx</code> file for ArcGIS Pro 3.2 or later. In Pro, choose
        <b>Insert &gt; Styles &gt; Add &gt; Add Style</b> and pick the file. The symbols then appear in the Symbology gallery.</p>
      <H2 id="badge" />
      <p>Crisis and conflict files hold only the shape, in black. This guide shows them in white on a rounded <code>#1f4e79</code> square,
        which keeps them clear on any base map. Motion events sit on a circle of the same color instead. Add the shape in your own style if you want the same look.</p>
    </>
  )
}

function SymbolPage({ id, selected, onSelect }: { id: string } & Selection) {
  const c = COLLECTIONS.find(x => x.id === id)
  if (!c) return null
  return (
    <>
      <h1>{c.title}</h1>
      <p className="lede">{c.text}{c.source ? <> Source: <a href={c.source.href} target="_blank" rel="noreferrer">{c.source.label}</a>.</> : null}</p>
      {groupsOf(c.id).map(([g, list]) => (
        <section key={g}>
          <H2 id={slug(c.id, g)} />
          <div className={PX_PER_METRE[id] ? 'grid grid--outlined' : 'grid'}>
            {list.map(s => (
              <button key={s.id} id={symbolAnchor(s.id)} type="button" className="tile" aria-pressed={selected?.id === s.id} onClick={() => onSelect(s)}>
                <Sym s={s} size={listSize(s)} /><span>{s.label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

/** The credits in NOTICES.md, which also holds the license text. */
function Notices() {
  const names = [...new Set(SYMBOLS.filter(s => /Savage/.test(s.cite)).map(s => s.label.replace(/, side$/, '')))]
  return (
    <>
      <p><b>Savage model library.</b> {names.join(', ')}. <a href={`${REPO}/blob/main/NOTICES.md`}>NOTICES.md</a> lists the exact files.</p>
      <pre><code>{NOTICES.match(/```text\n([\s\S]*?)\n```/)?.[1]}</code></pre>
      <p><b>Shahed-136 drawing.</b> A simplified version of <a href="https://commons.wikimedia.org/wiki/File:Shahed-136-335-250draw.svg">Shahed-136-335-250draw.svg</a> by Alexpl, used under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We reduced it to an outline and a solid shape. Alexpl does not endorse this project.</p>
    </>
  )
}

function Sources() {
  return (
    <>
      <h1>Sources and license</h1>
      <p className="lede">Chart symbols are redrawn from public U.S. government publications. Open any symbol to see the page or figure it comes from.</p>
      <H2 id="documents" />
      <div className="table-wrap"><table>
        <thead><tr><th>Set</th><th>Documents</th></tr></thead>
        <tbody>
          <tr><td>Crisis and conflict</td><td>Original designs</td></tr>
          <tr><td>Aircraft</td><td>Top-view drawings and published dimensions from manufacturers, NASA Dryden and US Army TC 3-01.80</td></tr>
          <tr><td>Vehicles</td><td>Published dimensions, manufacturer and US Army manual drawings, the Worldwide Equipment Guide, and the Naval Postgraduate School’s Savage model library</td></tr>
          <tr><td>Ships</td><td>US Office of Naval Intelligence recognition guides, US Navy photos and plans, the Savage model library, and published satellite photos, drawings and dimensions</td></tr>
          <tr><td>FAA charting</td><td><a href="https://www.faa.gov/air_traffic/flight_info/aeronav/iac/media/IAC2/IAC-2-21OCT2026-complete.pdf">IAC 2 charting specifications, 21 October 2026</a>, and the <a href="https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf">Aeronautical Chart Users’ Guide, 9 July 2026</a></td></tr>
          <tr><td>Aviation weather</td><td><a href="https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf">Aviation Weather Handbook, FAA-H-8083-28B</a>, and FAA AC 00-45H for the dust storm symbol</td></tr>
          <tr><td>NOAA nautical chart</td><td><a href="https://nauticalcharts.noaa.gov/publications/us-chart-1.html">U.S. Chart No. 1, 13th edition</a></td></tr>
        </tbody>
      </table></div>
      <H2 id="choices" />
      <ul>
        <li><b>FAA colors.</b> The specification names blue and magenta without exact values, so they were sampled from its own figures.</li>
        <li><b>Weather colors.</b> The handbook says these colors are not standardized, so they follow its pictures.</li>
        <li><b>Aircraft proportions.</b> Bodies and wings are slightly wider than life, and small aircraft and drones are enlarged.</li>
        <li><b>Ship proportions.</b> Ships are drawn longer than life, wider and taller still, and smaller ships are enlarged the most. Each symbol’s source gives the figure for its length.</li>
        <li><b>Vehicle details.</b> Parts that no drawing shows are judged by eye, and some, such as guns and light bars, are enlarged. Each symbol’s source says which.</li>
      </ul>
      <H2 id="license" />
      <p>The symbols are released under <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>. You can use, change and share them for any purpose, with no attribution, except for the few listed under Notices.</p>
      <p>Do not recolor the medical crosses to red on white. The red cross, red crescent and red crystal are protected by the Geneva Conventions and national laws.</p>
      <H2 id="notices" />
      <p>These symbols were drawn from models or drawings with their own terms. They are free to use for any purpose, but keep their notice when you share them.</p>
      <Notices />
      <H2 id="share" />
      <p>Do you use these symbols? <a href={`${REPO}/issues`}>Tell us about your project</a> and we will be happy to feature it.</p>
    </>
  )
}

/** The content of a page. */
export function contentOf(page: string, selection: Selection): ReactNode {
  if (page === 'index') return <Overview />
  if (page === 'getting-started') return <GettingStarted />
  if (page === 'sources-and-license') return <Sources />
  return <SymbolPage id={COLLECTIONS.find(c => c.page === page)?.id ?? ''} {...selection} />
}
