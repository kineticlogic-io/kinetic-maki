import symbols from 'virtual:symbols'

export interface MapSymbol {
  id: string; name: string; label: string; coll: string; group: string; cite: string; tags: string; file: string
  /** Side of the square view box. */
  box: number
  paths: [color: string, d: string, evenodd: boolean][]
}
export const SYMBOLS: MapSymbol[] = symbols

interface Collection {
  id: string; page: string; title: string; text: string; card: string
  samples: string[]
  source?: { label: string; href: string }
}

export const COLLECTIONS: Collection[] = [
  { id: 'crisis', page: 'crisis-and-conflict', title: 'Crisis and conflict',
    text: 'Our own designs, drawn to be understood without a legend. The blue square is only for display here. The files hold the symbol alone.',
    card: 'Attacks, hazards, aid, health, transport and utilities.', samples: ['explosion', 'field_hospital', 'displaced_people'] },
  { id: 'motion', page: 'motion-events', title: 'Motion events',
    text: 'What a tracked vehicle, ship, aircraft or person did: started, turned, met another, or dropped out of view. Our own designs, one bold shape each that stays clear when small. The blue circle is only for display here. The files hold the symbol alone.',
    card: 'Starts, stops, turns, speed changes, areas, meetings and collisions.', samples: ['start', 'left_turn', 'entering_area'] },
  { id: 'aircraft', page: 'aircraft', title: 'Aircraft',
    text: 'Aircraft from above, nose north, so a map can turn them to their heading. Large aircraft are shown at their true relative size. Small aircraft and drones are enlarged so that they stay readable.',
    card: 'Airliners, military aircraft, helicopters, drones and balloons.', samples: ['boeing_737', 'f16_falcon', 'uh60_black_hawk'] },
  { id: 'vehicles', page: 'vehicles', title: 'Vehicles',
    text: 'Each vehicle comes from above, nose north, for maps that turn it to its heading, and from the side, to be kept upright. All vehicles share one scale, so their relative sizes are true, except the motorcycle and farm tractor, which are enlarged to stay readable.',
    card: 'Armor, missiles, trucks, and civilian and emergency vehicles.', samples: ['tank_m1', 'missile_launcher_side', 'fire_engine_side'] },
  { id: 'ships', page: 'ships', title: 'Ships',
    text: 'Each ship comes from above, bow north, for maps that turn it to its heading, and from the side, to be kept upright. Smaller ships are enlarged so that they stay readable next to the largest ones.',
    card: 'Civilian ships, Chinese and US warships, and submarines.', samples: ['container_ship_side', 'arleigh_burke_side', 'fujian'] },
  { id: 'faa', page: 'faa-charting', title: 'FAA charting',
    text: 'Aeronautical chart symbols in the colors the FAA uses. Blue marks an airport with a control tower, magenta one without.',
    card: 'Airports, radio beacons, obstructions and air activity.', samples: ['airport_towered', 'heliport_non_towered', 'vortac'],
    source: { label: 'FAA charting specifications (IAC 2)', href: 'https://www.faa.gov/air_traffic/flight_info/aeronav/iac/media/IAC2/IAC-2-21OCT2026-complete.pdf' } },
  { id: 'weather', page: 'aviation-weather', title: 'Aviation weather',
    text: 'Turbulence, icing, storms and precipitation, as the FAA prints them for pilots.',
    card: 'Turbulence, icing, storms, pressure and precipitation.', samples: ['turbulence_severe', 'thunderstorm', 'hurricane'],
    source: { label: 'FAA Aviation Weather Handbook', href: 'https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf' } },
  { id: 'noaa', page: 'nautical-chart', title: 'NOAA nautical chart',
    text: 'Ports, hazards, buoys, beacons and offshore structures from the official chart symbol book.',
    card: 'Ports, hazards, buoys, beacons and offshore structures.', samples: ['buoy_conical_green', 'rock_awash', 'harbormaster'],
    source: { label: 'U.S. Chart No. 1', href: 'https://nauticalcharts.noaa.gov/publications/us-chart-1.html' } },
]

/** Symbol colours are data, not page chrome: they are the same in every theme. */
export const GROUND = { badge: '#1f4e79', badgeInk: '#ffffff', paper: '#ffffff', chartInk: '#231f20', map: '#8fa3b3' }

export const slug = (coll: string, group: string) => `${coll}-${group.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`

/** The groups of a collection, in drawing order. */
export function groupsOf(coll: string): [string, MapSymbol[]][] {
  const out = new Map<string, MapSymbol[]>()
  for (const s of SYMBOLS) if (s.coll === coll) out.set(s.group, [...(out.get(s.group) ?? []), s])
  return [...out]
}

export const collectionOf = (s: MapSymbol) => COLLECTIONS.find(c => c.id === s.coll)

/** The symbol as a standalone SVG file. */
export function toSvg(s: MapSymbol): string {
  const body = s.paths.map(([c, d, eo]) => `<path${c ? ` fill="${c}"` : ''}${eo ? ' fill-rule="evenodd"' : ''} d="${d}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s.box}" height="${s.box}" viewBox="0 0 ${s.box} ${s.box}">${body}</svg>`
}

/** The document a symbol's citation names, where it is still published. */
export function sourceUrl(s: MapSymbol): string | undefined {
  if (s.cite.startsWith('Aeronautical Chart')) return 'https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf'
  if (s.cite.startsWith('FAA AC')) return undefined
  return collectionOf(s)?.source?.href
}
