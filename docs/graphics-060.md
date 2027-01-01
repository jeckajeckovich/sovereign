# Living Settlements · renderer experiment

A flat 960 × 540 test scene with stylised terrain strips, water, trees, static shadow and sunlit faces, road rows, a moving vehicle and a scripted horizontal pan. One 60-frame sample after ten warmup frames per fresh headless Chromium process on Linux with software rendering. RSS is summed across Chromium processes, includes browser overhead and may count shared pages twice. Frame rate includes requestAnimationFrame pacing. No discrete GPU, dynamic lighting, interactive camera or full 3D comparison. Results do not predict game frame rate on Windows.

| renderer | 100 houses FPS / MiB RSS | 1000 houses FPS / MiB RSS |
|---|---|---|
| Canvas2D | 60.0 / 293 | 60.0 / 316 |
| PixiJS 7.4.3 sprites | 60.2 / 327 | 57.6 / 372 |
| Three.js r160 instanced planes | 60.0 / 302 | 17.2 / 323 |
| Godot 4.8 | no display | no display |

Godot loaded the same JSON with Node2D. Xvfb failed to bind its local sockets. Headless static memory 121143862 and 122591350 bytes. This counter is not comparable to RSS. Headless process ticks excluded from FPS. Canvas retained for this release due to the measured flat scene, existing integration and offline compatibility. Three results are specific to this implementation.

Run bench.mjs in a scratch directory with Playwright Chromium, pixi.js (the PixiJS 7.4.3 dist/pixi.min.js bundle) and three.js (r160 build/three.min.js). Original run used @sparticuz/chromium executable and launch flags. Then run godot --script bench.gd -- 100.json and repeat with 1000.json. For a displayless diagnostic add --headless.
