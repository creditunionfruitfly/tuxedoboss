# Reel I · Open the Velvet Paw on State

## What changes

Blackie can park and walk through the door on the east side of State. At the coat check he can duck under a rotating pair of hats or walk down either aisle and watch the porters tip them. Alma Bell offers one receipt for a tin. Blackie can also leave without trading or send Pip. The exit leads back to the same sidewalk. Indoor arrows and the stick move in screen directions.

The club reuses the 24 Hz simulation, monochrome projection and instrumental cue. Blackie has a fitted satchel and a new distance-based walk. An overhead plan provides the same interactions if WebGL is unavailable.

## How to review

1. Build with Node 24 using `npm ci && npm test && npm run build`. Open `dist/index.html` directly or use `npm start` and open `http://127.0.0.1:4173/tuxedoboss/`.
2. Follow the arrow north. Move right to the lit door. Press E or Use. Step up to the rack, press Space or Gag, then walk around either side. Talk to Alma with E and choose **Hand Alma a tin**. Check that the receipt leaves two tins and $5. Answer Pip, then return through EXIT.
3. Reload and try the other aisle while muted, or send Pip from the ledger and visit while he runs. Press M for the overhead route. Each story playthrough should produce just one Paw receipt.
4. With Playwright Chromium installed, run `npm run smoke` and `PACED=1 node tests/velvet-browser.mjs`. See `docs/sprints/01/RESULTS.md` for device coverage, timing and evidence.

## Checks and risks

41 tests passed. File and project-path smoke, both approaches, emulated touch, overhead recovery, twenty re-entries and a local Mac Tauri QA launch passed. No physical phone or signed package was tested.

The 24 Hz street trace submitted all 4,320 exposures. On the M5, median CPU p95 went from 3.10 to 3.30 ms. GPU p95 varied by window. The first minute was slower and the median fell from 2.743 to 2.341 ms. The HTML grew by 31,179 bytes. Check performance on slower devices before wider distribution.

## Scope and release

The tested gameplay commit is `16e142bfe463f9e7d26301e6d0365b00ba634f03`. The handoff and README correction are separate documentation commits. No new dependency, permission, release workflow, save format or district. No vendor media or paid audio.

Request owner review against main. A merge deploys Pages. Verify the title, first drop, ledger and overhead view on the deployed subpath. If a route regresses, revert this PR through review and repeat the smoke and street checks. Native signing and publishing are outside this change.
