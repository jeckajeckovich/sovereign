# Runtime engineering review
This is an architectural assessment, not a benchmark of five engines. The working prototype is integrated in src/region-view.mjs and uses src/district.mjs for site geometry. No additional runtime dependencies.
- Canvas 2D / Electron. Retains offline bundle, worker and geographic hit testing. Procedural shading and isometric glyphs, CPU redraw. Appropriate for the small settlement test. Draw calls and crowding remain a risk at thousands of buildings.
- PixiJS. A plausible next step for batched sprites, water shaders and moving agents. Requires texture atlas and input migration. Relief would still need explicit geometry.
- Three.js. Strong fit for terrain meshes, instancing, lighting and orbit controls. New 3D art pipeline, hit testing and hardware QA.
- Babylon.js. Scene, lighting, animation and cameras in one runtime. Similar asset migration to Three; would need offline packaging and simulation adapter.
- Godot 4. Native editor, tile maps and 3D tools. Keeping JS engine requires bridging or moving the simulation. Highest migration cost here.
Decision for 0.5 is Canvas for compatibility and a playable prototype. No measured GPU superiority, no verified thousand-building performance. Test large worlds before switching renderer.
