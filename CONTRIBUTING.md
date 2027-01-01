# Contributing to kinetic-maki

Corrections and new symbols are welcome. Open an issue before starting anything larger than one symbol.

## Setup

You need Node 22.

```sh
npm install
npm run docs:dev         # the guide, with live reload
npm run docs             # rebuilds the guide in docs/
npm run build:arcgis     # builds the ArcGIS Pro style in dist-arcgis/
npm run check            # catalog, symbols, types and the ArcGIS style
npm run check:generated  # fails when the committed guide is out of date
```

Run the last two before opening a pull request. CI runs them too.

## Adding a symbol

1. Put the SVG in its set's folder in `symbols/`, with a lower-case name and underscores. It needs a `viewBox` from `0 0`
   and may hold only shapes.
2. Add its entry to `catalog.json`, with its source.
3. Run `npm run docs` and check the symbol in the guide.

What a symbol needs depends on its set:

- **Chart symbols** copy a published standard exactly and cite the page or figure.
- **Aircraft, vehicles and ships** are measured from real drawings, models or photos that allow it. Draw one unit as one metre,
  front to the north from above and to the left from the side. Use two paths, the outline first with `id="outline"`, then the body.
- **Crisis and conflict symbols** are our own designs: solid shapes on a 15 × 15 grid that are clear at 30 pixels.
- **Motion events** are our own designs too: one bold shape each, clear in a 16-pixel circle.

## Guidelines

- **Keep shapes simple.** Someone who does not know military symbology should recognize them.
- **Respect the source's terms.** Copy no artwork whose license conflicts with CC0. If a source needs a notice, add the
  symbol to `NOTICES.md`.
- **Leave out protected emblems**, such as the red cross and red crescent, and agency logos.
- **Do not edit the built guide.** Change `docs/src/`, run `npm run docs`, and commit the result.

## Releasing

Versions follow [Semantic Versioning](https://semver.org). New symbols are a minor version and a correction is a patch.

1. Bump `version` in `package.json`, then run `npm install` and `npm run docs`.
2. Add the changes to `CHANGELOG.md` and merge to `main`.
3. Publish a GitHub release with a matching tag, such as `v0.5.0`. The `release` workflow attaches the ArcGIS Pro style.
