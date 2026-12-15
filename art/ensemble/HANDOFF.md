# Reel I · Local review

**Branch** `reel/ensemble` in creditunionfruitfly/tuxedoboss. Integration and merge decision stay with the project owner. No remote PR, push, tag, package or deployment.

Open the built **dist/index.html** offline. Pick **The cast → Screen tests** for the turntable, close-ups and frame slider. **Play Reel I** opens the staged loan. See [editing and export](README.md) and the [full inventory](animations.md).

![The loan in Reel I](review/loan.png)

| Review | Saved frames |
| --- | --- |
| Eye and silhouette | [Blender close-up](review/blackie-Idle-0-0-face.png) · [Game close-up](review/portrait.png) · [Run](review/run.png) · [Sneer](review/sneer.png) |
| Dispatch | [Earlier street](review/state-before.png) · [Current street](review/state-after.png) · [Phone](review/phone.png) |
| Deliveries | [Hat rack](review/hat-check.png) · [Pip and Alma](review/newsboy.png) · [High Hat](review/roof.png) |
| Curtain | [Promotion](review/boss-curtain.png) · [Band](review/chorus-curtain.png) · [Press](review/press-curtain.png) |

The PNGs are local Cycles renders and Chromium captures of the project's own game. The earlier street frame comes from the input revision. All other game frames come from the updated build. Smoke captures share a route but can differ in exposure and actor position.

## Changes and rollback

- Input `fdb5c862c8f09966cfb8db1bfc19f9ccf30d1366` on `art/cast-blockouts` retains the original WIP. Main remained at `e789bfbc30e1f3d733b76e3b48eaafb977886f03`.
- `5dfee7d6cacc7482f58e804b5dbfef466e5c92b7` adds the original Blender masters, authoring scripts, 14 GLBs, poses and inventory under `art/ensemble`.
- `0f04d5bb7c7fd63bd8ad72b81f0350f7cf453cab` embeds the cast and integrates it throughout Reel I. Changes cover `scripts/build.mjs`, `src/cast`, `src/actors.js`, `src/projector.js`, `src/main.js`, `src/look.css`, `src/sim.js`, `src/velvet`, `tests`, `art/velvet/blackie` and the README. The simulation owns the reservation clock, outcomes and inventory. Animation reads cues and samples saved actions. Story projection runs separately while cards stop gameplay. The ledger remains live.
- Switch to `art/cast-blockouts` with a clean tree and rebuild to return to the input picture. Keep `reel/ensemble` for comparison. The review commit only adds notes and captures.

## Verification · 15 December 2026

Apple M5, 10 cores, 16 GB, macOS 27 arm64. Blender 5.3.1, Node 24.24.0, npm 11.21.3 and Playwright 1.64.1.

- Clean archives passed `npm ci --no-audit --no-fund --prefer-offline`, `npm test` and `npm run build`. The test count rose from 41 to 47. Coverage includes six host rates, 16 roof returns, both club orders, three endings, night stock, rig bindings, 42 unique mesh levels, every action sample, replay after a cut and both Pip deadlines.
- The standalone HTML grew from 8,054,572 to 24,605,672 bytes. The clean rebuild matched the browser-tested file, SHA-256 `294c4a6b88bd1567d7b02217a3755cc0cd27b7369b52c100f272991282edd6b0`. Every saved Blender scene reopened and a second export matched all 14 GLBs byte for byte.
- `node art/velvet/blackie/check.mjs` found a sidestep crossover during development. The revised step passed the separation check and held maximum measured stance drift to 10.7 mm over the tested directions and details.
- After `npx playwright install chromium`, `npm run smoke` passed on direct file launch and the locally served `/tuxedoboss/` path. Desktop and phone views were inspected. Chromium required permission to run outside the macOS sandbox. The optional Blender desktop thumbnail cache was unwritable. Source files and explicit previews saved correctly.
- `node tests/ensemble-browser.mjs` operated the public controls offline, opened all 113 clips, completed each ending, continued to night shift and watched Pip deliver behind the bar. `node tests/velvet-browser.mjs` covered walking, driving, touch, overhead, fault recovery and repeat visits. Resource counts stayed at 389 buffers, 80 textures, 24 programs and nine handlers across 20 visits.
- `node tests/ensemble-profile.mjs` measured 24 WebGL submissions per second in the loan and opening street at 1280 × 720 and 390 × 844 on this Mac. The 95th percentile submission gap was 51.1–51.4 ms. This short measurement covers browser submissions only.

## Limits

The web version uses simplified fur and baked contacts. Fast cuts, extreme poses and steering can show brief intersections between clothing, furniture and props. Long trips use timed entrances and exits. The supporting cast shares a base anatomy and individually fitted designs. Scenery, props and overhead symbols retain their existing drawing techniques. Physical phones, other browsers, native packages and longer performance runs have not been validated.
