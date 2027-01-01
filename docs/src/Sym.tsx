import { memo } from 'react'
import { GROUND, type MapSymbol } from './data'

/** Outlined sets are drawn in metres, each at its own scale. */
export const PX_PER_METRE: Partial<Record<string, number>> = { aircraft: 1.15, vehicles: 5.2, ships: 0.21 }

/** A symbol at a pixel size, on a ground that is only for display: a blue badge, chart paper, or a map tone for outlined symbols. */
export const Sym = memo(function Sym({ s, size }: { s: MapSymbol; size: number }) {
  const outlined = PX_PER_METRE[s.coll] !== undefined
  const round = s.coll === 'motion'
  const badge = round || (s.coll === 'crisis' && !s.paths.some(p => p[0]))
  const pad = outlined ? 4 : size * (round ? 0.28 : 0.17)
  const ground = outlined ? GROUND.map : badge ? GROUND.badge : GROUND.paper
  return (
    <span className="sym" aria-hidden="true"
      style={{ padding: pad, borderRadius: outlined ? 6 : round ? '50%' : size * 0.24, background: ground, color: badge ? GROUND.badgeInk : GROUND.chartInk }}>
      <svg viewBox={`0 0 ${s.box} ${s.box}`} width={size} height={size}>
        {s.paths.map(([c, d, eo], i) => <path key={i} d={d} fill={c || 'currentColor'} fillRule={eo ? 'evenodd' : undefined} />)}
      </svg>
    </span>
  )
})

/** The size a symbol has in a list. Aircraft share one scale, and so do vehicles and ships, so their relative sizes show. */
export const listSize = (s: MapSymbol) => s.box * (PX_PER_METRE[s.coll] ?? 48 / 15)
