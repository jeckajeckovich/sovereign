# Audit 0.3.0 → 0.4.0 — Meridian investigation
Base: ab94c0ef3d936be22750ce9d66afc381328d967e. The archived 2037 checkpoint from the actual UI campaign (month 121) is reproduced in tests/fixtures/meridian-2037-v3.json.gz. The 2052 save from that earlier playtest was separately imported into 0.4 without resetting balances. No fabricated 2037 reconstruction or new investment was applied to the replay.

## Matched continuation, 180 monthly ticks
| Measure | 2037 shared state | 2052 engine 0.3 | 2052 engine 0.4 |
|---|---:|---:|---:|
| Population | 2,970.58 | 1,927.51 | 3,720.67 |
| Annual GDP, model USD | 25,349,763 | 1,662,326 | 22,437,826 |
| Treasury | 19,249,730 | 22,594,297 | 30,836,967 |
| Power rank | 177 (old formula) | 187 (old) | 203 (new) |
| Secondary-region employment | 0 | 0 | 100.77 |
| Secondary-region drinking-water coverage | 0% | 0% | 100% |
| Worst regional food/water | food 100%, water 0% | food 100%, water 0% | food 100%, water 100% |

The population reduction in the old continuation was 35.1%; GDP reduced 93.4%. The new continuation increases population by about 25.3% and retains 88.5% of its inherited GDP by the endpoint. It does not restore the old rank; ranking methodologies differ and the relative world economy grows.

## Root causes — not a coefficient-only patch
- **Treaty cliff.** Two ten-year trade agreements expired near month 121. Former service exports depended almost solely on active treaties; trailing annual GDP imploded even though buildings remained. Trade access is now graduated: real, limited foreign demand and payments remain possible without a treaty, with discounts, visa and recognition depending on agreements.
- **Broken circulation.** Cash in the treasury and household savings did not automatically fund payroll, supplies or repairs in a region that ran out of business liquidity. Imported and locally bought goods now debit the correct payer; actual purchases, current sales and wages circulate money. Private investment can use household savings with recorded matching claims and repay from actual surplus, limited finite-bank credit, and actual foreign-company investment. No free transfers at each tick; treasury aid requires a delegated policy and reserve. Profit taxes use positive operating surplus, not sales alone.
- **Idle payroll and utility oversupply.** All installed jobs were paid even if machinery lacked input or sales, and water/power had fixed operating demand unrelated to actual activity. Demand-based staffing allocates scarce workers and cash to utilities first, then active capacity; production, power, irrigation and household water demand are physical. Repair consumes equipment and wages. No births or initial capital were increased to fix the replay.
- **Isolated acquired region.** The 2037 secondary parcel had zero business cash, zero employment, no port, empty water inventory and no delegated policy. Domestic dispatch previously depended on inappropriate national-centroid sea/road routing and could deadlock when the recipient had no bunker fuel. New geographic endpoint and same-landmass depot logic, physical regional stock and transport caps, external carrier fuel, charter cost, transit delay and delegated emergency funding address this. Acquired regions inherit the primary policy unless configured differently. The replay has two regions with positive employment, food and water.
- **Migration.** Earlier vacancy checks, disease/food/water feedback, low relative wages and lack of housing restricted attraction. The new model tracks source-country payments and population flows, food, water, relative net real wage, housing, skills, health, stability, access and visa cost; aggregate family/labor/student flows and domestic moves are bounded. Small states still may shrink; migration is not a guaranteed bonus.
- **Misleading food metric.** Food consumption alone reported 100% even when one region had no water. Weighted national food remains a separate measure; the interface also shows worst regional food and water, power and granular warnings. No claim that one shortage represents another.
- **Rank comparability.** Former diplomatic/trade counters were asymmetric between player and foreign states. 0.4 uses the same absolute normalization and global shares for 243 participants (242 original actors plus player), with separate GDP-per-capita rank. Diplomatic ties scale with economic size/recognition. The 2037 state is rank 197 under the new formula despite unchanged state variables; rank differences across versions must not be interpreted as pure economic deterioration.

## Accounting and remaining caveats
The old archived replay did not demonstrate disappearance of money in the total ledger. The defect was the distribution and use of existing money; the state budget was not a proxy for the country's economy. Both versions track material sources/sinks and aggregate money; 0.4 adds household investment loans and bounded business finance, not a full double-entry banking economy. Acquisitions debit seller area, cash, stock and population; synthetic geography, market valuations and foreign GDP remain approximations. A financial institution, company-level bankruptcy, political parties, interstate war fronts and complete private markets are not implemented.

Reproduce: `node scripts/replay-meridian.mjs release/SOVEREIGN-0.4.0-Meridian-2052.json`. The annual audit snapshots are in meridian-rise-replay.json; regressions in tests/rise.test.mjs. The archived 2037 fixture is a real game save, not a real-world dataset.
