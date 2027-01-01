// The kinetic-maki guide, in the layout of Kinetic Logic's other symbol guides and stareSDK's colours.
import '@kineticlogic/staresdk/styles.css'
import '@fontsource/montserrat/latin-400.css'
import '@fontsource/montserrat/latin-500.css'
import '@fontsource/montserrat/latin-600.css'
import '@fontsource/montserrat/latin-700.css'
import '@fontsource/oswald/latin-500.css'
import './site.css'
import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { TbList, TbMoon, TbSun } from 'react-icons/tb'
import { Button, DockProvider, SideNav, ThemeProvider, ToastProvider, useTheme } from '@kineticlogic/staresdk'
import { contentOf } from './content'
import { SYMBOLS, type MapSymbol } from './data'
import { Detail } from './Detail'
import { hrefOf, pageAt, PAGES, symbolAnchor, type GuidePage } from './pages'
import { Search } from './search'

/** Follows the system setting until the reader picks a theme. */
function ThemeSwitch() {
  const { theme, setTheme, commitTheme } = useTheme()
  useEffect(() => {
    let stored: string | null = null
    try { stored = localStorage.getItem('theme') } catch { /* private mode: follow the system */ }
    if (stored === 'dark' || stored === 'light') return
    const query = matchMedia('(prefers-color-scheme: light)')
    const follow = () => setTheme(query.matches ? 'light' : 'dark')
    follow()
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [setTheme])
  const next = theme === 'dark' ? 'light' : 'dark'
  return <Button variant="ghost" size="xs" icon={theme === 'dark' ? <TbSun /> : <TbMoon />} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={() => commitTheme(next)} />
}

/** The section being read, for the side menu. */
function useCurrentSection(page: GuidePage): string {
  const [id, setId] = useState('')
  useEffect(() => {
    const heads = [...document.querySelectorAll<HTMLElement>('.guide-heading')]
    const update = () => setId((heads.filter(h => h.getBoundingClientRect().top <= 110).pop() ?? heads[0])?.id ?? '')
    update()
    addEventListener('scroll', update, { passive: true })
    return () => removeEventListener('scroll', update)
  }, [page])
  return id
}

/** The page and symbol the address names, kept up to date as links change it. */
function useAddress() {
  const [page, setPage] = useState(() => pageAt(location))
  const [selected, setSelected] = useState<MapSymbol | null>(null)
  const seen = useRef<GuidePage | null>(null)
  useEffect(() => {
    const read = () => {
      const next = pageAt(location)
      const symbol = SYMBOLS.find(s => symbolAnchor(s.id) === location.hash.slice(1)) ?? null
      setPage(next)
      setSelected(symbol)
      const changed = seen.current !== null && seen.current !== next
      seen.current = next
      // The new page is drawn by the next frame.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1))
        if (target) target.scrollIntoView({ block: symbol ? 'center' : 'start', behavior: 'instant' })
        else if (changed) scrollTo({ top: 0, behavior: 'instant' })
      }))
    }
    read()
    addEventListener('hashchange', read)
    return () => removeEventListener('hashchange', read)
  }, [])
  return { page, selected, setSelected }
}

function Contents({ page, open, onNavigate }: { page: GuidePage; open: boolean; onNavigate: () => void }) {
  const current = useCurrentSection(page)
  return (
    <aside className="guide-rail" id="guide-rail" data-open={open} aria-label="Guide" onClick={e => { if ((e.target as HTMLElement).closest('a')) onNavigate() }}>
      <nav className="toc" aria-label="Pages">
        {PAGES.map((p, i) => (
          <div key={p.id}>
            {p.group && p.group !== PAGES[i - 1]?.group ? <div className="toc-group">{p.group}</div> : null}
            <a className="toc-link" href={hrefOf(p.id)} aria-current={p === page ? 'page' : undefined}>{p.title}</a>
            {p === page ? (
              <div className="toc-sub">
                {p.sections.map(s => <a key={s.id} className="toc-link toc-link--sub" href={hrefOf(p.id, s.id)} aria-current={s.id === current ? 'true' : undefined}>{s.title}</a>)}
              </div>
            ) : null}
          </div>
        ))}
      </nav>
    </aside>
  )
}

function Pager({ page }: { page: GuidePage }) {
  const i = PAGES.indexOf(page)
  const before = PAGES[i - 1]
  const after = PAGES[i + 1]
  return (
    <nav className="pager" aria-label="Previous and next page">
      {before ? <a className="pager-link" href={hrefOf(before.id)}><span>Previous</span><strong>{before.title}</strong></a> : null}
      {after ? <a className="pager-link pager-next" href={hrefOf(after.id)}><span>Next</span><strong>{after.title}</strong></a> : null}
    </nav>
  )
}

function Guide() {
  const { page, selected, setSelected } = useAddress()
  const [menu, setMenu] = useState(false)
  const close = useCallback(() => {
    if (selected) document.getElementById(symbolAnchor(selected.id))?.focus({ preventScroll: true })
    setSelected(null)
  }, [selected, setSelected])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && selected) close() }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [selected, close])
  useEffect(() => { document.body.dataset.drawer = String(selected !== null) }, [selected])
  return (
    <>
      <header className="guide-header">
        <span className="guide-slot" id="header-menu">
          <Button variant="ghost" size="xs" icon={<TbList />} active={menu} aria-label="Contents" title="Contents" aria-expanded={menu} aria-controls="guide-rail" onClick={() => setMenu(o => !o)} />
        </span>
        <a className="guide-brand" href={hrefOf('index')}><img src="./icon.svg" alt="" width="24" height="24" />kinetic<span>-maki</span></a>
        <span className="guide-version">v{__VERSION__}</span>
        <span className="guide-search"><Search /></span>
        <nav className="guide-nav" aria-label="Project"><a href="https://github.com/kineticlogic-io/kinetic-maki">GitHub</a></nav>
        <span className="guide-slot"><ThemeSwitch /></span>
      </header>
      <div className="guide-layout">
        <Contents page={page} open={menu} onNavigate={() => setMenu(false)} />
        <main className="guide">
          {contentOf(page.id, { selected, onSelect: setSelected })}
          <Pager page={page} />
          <footer className="guide-footer">kinetic-maki v{__VERSION__} · CC0 1.0, except as listed in the notices · Kinetic Logic. Not affiliated with or endorsed by Mapbox, the FAA, NOAA, the US military, the US Coast Guard or any aircraft, vehicle or ship manufacturer.</footer>
        </main>
      </div>
      <SideNav open={selected !== null} side="right" ariaLabel="Symbol detail" width={360} dockRegister={false}>
        {selected ? <Detail s={selected} onClose={close} /> : null}
      </SideNav>
    </>
  )
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode><ThemeProvider><ToastProvider><DockProvider><Guide /></DockProvider></ToastProvider></ThemeProvider></StrictMode>)
