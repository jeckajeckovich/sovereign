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

## Completed 300 campaign run
Engine 0.4, 300 campaigns * 2,400 months = 720,000 game-months (843.705 seconds in the Linux test environment, including all 242 foreign actors and the player). All completed all horizons. Save/restore equality at the end of every campaign; no negative stocks at audited checkpoints. Maximum relative material/cash error 1.6811e-13, maximum absolute world population rounding error 0.000329 persons; area invariants checked. This is accounting consistency, not proof of realism. All 59 deterministic tests passed. Raw campaign snapshots: rise-simulation.json.gz (expanded in the release QA archive). Comparison derived directly from the same raw entries; the standard arithmetic median of the middle two values is used for even samples. National food and worst regional food are kept distinct.

### Same 200 starting conditions
| Years | Median pop 0.3 | Median pop 0.4 | Median annual GDP 0.3 | Median annual GDP 0.4 | Default 0.3 / 0.4 | Fiscal crisis ever 0.3 / 0.4 |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 37,157 | 35,888 | $10.44m | $31.48m | 0 / 0 | 0 / 0 |
| 25 | 28,271 | 38,214 | $1.49m | $54.83m | 4 / 0 | 32 / 0 |
| 50 | 6,788 | 39,042 | $0.62m | $85.00m | 5 / 0 | 93 / 1 |
| 100 | 1,031 | 29,215 | $0.60m | $69.16m | 6 / 1 | 110 / 3 |
| 200 | 111 | 9,080 | $0.53m | $16.13m | 7 / 1 | 126 / 6 |

At 200 years: 144/200 have higher population, 154/200 higher GDP. Median state cash $694.8m in 0.4 vs $0 in 0.3; cash accumulation and reduced productive growth remain a risk, not a success measure. Revised absolute rank: median 191 (old 223); the formula changed and numerical rankings cannot be compared directly. At 10 years median population is slightly lower versus 0.3; growth is not universal. Full results rise-comparison.json.

### All 300
| Years | Median pop | Median annual GDP | Default ever | Worst-region food below 80% at horizon | Water below 80% at horizon | Best absolute rank at horizon |
|---:|---:|---:|---:|---:|---:|---:|
| 10 | 48,414 | $36.11m | 0 | 132 | 38 | 168 |
| 25 | 43,966 | $63.99m | 3 | 77 | 34 | 145 |
| 50 | 42,956 | $108.82m | 3 | 61 | 35 | 132 |
| 100 | 43,835 | $89.96m | 4 | 97 | 40 | 131 |
| 200 | 16,523 | $35.58m | 4 | 116 | 72 | 133 |

41 campaigns acquired territory at least once (117 total successful transactions). 4/300 defaults and 9/300 fiscal crises by 200 years. One reaches regional center at 200 years (case 236, Cabo Verde, technology, 98,376 people, GDP $1.195bn, rank 133); no regional power, great power, superpower or rank 1 at any recorded horizon. This is a real limitation. The model keeps absolute threshold and market share requirements, while country growth, affordable access to land and workers, limited specialization, capital deployment, scaling infrastructure, finite demand and geopolitical competition remain bottlenecks. No rank bonuses were introduced to force victory. The minimum regional-power GDP threshold is $10bn plus world share; great power requires $100bn, influence and top 30. The best test GDP is $1.195bn, thus reaching these thresholds was not demonstrated. The sample does not establish mathematical impossibility. Next: diverse scalable sectors, better global economic convergence and productive capital use, large-city infrastructure, deeper migration/secondary regions, effective market demand and late-game tests.

### Additional active strategies and observer
Three separate player-command scripts (strategy-rise.mjs, rise-active-strategy.json): Australia 2,607 → 337,198 at 200 years with 7 regions, rank 140; Panama 336,317 at 100 years (rank 122) and 283,327 at 200; São Tomé 221,606 / $1.171bn at 100, rank 109, regional center, but later lost that status. Starting capital is scenario-configured ($5m/$10m/$20m); no cash injection during simulation. These demonstrate a path to regional center, not great power or guaranteed continuous growth. Single observer world without player ran 200 years with all 242 actors, 41.942 seconds; population 7.677bn → 26.912bn, GDP $88.31tn → $384.03tn, exact save roundtrip. This unrealistic long-horizon growth is an explicit remaining world-demography issue, not a real forecast.

### Meridian real save and matched continuation
See audit-v030.md for root causes and actual 2037 fixture. Engine 0.3 continuation endpoint 1,927.51 population, $1.662m GDP; 0.4 endpoint 3,720.67, $22.438m GDP, second-region water 100% and employment 100.77. Original 2052 v3 save separately imported to v4 with exact population, treasury and territorial area; another year shows 1,954.74 people and $10.419m GDP, all regions food/water 100%. Migration validation and compressed migrated save included.

### Windows
The QA branch Windows GitHub Actions run 53114884916 succeeded, including launching packaged SOVEREIGN.exe, creating a sandbox campaign, advancing a year in the worker, native autosave and continuing after reload. Browser UI re-run after icon grouping and facility-map changes produced the final 19 screenshots, three exported saves and no JavaScript errors. Actual Windows hardware and human playtesting remain unverified. No claim of system-wide fun or balance.
