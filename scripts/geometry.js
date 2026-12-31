// Turns SVG path data into plain polygon rings, with curves flattened and overlaps resolved.
import clipper from 'clipper-lib'

const SCALE = 1e5 // Clipper works in whole numbers
const COUNTS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }

/** Path data as [command, ...numbers], one entry per segment. */
function commands(d) {
  const out = []
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*(?:e[-+]?\d+[^a-zA-Z]*)*)/g)) {
    const n = COUNTS[letter.toUpperCase()]
    if (n === undefined) throw new Error(`unknown path command ${letter}`)
    // The two arc flags may be written without separators, as in "a1 1 0 01.5 2".
    const number = /[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/iy
    const values = []
    let at = 0
    while (true) {
      while (/[\s,]/.test(rest[at] ?? '')) at++
      if (at >= rest.length) break
      const flag = n === 7 && [3, 4].includes(values.length % 7)
      const match = flag ? /[01]/y : number
      match.lastIndex = at
      const found = match.exec(rest)
      if (!found) throw new Error(`cannot read path data near "${rest.slice(at, at + 12)}"`)
      values.push(Number(found[0]))
      at += found[0].length
    }
    if (n === 0 ? values.length : !values.length || values.length % n) throw new Error(`wrong number count for ${letter}`)
    if (n === 0) out.push([letter])
    for (let i = 0; i < values.length; i += n) {
      const next = letter === 'M' ? 'L' : letter === 'm' ? 'l' : letter
      out.push([i ? next : letter, ...values.slice(i, i + n)])
    }
  }
  return out
}

/** The points along an SVG arc after its start, by the SVG specification's centre conversion (appendix B.2.4). */
function arc([x1, y1], rx, ry, turn, large, sweep, [x2, y2], tolerance) {
  rx = Math.abs(rx); ry = Math.abs(ry)
  if (!rx || !ry || (x1 === x2 && y1 === y2)) return [[x2, y2]]
  const cos = Math.cos(turn * Math.PI / 180), sin = Math.sin(turn * Math.PI / 180)
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2
  const x = cos * dx + sin * dy, y = cos * dy - sin * dx
  const grow = Math.sqrt(Math.max(1, (x / rx) ** 2 + (y / ry) ** 2))
  rx *= grow; ry *= grow
  const part = (rx * y) ** 2 + (ry * x) ** 2
  const f = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, ((rx * ry) ** 2 - part) / part))
  const cx = f * rx * y / ry, cy = -f * ry * x / rx
  const start = Math.atan2((y - cy) / ry, (x - cx) / rx)
  let sweepBy = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - start
  if (sweep && sweepBy < 0) sweepBy += 2 * Math.PI
  if (!sweep && sweepBy > 0) sweepBy -= 2 * Math.PI
  const step = 2 * Math.acos(1 - Math.min(1, tolerance / Math.max(rx, ry)))
  const n = Math.max(2, Math.ceil(Math.abs(sweepBy) / step))
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
  return Array.from({ length: n }, (_, i) => {
    if (i === n - 1) return [x2, y2]
    const t = start + sweepBy * (i + 1) / n
    const px = rx * Math.cos(t) + cx, py = ry * Math.sin(t) + cy
    return [cos * px - sin * py + mx, sin * px + cos * py + my]
  })
}

const cubic = (p, a, b, q, n = 32) => Array.from({ length: n }, (_, i) => {
  const t = (i + 1) / n, u = 1 - t
  return [0, 1].map(k => u ** 3 * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t ** 3 * q[k])
})

/** Each subpath as a list of points. */
export function flatten(d, tolerance) {
  const lines = []
  let line = [], at = [0, 0], start = [0, 0], handle = null
  for (const [letter, ...v] of commands(d)) {
    const kind = letter.toUpperCase(), from = letter === kind ? [0, 0] : at
    const point = i => [v[i] + from[0], v[i + 1] + from[1]]
    if (kind === 'Z') { at = start; handle = null; continue }
    if (kind === 'M') { at = start = point(0); line = [at]; lines.push(line); handle = null; continue }
    // Drawing on after a Z starts a new subpath at the same point.
    if (at === start && line.length > 1) { line = [at]; lines.push(line) }
    const mirror = type => handle?.type === type ? [2 * at[0] - handle.p[0], 2 * at[1] - handle.p[1]] : at
    let next = null
    if (kind === 'L') line.push(point(0))
    else if (kind === 'H') line.push([v[0] + from[0], at[1]])
    else if (kind === 'V') line.push([at[0], v[0] + from[1]])
    else if (kind === 'A') line.push(...arc(at, v[0], v[1], v[2], v[3], v[4], point(5), tolerance))
    else if (kind === 'C' || kind === 'S') {
      const a = kind === 'C' ? point(0) : mirror('C'), i = kind === 'C' ? 2 : 0
      next = { type: 'C', p: point(i) }
      line.push(...cubic(at, a, next.p, point(i + 2)))
    } else {
      const c = kind === 'Q' ? point(0) : mirror('Q'), q = point(kind === 'Q' ? 2 : 0)
      const third = p => [0, 1].map(k => p[k] + (c[k] - p[k]) * 2 / 3)
      next = { type: 'Q', p: c }
      line.push(...cubic(at, third(at), third(q), q))
    }
    handle = next
    at = line.at(-1)
  }
  return lines.filter(l => l.length > 2)
}

/**
 * The filled area of a path as closed rings that never cross, outer rings clockwise and holes counter-clockwise,
 * with y pointing up. That draws the same under either fill rule.
 */
export function rings(d, evenodd, height) {
  const paths = flatten(d, height / 4000).map(l => l.map(([x, y]) => ({ X: Math.round(x * SCALE), Y: Math.round(y * SCALE) })))
  const fill = evenodd ? clipper.PolyFillType.pftEvenOdd : clipper.PolyFillType.pftNonZero
  const c = new clipper.Clipper()
  c.StrictlySimple = true
  c.AddPaths(paths, clipper.PolyType.ptSubject, true)
  const solved = new clipper.Paths()
  c.Execute(clipper.ClipType.ctUnion, solved, fill, fill)
  // Clipper returns outer rings with positive area. Flipping y makes those clockwise.
  return solved.map(ring => [...ring, ring[0]].map(p => [Number((p.X / SCALE).toFixed(4)), Number((height - p.Y / SCALE).toFixed(4))]))
}
