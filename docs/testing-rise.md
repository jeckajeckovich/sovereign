# Rise of Nations — QA
The development restart preserves the final 0.4 source and the three captured 25-year HTML interface campaigns. Re-run `npm test`, `npm run build`, `npm run simulate:rise` and optionally `node scripts/strategy-rise.mjs`. Default simulator: 300 campaigns × 2,400 monthly ticks; all horizons (10, 25, 50, 100, 200 years). Seeds, strategy schedules, starting parcels, actions and audit errors are stored. First 200 use the 0.3 test policies and starting parcels; the extra 100 exercise delegated private investment and active strategies. Identical initial conditions do not imply identical decisions succeed across versions. The old and new absolute rank formulas differ. No simulation result should be interpreted as proof of game balance or fun.

## Functional playtest via real browser UI
Saves were exported through the interface, after 25 years each; inspected through the 0.4 validation engine, not modified to obtain an outcome. Three final states:
| Scenario | Population | GDP, model USD | Treasury | Rank/243 | Worst food/water | Regions |
|---|---:|---:|---:|---:|---:|---|---:|
| Verdant island (São Tomé) | 53,362 | 141,465,511 | 53,276,268 | 168 | 97.1% / 100% | 1 |
| Aurora trading/finance (Panama) | 21,079 | 116,613,894 | 102,872,047 | 170 | 100% / 100% | 1 |
| Meridian II (Tasmania, expansion) | 4,316 | 21,447,652 | 27,350,369 | 201 | 100% / 100% | 2 |

Island remained below initial population despite positive GDP; do not claim demographic success for every campaign. Final debt zero in all three. Imported cargo, new structures, reforms, agreements, free-text plan, economic model, expansion, save and reload exercised by automated browser interaction. A 2560×1440 screenshot and 1920×1080 screenshots; not a human playtest on Windows. See scripts/browser-rise.mjs and release playtest attachments. Some operations may be denied by available land, funds, construction inputs and route constraints, as designed.

## Reproducible tests
Audit archive: 2037→2052 replay, separate 2052 save migration, material/cash/area/population audit. Full results are added after execution; interim development builds are not represented as final.
