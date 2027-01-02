# Sources

Each symbol's own citation is in [catalog.json](catalog.json), in `source`. [NOTICES.md](NOTICES.md) has the
license notices and credits that some sources ask for.

| Set | Documents |
|---|---|
| FAA charting | [IAC 2 charting specifications, 21 October 2026](https://www.faa.gov/air_traffic/flight_info/aeronav/iac/media/IAC2/IAC-2-21OCT2026-complete.pdf) and the [Aeronautical Chart Users' Guide, 9 July 2026](https://aeronav.faa.gov/user_guide/cug-complete_20260709.pdf) |
| Aviation weather | [Aviation Weather Handbook, FAA-H-8083-28B](https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf). The dust storm symbol is from FAA AC 00-45H, which was cancelled in 2022 |
| NOAA nautical chart | [U.S. Chart No. 1, 13th edition](https://nauticalcharts.noaa.gov/publications/us-chart-1.html), using the electronic chart version of a symbol where there is one |
| Aircraft | Top-view drawings and published dimensions from manufacturers, NASA Dryden, US Army TC 3-01.80 and the US Navy |
| Vehicles | Published dimensions, manufacturer drawings, US Army manuals, the Worldwide Equipment Guide, and the [Savage model library](https://savage.nps.edu/Savage/) of the Naval Postgraduate School |
| Ships | US Office of Naval Intelligence recognition guides, US Navy photos and plans, the Savage model library, and published satellite photos, drawings and dimensions. All were used for measuring only |

## Choices the sources leave open

- **FAA colors.** The specification names blue and magenta without exact values. `#496d9c` and `#9859a3` were
  sampled from IAC 2, page A-21.
- **Weather colors.** The handbook says these chart colors are not standardized, so they follow its pictures.
- **Aircraft proportions.** Bodies and wings are slightly wider than life, and small aircraft and drones are
  enlarged, so that they stay readable on a map.
- **Ship proportions.** Ships are drawn longer than life, wider and taller still, and smaller ships are enlarged the
  most. The symbol's citation gives the figure for its length.
- **Vehicle details.** Parts that no drawing shows are judged by eye, and guns, light bars and similar parts may be
  enlarged. The symbol's citation says which.
