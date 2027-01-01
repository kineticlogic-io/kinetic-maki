// The guide's pages, in reading order. The side menu, the previous/next links and search follow it.
import { COLLECTIONS, groupsOf, slug, SYMBOLS } from './data'

export interface Section { id: string; title: string }
export interface GuidePage { id: string; title: string; group?: string; sections: Section[] }

const symbolPages: GuidePage[] = COLLECTIONS.map(c => ({
  id: c.page, title: c.title, group: 'Symbols',
  sections: groupsOf(c.id).map(([g]) => ({ id: slug(c.id, g), title: g })),
}))

export const PAGES: GuidePage[] = [
  { id: 'index', title: 'Overview', sections: [{ id: 'start-here', title: 'Start here' }, { id: 'symbol-sets', title: 'Symbols' }, { id: 'at-a-glance', title: 'At a glance' }] },
  { id: 'getting-started', title: 'Getting started', sections: [
    { id: 'get-a-symbol', title: 'Get a symbol' }, { id: 'put-it-on-a-map', title: 'Put it on a map' },
    { id: 'turn-symbols', title: 'Turn symbols to their heading' }, { id: 'arcgis', title: 'Use them in ArcGIS Pro' }, { id: 'backgrounds', title: 'Backgrounds' }] },
  ...symbolPages,
  { id: 'sources-and-license', title: 'Sources and license', sections: [
    { id: 'documents', title: 'Documents' }, { id: 'choices', title: 'Choices the sources leave open' }, { id: 'license', title: 'License' }, { id: 'notices', title: 'Notices' }, { id: 'share', title: 'Share your project' }] },
]

export const symbolAnchor = (id: string) => id.replace(/_/g, '-')

const pageOfSection = new Map(PAGES.flatMap(p => p.sections.map(s => [s.id, p] as const)))
const pageOfSymbol = new Map(SYMBOLS.map(s => [symbolAnchor(s.id), PAGES.find(p => p.id === COLLECTIONS.find(c => c.id === s.coll)?.page)] as const))

/** True in the one-file preview build, where pages are reached by hash instead of by file. */
const ONE_FILE = import.meta.env.MODE === 'preview'

/** The page an address shows. */
export function pageAt(loc: Location): GuidePage {
  const first = PAGES[0] as GuidePage
  if (ONE_FILE) {
    const hash = loc.hash.slice(1)
    return PAGES.find(p => p.id === hash) ?? pageOfSection.get(hash) ?? pageOfSymbol.get(hash) ?? first
  }
  const file = loc.pathname.split('/').pop()?.replace(/\.html$/, '') || 'index'
  return PAGES.find(p => p.id === file) ?? first
}

/** A link to a page, or to a section or symbol on it. */
export function hrefOf(page: string, anchor?: string): string {
  if (ONE_FILE) return `#${anchor ?? page}`
  return `./${page}.html${anchor ? `#${anchor}` : ''}`
}
