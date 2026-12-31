<img src="icon/kinetic-maki-128.png" alt="" width="64" height="64" align="right">

# kinetic-maki

Point symbols for web maps, drawn so that decision makers can read them without knowing military symbology.
They are for intelligence reports, open-source conflict tracking, and organizations that monitor crises and
humanitarian needs.

This is work in progress. There is no npm package or public site yet.

## What is here

| Folder | Symbols | Style |
|---|---|---|
| `symbols/conflict_security`, `emergency_medical`, `humanitarian`, `military`, `uas`, `government_civic`, `buildings`, `transport`, `power_communications` | 74 | Our own designs: solid shapes on a 15 × 15 grid, meant for a dark blue (`#1f4e79`) rounded badge |
| `symbols/faa_charting` | 66 | FAA aeronautical chart symbols, in the FAA's colors |
| `symbols/aviation_weather` | 30 | FAA aviation weather symbols |
| `symbols/noaa_nautical_chart` | 148 | NOAA nautical chart symbols |
| `symbols/vehicles` | 57 | Vehicles from above, nose north, and from the side (`_side`), with a white outline. One unit is one metre, and the motorcycle and farm tractor are enlarged |
| `symbols/ships` | 90 | Ships from above, bow north, and from the side (`_side`), with a white outline. Drawn in metres, with smaller ships enlarged |
| `symbols/aircraft` | 69 | Aircraft from above, nose north, with a white outline. One unit is one metre, and small aircraft are enlarged |

[catalog.json](catalog.json) lists every symbol with its label, group and source. [SOURCES.md](SOURCES.md)
describes the documents. The product icon is in `icon/`, and the guide built with stareSDK is in `site/`.

## Working on it

You need Node 22.

```sh
npm install
npm run dev    # the guide, with live reload
npm run check  # checks the catalog and symbols, types and the page build
npm run build:preview  # the whole guide in one HTML file, for sharing a draft
npm run build:arcgis   # the ArcGIS Pro style, in dist-arcgis/
```

To add a symbol, put the SVG in its group's folder and add its entry to `catalog.json`. Copy chart symbols
from a published standard exactly, with a citation. Measure aircraft, vehicles and ships from real
drawings or models.

An outlined symbol has two paths: the outline first, with `id="outline"`, then the body. Each has its own `fill`,
so the two can be colored separately.

## ArcGIS

Each release has a `kinetic-maki.stylx` file attached, a style for ArcGIS Pro 3.2 or later. In Pro, choose
**Insert > Styles > Add > Add Style** and pick the file. The symbols then appear in the Symbology gallery.

- Aircraft, vehicles and ships have an `outline` layer and a `fill` layer. The symbol's main color changes the fill. To change the outline,
  open the symbol's **Properties > Layers** and pick the `outline` layer.
- Crisis and conflict symbols come twice: on the blue badge, and as the plain shape. The badge's main color changes
  the badge, and its `symbol` layer holds the shape's color.
- To use the symbols in ArcGIS Online, share the style from Pro as a web style.

Publishing a release on GitHub, with a tag such as `v0.1.0`, builds the file and attaches it.

## Versions

Versions follow [Semantic Versioning](https://semver.org). The number lives in `package.json`, the guide shows it
beside the name, and [CHANGELOG.md](CHANGELOG.md) lists what changed. Adding symbols is a minor version, a
correction is a patch, and renaming or removing a symbol is a major version once 1.0.0 is out.

## Using these symbols?

Tell us about your project by opening an issue. We are happy to feature it here.

## License

[CC0 1.0](LICENSE): free to use, change and share, with no attribution required. A few vehicles, ships and one drone
were drawn from models or drawings with their own terms. They are also free to use, but keep their notice when you
share them. [NOTICES.md](NOTICES.md) lists them.

Do not recolor the medical crosses to red on white. The red cross, red crescent and red crystal are protected by the
Geneva Conventions and national laws.

Not affiliated with or endorsed by Mapbox, the FAA, NOAA, the US military, the US Coast Guard or any aircraft, vehicle or ship manufacturer.
