# SOVEREIGN 0.4.0 Alpha — Rise of Nations

**Windows 10/11 x64, portable and offline (unsigned alpha).** Unzip the entire archive into a writable folder, keep the runtime files together, and launch SOVEREIGN.exe. Allow about 550 MB free disk space; recommended 8 GB RAM and 1920×1080 or 2560×1440. These are practical estimates, not hardware benchmarks. No registration, paid API or internet needed. Verify SHA-256 before running. Windows may warn about the unsigned executable. Native saves/backups/error logs use the user data directory (typically %APPDATA%\SOVEREIGN). The standalone HTML opens in a current desktop browser; JSON export/import also works there. No installer is included. Do not overwrite an older campaign; export a backup before migrating a 0.3 save.

**RU:** Распакуйте всю папку, запустите SOVEREIGN.exe. Старые сохранения 0.3 можно импортировать из JSON; создайте резервную копию. Играть можно офлайн. Пробел — пауза; F5 — сохранение; Esc — меню; 1–8 — разделы. В настройках — русский/английский, режим окна, разрешение, масштаб, автосохранение, предупреждения и звук действий. Ускорение времени работает через фоновый worker.

## Actual changes
- Reworked cash circulation, demand-based staffing, meaningful wages and purchases, household-funded business lending, finite bank loans, bounded foreign investment, paid repairs, seasonal agricultural production and physical supply management.
- Real regional inventories and shipment validation (road or sea, charter if possible), cargo time/cost, fuel, capacity, local same-landmass depot approximation, and precise blocking reasons. Private/public funds stay distinct.
- Reworked migration using relative net real wages, labor prospects, housing, family/student/labor aggregates, domestic migration, source-country population and household transfers. No guaranteed growth.
- Common absolute world ranking, GDP-per-capita rank, category ranks, shares, competitors, economic milestones and recognition separate from power.
- Treaty proposals, quote/counteroffer, explicit signing, expiry. Multi-action text plans with atomic preview/validation and reusable local templates. Limited clauses and local rule-based parsing; no external AI.
- Atlas-style world and interactive schematic regional canvas; construction locations and completed sites, progress, renamed capitals/regions, country search, regional shortage warnings, 5/10/25-year population estimates, contextual indicators. Optional guided tutorial tasks.
- Save migration v2/v3 → v4 after ledger checks. Captured UI playtest saves, archived Meridian regression and reproducible scripts.

## Important limitations
- This is an **alpha, not demonstrated balanced**. World domination and the complete progression from settlement to great power are not established. Long-term passive collapse and intermittent food shortage remain risks. Use the published test report for actual outcomes.
- Architecture is an aggregate monthly simulation; not individual firms, complete banking/currency systems, actual urban transport or fully realistic capital markets. Regional map is a schematic layout of model facilities, not a surveyed urban plan. Rail/river/air logistics, detailed native geography/infrastructure, historical maps and 1850 scenario remain incomplete.
- Natural Earth at 1:50m and model estimates; no exact real-world resource, population or sovereign-claim assertions. Foundation negotiations, dependent territories and wars use simplified rules.
- No functional full parliament/elections, front/occupation system, multilateral institutions, currency union or Ollama integration. Current war remains costly but basic. Tutorial is guided objectives, not a verified 20–40 minute course. No soundtrack was added; audio remains simple action effects.
- Real Windows PC playtest is required; CI executable smoke test and browser interaction are not evidence of human enjoyment. The UI still has density/translation/layout shortcomings.
- See audit-v030.md, testing-rise.md and data.md for test scope, methods and data licensing.

Zero mandatory cost. No paid hosting, external accounts or services.

## Measured validation
59/59 automated tests; 300 independent 200-year simulations (720,000 monthly world ticks), 200 matched starting cases versus 0.3. At 100 years median population 1,031 → 29,215 and median model GDP $0.60m → $69.16m; at 200 years 7 → 1 defaults and 126 → 6 campaigns with a fiscal crisis out of the matched 200. The full 300 include 4 defaults by year 200, 116 with worst-region food below 80%, and only one regional center at year 200. No regional/great power or hegemon in the 300. Additional active scripts produced another temporary regional center (rank 109); a viable path to great power remains unproven. Three 25-year interface campaigns, 19 genuine screenshots and imported test saves in the Playtest archive. See docs/testing-rise.md and raw results. Windows CI executable smoke passed on the QA branch; a physical PC test remains necessary.
