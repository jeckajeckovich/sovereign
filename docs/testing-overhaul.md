# 0.4.1 functional QA
Base: 0.4.0 main c72d3485200dd426dc7f8f0d61343bf1a3079ba5. The simulation source files are unchanged. The goal is usability and art direction, not a new balance result.

## Automated tests
`npm test`: 63/63 pass; 59 baseline tests plus four guide/readiness/diagnostic/read-only/goal tests. The base suite covers resource and currency conservation, territory, migration, domestic cargo, delivery, treaty signature and v3-to-v4 migration. No 300-campaign simulation was rerun because the simulation algorithms were not changed. Long-horizon results remain those of 0.4.0.

## Browser functional run (Linux, offline HTML, Chromium)
The optional reproducible browser script is `scripts/browser-overhaul.mjs` (run `npm run build`, `npm install --no-save playwright`, `npx playwright install chromium`, `node scripts/browser-overhaul.mjs`). Playwright is not a mandatory game dependency. Captures in [playtest-overhaul/screens](playtest-overhaul/screens), log and saved state there. The run used mouse/button interactions, not edits to the state. It is **not** human playtime or human usability research. Four milestones approximate first-session checkpoints, not actual minutes:

| Intended first-session checkpoint | Verified through UI |
|---|---|
| 5 min | Main menu, distinct tutorial module, seven-stage wizard, recommended Tasmanian parcel, paused founding, inspect settlement |
| 15 min | Regional map, food reserve and advisor, farm selection / site preview / 3-month construction |
| 30 min | Housing completed month 7, water month 10, port month 15; inland port rejected, simulated coastal zone accepted; placement prevents overlap of explicitly placed sites |
| 60 min | Foreign timber boards import dispatched and arrived (14.964 t after losses), budget and migration reform, negotiation and separately signed treaty, national goals / expert switch, advance a year; export and reload |

At the end of the scripted campaign: 28 months (May 2029), 2,542.36 population vs 2,607.3 at foundation, treasury $4.312M, annualized modeled GDP $2.396M, rank 230, one treaty. Population fell about 2.5%; this is not a proof of economic growth or dominance. The migration law was passed at month 16, starts month 22, coverage ~25.8% by month 28. Food coverage displayed 100% during the final screenshot; no guarantee of future supply.

Audit of the saved world: minimum resource/cash value 0; relative material residual 5.74e-15; relative money residual 2.20e-15; population residual ~-0.0000013; area residual 0. Floating-point residual, not exact integer accounting. No page errors were logged. Export/reload preserved the month. 1920×1080 Russian primary run, 2560×1440 English and 1280×720 expert captures; tight smaller display, especially expert. Sound asset decoding verified (75 seconds), not reviewed by a human listener.

## Comparison
Old menu and first screen: [0.4 menu](playtest/screens/island-01-menu.webp), [0.4 start](playtest/screens/island-03-start.webp).
New: [0.4.1 menu](playtest-overhaul/screens/01-menu.webp), [first settlement](playtest-overhaul/screens/06-first-settlement.webp), [construction](playtest-overhaul/screens/10-construction.webp), [harbour zone](playtest-overhaul/screens/port-zone.webp), [growing settlement](playtest-overhaul/screens/12-developing-settlement.webp), [negotiation](playtest-overhaul/screens/15-negotiation.webp), [global map](playtest-overhaul/screens/16-world.webp), [May 2029](playtest-overhaul/screens/18-year-later.webp). Screenshots are actual captures, not concept art. Main menu illustration is original art, not a promise of rendered city graphics.

## Remaining gaps
No physical human Windows playtest; CI Windows executable smoke exercises seven-step setup, time advance, native save and reload. Specialized tutorial modules have state-predicate tests, but were not all completed separately through UI. More demanding city-building terrain, continuous map zoom transitions, actual geographically verified infrastructure and all real flags are future work. User should test menu, hotkeys, first tutorial and game feel on their PC. The former economy remains a long-term balancing target; no claim of demonstrated world leadership.
