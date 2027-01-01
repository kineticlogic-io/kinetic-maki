<img src="assets/icon/kinetic-maki-128.png" alt="" width="64" height="64" align="right">

# kinetic-maki

[![CI](https://github.com/kineticlogic-io/kinetic-maki/actions/workflows/ci.yml/badge.svg)](https://github.com/kineticlogic-io/kinetic-maki/actions/workflows/ci.yml)
[![License: CC0 1.0](https://img.shields.io/badge/license-CC0--1.0-blue)](LICENSE)

Map symbols that anyone can read: attacks, aid, aircraft, vehicles, ships and standard chart symbols, as SVG files.
They are made for intelligence reports, open-source conflict tracking and humanitarian monitoring, where the
people making decisions may not know military symbology.

[![Twelve kinetic-maki symbols: crisis and aid badges, an airliner, a tank, a fire engine, two ships and chart symbols](media/overview.png)](https://kineticlogic-io.github.io/kinetic-maki/)

**[Symbol guide](https://kineticlogic-io.github.io/kinetic-maki/)** ·
**[Getting started](https://kineticlogic-io.github.io/kinetic-maki/getting-started.html)** ·
**[Sources](SOURCES.md)** ·
**[Changelog](CHANGELOG.md)**

## Why kinetic-maki

- **Readable without training.** Plain shapes show what something is, such as a hospital, a tank or a ferry.
- **Broad coverage.** 552 point symbols in eight sets, from refugee camps to FAA and NOAA chart symbols.
- **Traceable.** Every chart symbol, aircraft, vehicle and ship cites the document, model or photo it was drawn from.
- **Made for moving tracks.** Aircraft, vehicles and ships have top views that turn with their heading.
- **Nothing to install.** Each symbol is one small SVG file, and there is a style file for ArcGIS Pro.

## Symbols

| Set | Symbols | What it covers |
|---|---|---|
| [Crisis and conflict](https://kineticlogic-io.github.io/kinetic-maki/crisis-and-conflict.html) | 74 | Attacks, hazards, aid, health, government, transport and utilities |
| [Motion events](https://kineticlogic-io.github.io/kinetic-maki/motion-events.html) | 18 | Starts, stops, turns, speed changes, areas, meetings and collisions |
| [Aircraft](https://kineticlogic-io.github.io/kinetic-maki/aircraft.html) | 69 | Airliners, military aircraft, helicopters, drones and balloons |
| [Vehicles](https://kineticlogic-io.github.io/kinetic-maki/vehicles.html) | 57 | Armor, missiles, trucks, and civilian and emergency vehicles |
| [Ships](https://kineticlogic-io.github.io/kinetic-maki/ships.html) | 90 | Civilian ships, Chinese and US warships, and submarines |
| [FAA charting](https://kineticlogic-io.github.io/kinetic-maki/faa-charting.html) | 66 | Airports, radio beacons, obstructions and air activity |
| [Aviation weather](https://kineticlogic-io.github.io/kinetic-maki/aviation-weather.html) | 30 | Turbulence, icing, storms, pressure and precipitation |
| [NOAA nautical chart](https://kineticlogic-io.github.io/kinetic-maki/nautical-chart.html) | 148 | Ports, hazards, buoys, beacons and offshore structures |

[catalog.json](catalog.json) lists every symbol with its file, label, group, source and search tags.

## Get the symbols

Open a symbol in the [guide](https://kineticlogic-io.github.io/kinetic-maki/) and choose **Copy SVG**, or download
this repository and use the files in [`symbols/`](symbols). You can also load them from a CDN:

```html
<img src="https://cdn.jsdelivr.net/gh/kineticlogic-io/kinetic-maki/symbols/emergency_medical/hospital.svg" width="30" alt="Hospital">
```

## On a map

With Leaflet:

```js
L.marker([lat, lon], {
  icon: L.icon({ iconUrl: 'symbols/emergency_medical/hospital.svg', iconSize: [30, 30] }),
}).addTo(map)
```

With MapLibre GL, load the SVG as an image, then turn it with the `heading` of each feature:

```js
const image = new Image(96, 96)
image.onload = () => {
  map.addImage('airliner', image, { pixelRatio: 2 })
  map.addLayer({
    id: 'aircraft',
    type: 'symbol',
    source: 'aircraft',
    layout: {
      'icon-image': 'airliner',
      'icon-rotate': ['get', 'heading'],
      'icon-rotation-alignment': 'map',
    },
  })
}
image.src = 'symbols/aircraft/boeing_737.svg'
```

### In ArcGIS Pro

Each [release](https://github.com/kineticlogic-io/kinetic-maki/releases) has a `kinetic-maki.stylx` file for ArcGIS
Pro 3.2 or later. Choose **Insert > Styles > Add > Add Style** and pick the file. To use the symbols in ArcGIS Online,
share the style from Pro as a web style.

## Reading the symbols

- **Crisis and conflict** files hold only the shape, in black. The guide shows them in white on a rounded blue
  (`#1f4e79`) badge, which stays clear on any base map.
- **Motion events** work the same way, on a blue circle. Each is one bold shape that stays clear at 16 pixels.
- **Aircraft, vehicles and ships** seen from above point north, so a heading in degrees turns them the right way. Files
  ending in `_side` are side views and stay upright.
- **Outline and body** are separate paths in those three sets, `id="outline"` first, so you can color each one.
- **Size** is in metres for those sets. Small aircraft, some vehicles and most ships are enlarged so that they stay readable.
- **Chart symbols** keep the colors of the chart they come from.

## Sources

Chart symbols are redrawn from FAA and NOAA publications. Aircraft, vehicles and ships are measured from published
drawings, models, manuals and photos. [SOURCES.md](SOURCES.md) lists the documents and each choice made where
they are silent.

For military symbol sets, see [milsymbol](https://github.com/spatialillusions/milsymbol) for MIL-STD-2525 and APP-6,
[ntds-symbol](https://github.com/kineticlogic-io/ntds-symbol) for NTDS and
[rus-symbol](https://github.com/kineticlogic-io/rus-symbol) for Russian map symbols.

## Contributing

Corrections and new symbols are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to add one. If you use
kinetic-maki, [tell us about your project](https://github.com/kineticlogic-io/kinetic-maki/issues) and we will be happy to
feature it.

## License and support

[CC0 1.0](LICENSE): free to use, change and share, with no attribution required. 48 symbols were drawn from models or a
drawing with their own terms. They are also free to use, but keep their notice when you share them.
[NOTICES.md](NOTICES.md) lists them.

Do not recolor the medical crosses to red on white. The red cross, red crescent and red crystal are protected by the
Geneva Conventions and national laws.

For consulting or support from [Kinetic Logic](https://github.com/kineticlogic-io), email
[admin@kineticlogic.io](mailto:admin@kineticlogic.io).

Not affiliated with or endorsed by Mapbox, the FAA, NOAA, the US military, the US Coast Guard or any aircraft, vehicle or
ship manufacturer.
