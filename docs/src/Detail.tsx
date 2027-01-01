import { TbCopy, TbX } from 'react-icons/tb'
import { Badge, Button, useToast } from '@kineticlogic/staresdk'
import { collectionOf, sourceUrl, toSvg, type MapSymbol } from './data'
import { Sym } from './Sym'

/** The selected symbol, in the right-hand drawer. */
export function Detail({ s, onClose }: { s: MapSymbol; onClose: () => void }) {
  const { toast } = useToast()
  const copy = (text: string, what: string) => navigator.clipboard.writeText(text).then(
    () => toast({ variant: 'success', message: `${what} copied`, duration: 2500 }),
    () => toast({ variant: 'error', message: 'The browser did not allow copying.' }))
  const url = sourceUrl(s)
  return (
    <div className="detail">
      <div className="detail-head">
        <h2>{s.label}</h2>
        <Button variant="ghost" size="xs" icon={<TbX />} aria-label="Close" title="Close" onClick={onClose} />
      </div>
      <div className="stage"><Sym s={s} size={132} /></div>
      <div className="sizes">
        {[15, 24, 36, 60].map(n => <figure key={n}><Sym s={s} size={n} /><figcaption>{n} px</figcaption></figure>)}
      </div>
      <div className="actions"><Badge size="sm">{collectionOf(s)?.title}</Badge><Badge size="sm">{s.group}</Badge></div>
      <dl>
        <dt>File</dt><dd><code>{s.file}</code></dd>
        <dt>Source</dt><dd>{s.cite || 'Original kinetic-maki design'}{url ? <><br /><a href={url} target="_blank" rel="noreferrer">Open the source document</a></> : null}</dd>
      </dl>
      <div className="actions">
        <Button size="md" icon={<TbCopy />} onClick={() => copy(toSvg(s), 'SVG')}>Copy SVG</Button>
        <Button size="md" variant="secondary" icon={<TbCopy />} onClick={() => copy(s.name, 'Name')}>Copy name</Button>
      </div>
    </div>
  )
}
