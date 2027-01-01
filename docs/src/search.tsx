// Ctrl/⌘K search over every page, section and symbol: names first, then symbols whose group or tags match.
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { TbSearch } from 'react-icons/tb'
import { Button, Modal, SearchInput } from '@kineticlogic/staresdk'
import { collectionOf, SYMBOLS } from './data'
import { hrefOf as linkTo, PAGES, symbolAnchor } from './pages'

const MAX_RESULTS = 12
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

interface Entry { page: string; pageTitle: string; id?: string; title: string; summary: string }

const ENTRIES: Entry[] = [
  ...PAGES.map(p => ({ page: p.id, pageTitle: 'Page', title: p.title, summary: '' })),
  ...PAGES.flatMap(p => p.sections.map(s => ({ page: p.id, pageTitle: p.title, id: s.id, title: s.title, summary: '' }))),
  ...SYMBOLS.map(s => ({ page: collectionOf(s)?.page ?? '', pageTitle: collectionOf(s)?.title ?? '', id: symbolAnchor(s.id), title: s.label, summary: `${s.group} ${s.tags}`.trim() })),
]

function rank(query: string): Entry[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const scored: { s: Entry; score: number }[] = []
  for (const s of ENTRIES) {
    const title = s.title.toLowerCase()
    const score = title.startsWith(q) ? 0 : title.includes(q) ? 1 : s.summary.toLowerCase().includes(q) ? 2 : -1
    if (score >= 0) scored.push({ s, score })
  }
  return scored.sort((a, b) => a.score - b.score).slice(0, MAX_RESULTS).map(x => x.s)
}

const hrefOf = (s: Entry) => linkTo(s.page, s.id)

function SearchDialog({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const results = useMemo(() => rank(query), [query])
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive(a => (results.length ? (a + step + results.length) % results.length : 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      location.href = hrefOf(results[active])
      onClose()
    }
  }
  return (
    <Modal title="Search the guide" onClose={onClose} width={600} resizable={false}>
      <div className="search" onKeyDown={onKeyDown}>
        <SearchInput aria-label="Search the guide" placeholder="Symbol name or topic" value={query} autoFocus
          onChange={q => { setQuery(q); setActive(0) }} />
        {query.trim() && (results.length ? (
          <ul className="search-results" role="listbox" aria-label="Results">
            {results.map((s, i) => (
              <li key={`${s.page}#${s.id ?? ''}`} role="option" aria-selected={i === active}>
                <a href={hrefOf(s)} onClick={onClose} onMouseEnter={() => setActive(i)}>
                  <span className="search-title">{s.title}</span>
                  <span className="search-page">{s.pageTitle}</span>
                  
                </a>
              </li>
            ))}
          </ul>
        ) : <p className="search-empty">Nothing in the guide matches “{query.trim()}”.</p>)}
      </div>
    </Modal>
  )
}

/** The header's search button, and the Ctrl/⌘K shortcut that opens the same dialog. */
export function Search() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(o => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <>
      <Button variant="secondary" size="sm" icon={<TbSearch />} onClick={() => setOpen(true)} aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}>
        <span className="search-trigger-label">Search</span>
        <kbd className="search-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
      </Button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}
