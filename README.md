# SOVEREIGN: Road to Supremacy
**0.4.1 Alpha — Gameplay & Visual Overhaul**. Modern alternate scenario, 2027.

## Играть / Play
[GitHub Releases](https://github.com/jeckajeckovich/sovereign/releases) — Windows x64 portable ZIP and autonomous HTML when published. Extract all ZIP contents, launch SOVEREIGN.exe. Offline; no account/API. See [launch instructions and caveats](docs/release-notes-0.4.1.md).
For source checkout: Node.js 22+, Python 3.
```sh
npm ci
npm test
npm run build
npm run package:windows
```
Open dist/index.html for browser version. Package script verifies and wraps official Windows Electron runtime; builds an unsigned portable ZIP and checksums in release/.
`npm run simulate:rise` runs 300 campaigns, 200 years; SIM_COUNT, SIM_MONTHS and SIM_WORKERS can override.
`npm run simulate` is the older 0.2 strategy driver and is not directly equivalent to the baseline snapshots.
- [0.2 audit](docs/audit-v020.md)
- [0.4 release notes](docs/release-notes-0.4.0.md)
- [0.3 release notes](docs/release-notes-0.3.0.md)
- [0.3 audit and Meridian replay](docs/audit-v030.md)
- [0.4 QA](docs/testing-rise.md)
- [Data and licenses](docs/data.md)
- [0.2 test report](docs/testing-living.md)
- [0.2 matched baseline](docs/foundations-baseline-20.json)
No paid infrastructure. Game estimates are not geopolitical or legal facts.

- [0.3 test report](docs/testing-foundations.md)
- [200 campaigns, raw data](docs/foundations-simulation.json)
- [0.4 300-campaign raw results (gzip JSON)](docs/rise-simulation.json.gz)
- [Matched 0.3/0.4 comparison](docs/rise-comparison.json)
- [Active policy experiments](docs/rise-active-strategy.json)
- [Captured screenshots and test saves](docs/playtest/)
- [2052 Meridian save migration audit](docs/meridian-migration.json)

## 0.4.1 — Gameplay & Visual Overhaul
- [Release notes / инструкция](docs/release-notes-0.4.1.md)
- [Design research](docs/gameplay-overhaul-research.md)
- [Functional test report](docs/testing-overhaul.md)
- The 0.4 economy and save format v4 are retained. The new campaign opens paused with a local view and optional advisor. The beginner, standard and expert UI modes do not change simulation rules.
