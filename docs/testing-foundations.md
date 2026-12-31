# 0.3.0 test results
## Automated campaigns
200 independent 200-year campaigns (480,000 game months), 242 modeled foreign polities each. Eight workers; wall 602.04 seconds in the development environment. Each campaign included ledger checks at 10/25/50/100/200 years and an exact final serialized restore; all finished. 14 strategy proxies, eight location families; first 20 replicate the prior scripted actions as closely as model changes permit. Strategies are simple scripted policies, not optimal play. Peak means only sampled horizons. Raw data in foundations-simulation.json.
| Years | Ever sovereign default | Any fiscal crisis | Food coverage <80% at horizon | Best terminal rank | Median population |
|--:|--:|--:|--:|--:|--:|
|10|0|0|85|46|37,157|
|25|4|32|83|54|28,373|
|50|5|93|39|46|6,809|
|100|6|110|6|196|1,034|
|200|7|126|7|196|117|

185/200 delivered cargo; 57/200 had service exports; 26/200 successfully expanded at least once. Max material/financial relative ledger deviation 1.39e-13; max absolute global population-ledger deviation 0.000565 persons. No negative stock reported at checkpoint checks. Best sampled rank 46; highest sampled GDP $142.94m. Zero great powers and zero world leaders. Rank improvements driven partly by diplomatic agreements; absolute power gate prevents misleading great-power classifications.

Matched 20 at 200 years: 0.2 default 12, 0.3 sovereign default 2, but 0.3 had 13 fiscal crises; old default definition conflated liquidity failure and debt default. Median population 21,788 vs 574; delivered trade 18 vs 18; best terminal rank 224 vs 225. The new model is more restrictive and is **not balanced for late game**. Dying populations can have high food coverage simply because demand has collapsed. A successful sustained growth path to great-power status remains unproven. Migration-oriented scripts attracted zero migrants given inadequate jobs/housing/water. A separate 36 km² Australia parcel test started with 118 people, reached 176 after 4 years and physically received 54 migrants; the water shortage later stopped migration. Future work: economic scaling and sustainable demand, productive housing/job investment, water and power underinvestment, intelligent build/import planning, calibrate demographics and long-run world growth.
The autonomous observer completed another 2,400 months, 242 actors, 74 unsettled foreign shipments, 782 alliance memberships; 7.68bn → 26.91bn world inhabitants (unrealistic long-run growth; demographic calibration required); relative stock 4.60e-14 / cash 1.82e-14, restore equality true. Duration 37.342s, local machine, no physical Windows benchmark. Raw observer result: foundations-observer.json.
## UI
Chromium headless, local HTML; a procedural control-level flow exercised sandbox founding, port/farm construction, dispatch, education law, treaty, annual worker tick, expansion, text-preview and tax execution, autosave, load and reload, observer. No JS errors on final run. CSS layout checked at 1920×1080 and 2560×1440; actual rendered boxes logged in foundations-browser-results.txt. Early build had grid toggle and mouse click timing failures; final layout and control callbacks verified, no human desktop usability evaluation. Shipment success/arrival and harvest are separately asserted in engine tests. A v2 save after 24 months migrated and advanced 12 months with balanced ledger. Physical Windows runtime execution not yet performed locally.
## Release gate
Playable technical preview, not a balanced release. Unsigned official Electron binary repackaged; verify checksums. Windows launch pending user/CI smoke.
