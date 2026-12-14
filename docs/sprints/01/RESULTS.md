# The Velvet Paw · Sprint 01 results

**Recommendation** · Ready for owner review on `sprint/01-velvet-paw`. The street sale is now a walk through a real door. Blackie can turn the hat rack, walk around it or leave. Alma gives one receipt. If Pip takes the job, the club stays open and Alma knows it is his order. No extra district or story reel.

**Accepted integration SHA for VP01–VP12** · `16e142bfe463f9e7d26301e6d0365b00ba634f03` in `creditunionfruitfly/tuxedoboss`. Two documentation commits cover this report, the [PR description](PR.md) and the direction of the trade in the README sprint table. Protected gameplay `a57e2952736950bba2e5d4e624dc137622ae57b2` is an ancestor of the clean input `ec251e8d73eada7f7b8fcd5cff3e35378db2652f`. The intervening changes cover the packet, README, ignore entry, ledger and ledger tests. Main and the packet are intact.

Open `dist/index.html` after building. The local review gallery at `.talkie/01/compare.html` pairs tick 110 on State, face and back views, the turntable, film wear, both full approaches and the handoff. Evidence paths below are relative to the ignored `.talkie/01/` unless they name tracked source. Captures, diagnostic helpers and raw samples stay on the test Mac. For a full record of the browser checks see `screen/MAESTRO.md`. Fresh checkouts can repeat the tracked fixtures and public routes.

## Acceptance

| ID | Result · reviewer | Observation | Evidence |
| --- | --- | --- | --- |
| VP01 | PASS · Master, Engine | From State and Washington, Blackie reached the east door from the south on foot at tick 171, or drove past, parked and reached the entrance again on foot at tick 115. Repeated Use and held keys left the sedan parked and the east sidewalk clear on return. Checked 1,920 parking poses and 524 adjacent-car cases. | `screen/walk.webm`, `screen/drive.webm`, `screen/routes.jsonl`, `join/review.log`, `tests/velvet-route.test.mjs` |
| VP02 | PASS · Master, Artist | Blackie ducked under the hat at tick 16. The hats exchanged places. A completed spin awarded one gag at tick 36. Either aisle, interruption or blocked landing gave an 18-tick hat tip with movement restored. | `screen/walk-{room,duck,spin}.png`, `screen/edge/pip-interrupted.png`, `screen/inventory.jsonl`, `tests/velvet-motion.test.mjs` |
| VP03 | PASS · Master, Storyteller | Leaving early kept three tins and $2. The inventory trace paused at tick 303. Alma accepted the tin at 304, leaving two tins and $5. Pip’s reserved drop paid at 504 for two tins and $4. Same-tick arrival, refusal, retry and returning after service never produced a second payment. | `screen/inventory.jsonl`, `screen/edge.log`, `screen/native.log`, `tests/velvet-{route,state}.test.mjs` |
| VP04 | PASS · Master, Engine | 41 tests passed. Six walks covered both club orders and all three endings, with refill and a full night cycle. All 16 roof returns passed. With either Pip job and either rent-book choice, carried tins + deliveries in transit + receipts stayed at three. Two receipts left one tin and $8/$7/$6 for zero/one/two hires. Only copy enabled the $4 press. | `screen/tests.log`, `screen/inventory.jsonl`, `tests/game.test.mjs`, `tests/velvet-route.test.mjs` |
| VP05 | PASS · Master | Keyboard, mouse, touch, focus loss and hidden prompts checked. Desktop 1280 × 720, portrait 390 × 844, landscape 844 × 390 with and without WebGL plus 320 × 568 and 568 × 320. The overhead route entered, bypassed, paid and returned. The compact repair separated captions, map and stick. Phone sizes used emulation. | `screen/public.log`, `screen/phone-card.png`, `screen/flat-room.png`, `screen/edge/`, `tests/velvet-browser.mjs` |
| VP06 | PASS · Maestro, Master | Fitted satchel, coat, blaze, ears and whiskers visible in both sets. No visible crossing or planted slide in reviewed poses. Maximum planted drift was below 10⁻¹⁵ m in the rig fixture and 1.07 × 10⁻¹⁴ m in the extended sidestep check. Street and club rigs use 12,907 and 6,539 triangles respectively, 10 draws each. The overhead view uses a symbol. | `survey/plates/`, `screen/plates/`, `screen/club/plates/`, `screen/budget.log`, `look/fixed/review.log` |
| VP07 | PASS · Master | Identical 360-tick replay hashes including collision, state and event order at 24/30/60/90/120/144 Hz. The film uniform followed the simulation. Both clean plate repeats were byte-identical. All 117 PNGs had neutral RGB. | `screen/cadence.json`, `screen/rgb.json`, `screen/plates.log`, `screen/club.log` |
| VP08 | PASS · Master, Storyteller | Muted cards and physical cues remained legible. Latch, felt, tin and slip use distinct filters with eight simultaneous sources at most. One receipt cue, no extra clap on resume or re-entry. Observed receipt filter counts for walk, drive, muted portrait, muted overhead and recovery were 1/1/0/0/1. | `pit/review.log`, `screen/public.log`, `screen/edge.log`, `src/velvet/cues.js` |
| VP09 | PASS · Master | Same street trace and camera on the same Mac. See timings and variance investigation below. | `survey/median.json`, `screen/median.json`, `review/performance.log` |
| VP10 | PASS · Master | Clean install, tests and standalone build reproduced the HTML byte for byte. Direct file and local Pages path passed both smoke views. Each offline route loaded one document. No service worker or duplicate asset fetch. The Mac QA WebView entered the club from State and returned with inventory intact. | `screen/{ci,tests,build,pack,native,native-build}.log`, `screen/file/`, `screen/subpath/` |
| VP11 | PASS · Master | Twenty repeated visits including pause held at 352 buffers, 51 textures, 17 programs, eight tracked listener registrations and a coarse 19.3 MB JS heap. No uncaught errors. A missing parquet asset returned Blackie safely with three tins and $2. The overhead retry completed the drop. | `screen/resources.json`, `screen/fault-recover.png`, `screen/public.log`, `tests/velvet-browser.mjs` |
| VP12 | PASS · Master | Reviewed the diff against the sprint input, provenance, package scope, risks and rollback. No data migration. Owner decision pending. | `review/paths.txt`, `RUN.md`, `checkpoint.json`, [PR description](PR.md) |

## Street performance · VP09

Maestro replayed the [fixed input loop](CONTRACT.md) with the same default camera, sound, film wear, WebGL2 MSAA and 1280 × 720 viewport at DPR 1. The 30-second warm-up preceded three consecutive 60-second windows. Six passes by the entrance per window kept both versions on common ground. The numbers describe the street, with no claim about club or phone timings.

The in-memory probe drives the production page and times the game callback through WebGL submission. GPU timer queries cover the scene and film passes, excluding DOM composition. Each slash pair gives p50/p95, with percentiles taken at floor((N−1) × p). Median rows take the middle of the three window values per column. Each window supplied 1,440 GPU measurements. Exposures count canvas submissions to Chromium. The probe cannot observe physical scanout. A hold is a host callback between exposures. A miss is a skipped simulation frame ID.

| Build · run | CPU ms | GPU ms | Exposures | Holds | Misses | Calls | Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Input 1 | 1.90/3.10 | 2.025/3.683 | 1,440 | 2,160 | 0 | 166/244 | 90,748/97,882 |
| Input 2 | 2.40/3.40 | 1.976/2.743 | 1,440 | 2,160 | 0 | 166/244 | 90,748/97,882 |
| Input 3 | 1.60/2.60 | 1.876/2.206 | 1,440 | 2,160 | 0 | 166/244 | 90,748/97,882 |
| **Input median** | **1.90/3.10** | **1.976/2.743** | 1,440 | 2,160 | 0 | 166/244 | 90,748/97,882 |
| Paw 1 | 2.40/3.40 | 1.998/4.469 | 1,440 | 2,160 | 0 | 149/227 | 94,545/101,679 |
| Paw 2 | 2.60/3.30 | 1.998/2.341 | 1,440 | 2,159 | 0 | 149/227 | 94,545/101,679 |
| Paw 3 | 2.60/3.30 | 1.996/2.123 | 1,440 | 2,159 | 0 | 149/227 | 94,545/101,679 |
| **Paw median** | **2.60/3.30** | **1.998/2.341** | 1,440 | 2,159 | 0 | 149/227 | 94,545/101,679 |

All 4,320 paired submissions agreed on frame ID, position and slip count. Neither timed trace had a CPU or GPU sample over 41.667 ms. The single HTML grew from 8,023,393 to 8,054,572 bytes (+31,179, 0.39%). Its SHA-256 is `5e91ba68d20d33ef3b87fb21bf702db1d5b1be6c98f437653ff194bd2b2da4a1`.

### Timing investigation

* Median CPU p95 rose 6.45% and GPU p95 fell 14.65%. CPU p50 rose 0.70 ms (36.84%). The new street view submits 17 fewer calls and 3,797 more triangles at both percentiles.
* CPU p95 in window 3 rose from 2.6 to 3.3 ms. The baseline third window ran faster than its first two. Candidate windows were within 0.1 ms of each other. Across all samples CPU p95 moved from 3.2 to 3.3 ms. At z < −23 m it fell from 2.8 to 2.4 ms. Farther away it rose from 3.3 to 3.4 ms. CPU p95 during the separate warm-up rose from 2.3 to 3.7 ms. The increase was most evident away from the entrance.
* GPU p95 in window 1 rose 21.3%. Pooling all three windows also showed a rise from 2.767 to 3.195 ms (+15.5%). In the first minute both near and far p95 were elevated at 4.56 and 4.44 ms. Samples over 4 ms fell from 121 to 16 to 2 across the three identical windows. By window 3 near and far p95 were 2.04 and 2.13 ms. Peak GPU time was 8.30 ms. The cause remains uncertain. Repeat the measurement on slower hardware before wider distribution.
* Local evidence includes `survey/` and `screen/` with `warmup.json`, `run-{1,2,3}.json` and `median.json`. See `review/performance.log` and `review/gpu.log` for the frame comparison and breakdown. Repeat locally with `node .talkie/01/master/compare-runs.mjs`.

## Reproduction

Use Node 24.24.0 and npm 11.21.3. On macOS 27.0 arm64 the host was an Apple M5, 16 GiB, Git 2.56.1, Xcode 27.2, Cargo and Rust 1.100.1. Chromium 156.0.8078.4 used ANGLE Metal via Playwright 1.64.1. The machine defaulted to Node 26, so both runs selected an existing local Node 24 binary. Blender, Krita and GIMP were absent. All shipped models were built in code.

```sh
npm ci
npm test
npm run build
node scripts/plate-map.mjs
node art/velvet/blackie/check.mjs
npx playwright install chromium
npm run smoke
mkdir -p .talkie/01/verification/file
cp loop.png phone.png .talkie/01/verification/file/
PACED=1 node tests/velvet-browser.mjs .talkie/01/verification
npm start
# Second terminal from the same checkout
PLAY_URL=http://127.0.0.1:4173/tuxedoboss/ npm run smoke
PLAY_URL=http://127.0.0.1:4173/tuxedoboss/ node tests/velvet-browser.mjs .talkie/01/served flat
```

The Chromium installer initially stalled during the survey in the sandbox. The authorized retry used the local Chromium installation. A clean `git archive` of the candidate built byte-identical HTML. The screen runner used `node scripts/serve.mjs` directly against those bytes. The public browser fixture controls frame scheduling and observes resources while driving normal key, pointer and touch events. No input shortcut or test API ships in the game.

For the local Mac probe we copied the unchanged shell into the ignored host folder, fetched Rust dependencies there, generated icons with the pinned CLI and compiled both an unmodified debug binary and an observed QA copy. The second build added a WebView input and observation hook to the disposable Rust copy. It loaded the exact distribution HTML. On the original test machine, commands and sources live in `host/prepare.sh`, `host/probe.js` and `master/screen.sh`. The initial icon command could not write the default npm cache and succeeded using a local cache.

```sh
mkdir -p .talkie/01/host/dist
git archive HEAD src-tauri | tar -xf - -C .talkie/01/host
export CARGO_HOME="$PWD/.talkie/01/host/cargo"
cargo fetch --manifest-path .talkie/01/host/src-tauri/Cargo.toml --target aarch64-apple-darwin
npm_config_cache="$PWD/.talkie/01/host/npm" npm run tauri -- icon art/mark.svg --output .talkie/01/host/src-tauri/icons
# The local prepare.sh copies dist/index.html and builds twice in the disposable src-tauri
# directory with cargo build --offline -j 4 --features tauri/custom-protocol.
bash .talkie/01/host/prepare.sh
# From the repo root, Maestro launched the instrumented copy
.talkie/01/host/qa-host
```

No signing, publishing, CI or repository control changes. The Mac was the physical test target. Portrait and landscape phones were emulated. No physical mobile device, non-Mac native host, distribution package or human mix audition was validated.

## Handoffs

Master integrated six topic worktrees into one sprint checkout. Master coordinated four concurrent slots, with no nested delegation. The Engine worker also acted as Animator. Maestro was the sole GUI operator and also acted as Storyteller. Environment had its own worker. Master covered Artist and Composer. Reviews paired distinct operators. The final decision belongs to the owner. Worktrees follow `s01/<task>` in `/tmp/talkie01-<task>`. The ignored ledger, `RUN.md` and command logs record attempts, timing and ownership. All source tasks passed review. Hardware limits and the VP09 timing variation above remain the open risks. After each handoff Master used `node scripts/sprint01.mjs next`.

| Task · owner → reviewer | Base → submission | Verified evidence and next dependency |
| --- | --- | --- |
| survey · Maestro → Master | ec251e8 → ec251e8 | 11 tests, both smokes and timed route. Master repeated fixtures and verified survey/SHA256SUMS. Next contract. |
| contract · Master → Engine | ec251e8 → 740d4c0 | [Contract](CONTRACT.md), both arrival positions and Pip checks. Next script, corner, state and look. |
| script · Storyteller → Master | 740d4c0 → a34e153 | 4 tests, 12 responses. script/review.log. Integrated 762ba66. Next pit and join. |
| state · Engine → Storyteller | 740d4c0 → 6bf251a | 7 tests and 31 recovery cases. state/review.log. Integrated 8242b9d. Next motion. |
| corner · Environment → Animator | 740d4c0 → 015f0c5 | 3 room tests. 1.16 m centre clearance on either side. corner/review.log. Integrated bde181c. Next motion. |
| look · Artist → Maestro | 740d4c0 → 55a8e1e → 1073f11 | Sidestep collision and detached trim led to a second pass. Both sides retained 3 cm lateral clearance over 240 ticks. look/fixed/review.log. Integrated 0ee515d and f5a08b4. Next motion. |
| pit · Composer → Storyteller | 762ba66 → a779c32 | 3 effect tests and two event traces. pit/review.log. Integrated 91f40e0. Next join. |
| motion · Animator → Artist | f5a08b4 → 567d348 | 4 tests for contact, camera, interruption and exchange. motion/review.log. Integrated b458888. Next join. |
| join · Master → Engine | b458888 → 30ed3c5, ce26771 → c7f76d7 → 16e142b | First review caught a late pact, repeat boarding and unavailable hires. Updated ledger availability and the timing of the movement lock. Rechecked 524 adjacent-car cases, 9 routes and compact CSS. join/engine.log, join/review.log, join/compact.log. Next screen. |
| screen · Maestro → Master | c7f76d7 → c7f76d7, then 16e142b → 16e142b | Both builds screened at their own SHA. The extra 320 × 568 check reopened join for HUD spacing. Preserved the first results in screen-c7f76d7. Current evidence in screen. Next review. |
| review · Master → Maestro | 16e142b → documentation only | This report and [PR draft](PR.md) in 4a09168. Maestro flagged an older roadmap line reversing the trade. The local ledger records the follow-up documentation SHA and review verdict. See review/maestro.log. Next owner decision. |

To repeat each feature check except the rig, use `node --test tests/velvet-<lane>.test.mjs` with lane dialogue, state, room, cues or motion. The Artist uses `node art/velvet/blackie/check.mjs`. Join uses `node --test tests/velvet-route.test.mjs`, `npm test` and `git diff --check ec251e8 HEAD`. Maestro’s first touch script tried the street gag too late and met the rival. Replaying at tick 42 cleared him. That correction affected the test input only.

## Changes and provenance

* `src/sim.js`, `src/main.js`, `src/look.css` and `src/velvet/{state,dialogue}.js` handle the door, live ledger, controls and paused choices. The final tin stays reserved. No save migration.
* `src/{city,actors,projector,map}.js` and `src/velvet/{room,blackie,motion}.js` add the storefront, cast and cutaway. Procedural models and lettering use existing Three.js. See the [rig](../../../art/velvet/blackie/README.md) and [room](../../../art/velvet/room/README.md) notes. Period references inform the setting, the coordinates are game measurements, and the club is fictional. No archival image was copied. `scripts/plate-map.mjs` regenerated `art/loop.svg`.
* `src/velvet/cues.js` shapes the existing synthesized noise through the mono pit. The music remains Scott Joplin’s *The Entertainer*, John Stark 1902 edition, US public-domain composition, the project’s existing abbreviated instrumental reduction in `src/pit.js`. No sampled performance, third-party arrangement, vendor account or paid session. Both embedded concept pictures match the originals. Three.js license retained.
* Tests extend `tests/game.test.mjs` for the new door, add six Velvet fixture files, a rig check and a browser replay. README and the sprint documents record controls and ownership. No original packet files, orchestration tests, dependency manifests, shell permissions, deployment or signing settings changed.

## Owner decision and recovery

Keep this branch local pending authorization to push and open a PR against main. Check `node scripts/sprint01.mjs status` and `git diff --stat ec251e8 HEAD` for the final local handoff. A reviewed merge triggers Pages. Recheck the deployed project path, new door, receipt, overhead access and return. There is no native release step. To roll back before merge, keep main at the original input and rebuild in a separate checkout. After merge, use a reviewed revert of the sprint change, preserving later work. Restore the street-only transaction, original rig, map caption, fixtures and source docs together. Verify against ec251e8 using `npm ci`, `npm test`, `npm run build`, both smoke paths and the old first drop on State. The rollback oracle is a street delivery followed by Pip’s card with two tins and $5.
