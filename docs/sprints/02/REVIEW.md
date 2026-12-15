# The High Hat · Hands-on review

**Approved for merge on December 15, 2026.** The owner approved Phase 2 on `phase/02-high-hat` after the review handoff. The starting revision was `bb166fb04b26f8662bcea14ad9ddc9ea6acf6a2b`. The code and tests at `54ea00e88de4af43ccfc82cb90451f8c6f29adc2` reproduce the reviewed build. All 58 tests passed again and the rebuilt HTML matched the review copy byte for byte.

![Blackie faces the hat stand, the club host and the water tower from the gallery entrance.](../../../art/high-hat/review/wide-terrace.png)

## Play this build

On the review Mac open `.talkie/02/review.html` for the recording, frames and an offline launch button. The pinned HTML is `.talkie/02/screening/dist/index.html`. The normal project build at `dist/index.html` has the same bytes. A fresh checkout can rebuild with the commands below. The title screen offers two starts within Reel I.

### A delivery and a hatbox

Use **E** when the prompt appears. Walk with **W A S D** or the arrows indoors. Outside, **A/D** turn and **Q/R** sidestep. On a phone use the stick and **Use**. The timings below are approximate and assume walking speed. Stop on each prompt.

1. Choose **Play Reel I → Start at High Hat**. Enter the marquee on Washington with **E**. If a doorman trips you, let Blackie stand up first. The lobby opens with three tins and $2.
2. Walk up to the middle of the hall, then left to **Bell Desk**. Press **Space** or **Gag** to swap the hats. Try again after the bow. The gag scores once on this floor. Use the desk for Mrs. Pike’s missing parcel clue.
3. Walk up to **Stairs**. Press **E → Millinery**. The flight lasts six seconds. After about two seconds press **Esc → Save checkpoint**. Reload the same tab, then choose **Resume checkpoint**. Blackie should resume partway up with the same cargo. On a separate try press **E** during the flight to turn back.
4. At 14 m walk right to **Freight**, use it and select **Roof gallery**. Expect number two in line behind Post. Wait about thirteen seconds for pickup, loading, ascent and unloading. To test cancellation press **E** before boarding, step back to the grille and call again. The earlier shipment continues.
5. From the top lift walk down to the **Roof terrace** exit and use it. Toggle **M** to check the roof plan. Back in the street camera, hold **W** for about 1.7 seconds to reach **Hat Check**. Select **Bring it to the lobby**. Look for the striped box in Blackie’s paw, three tins and $2.
6. Keep facing forward. Sidestep left with **Q** for about 1.1 seconds until **Deliver tin** appears. Press **E**, then choose **Run off a copy, Pip**. Check for **two tins and $5**. The box stays with Blackie.
7. Hold **S** for about 2.3 seconds to the north edge until **Climb down**. Press **E**, then **E** again within 1.75 seconds to stop at **Mail room** at 28 m. At the right-hand **Escape** choose **Millinery**, then **Washington**. Wait for each landing. Skipping the second press runs the original ladder straight to the pavement.
8. Now facing north, sidestep west with **Q** for about 1.3 seconds to the lobby. Enter. Go up and left to **Return hatbox**. Choose **Show Pike the lining**. Check **Duplicate rent slip found**, two tins and $5. Leave by the bottom door. Continue to Alma or hire Pip through the ledger. The press ending includes Pike’s slip.

### Other checks

- **Touch return with every tin.** After step 5 back straight to the gallery, enter, walk up to the centre freight door and choose Lobby. Walk down and left to the desk. Hand it over sealed. Three tins and $2 should remain. Try leaving the box with the roof host in another take.
- **Without the lift.** From the lobby take the left stair doors through 14 and 28 m to the roof gallery. Return through the gallery or by the outside ladder. The two middle floors each connect to both neighbouring heights by stairs and escape. At street level try both Washington and Shipping. Each has a matching entrance. On stairs Use reverses direction. The escape changes direction at a landing.
- **Two additional addresses.** Start with **Take the satchel** facing north on State. Back south for 1.75 seconds and sidestep left for one second to enter **Finch Rooms**. On a fresh start sidestep left for 2.6 seconds, then go forward for 1.3 seconds to enter **Loop Motor Works**. Walk up to each counter, choose an answer and leave through the marked exit. These are visitors’ choices and a vehicle inquiry. They carry no charges.
- **Original route.** The Paw on State still offers the rack or a bypass. Either club can go first. The final tin stays reserved for the Canary. See the [route plate](../../../art/loop.svg) and [game instructions](../../../README.md).

## What to review

Check that the three doors are easy to tell apart, the first freight wait is understandable, the camera keeps Blackie and the box visible, and the ladder’s next-stop input feels manageable. Report the device, route and last visible prompt with any issue. [Street Department](../03/GOAL.md) starts from the merged result. [Print Room](../04/GOAL.md) stays behind its own dependency gate.

## Evidence

| Check | Result |
| --- | --- |
| Original checkout | Clean main and origin verified. A clean archive passed npm install from the lockfile, all 47 original tests, the build and desktop and phone smoke. The original build was 24,605,672 bytes. |
| Phase 2 clean candidate | Clean archive plus the phase changes. All 58 tests passed including 11 dedicated fixtures. Build and route plate matched byte for byte with the working tree. |
| Exit and cargo fixtures | Independent stair and escape round trips with zero freight calls. Cancelled pickups, stale choices, queue order, full car, live ledger, paused car and pending shipments checked. Three, two and one tin returns, direct climb and intermediate stops, and a Pip arrival during a climb all exercised. |
| Camera and clock | More than 6,000 roof positions and headings sampled against solid proxies. Hands, feet and head projected. Hall, lift and stair framing at four aspect ratios. Checkpoint replays at 24, 30, 60, 90, 120 and 144 Hz. Simulation remains at 24 Hz. |
| Playable HTML | Standalone offline file and a local server at the Pages project path. Keyboard 1280 × 720, simulated touch 390 × 844 and 844 × 390, plus a WebGL-disabled overhead run. Same-tab reload in mid-flight. Local narrow touch run at 320 × 568. |
| Reel I | Browser replays for all three endings and night shift. Velvet Paw walk, drive, touch, overhead and forced room failure. Stable buffer, texture, program and handler counts over twenty repeat visits. Smoke also exercises the ledger, mute or sound paths, map and film-wear toggle. |

On this candidate the existing wall-clock profile measured 24.01 WebGL submissions per second on State Street at both 1280 × 720 and 390 × 844 in Chromium on the M5. The 95th-percentile submission gap was 51.3 ms for each. The two views peaked at 228 and 151 draw calls respectively. These are short desktop samples of the street, with the phone viewport emulated.

The original stair test found a lock on arrival. Clearing the completed flight restored control. The gallery previously forced a steep downward camera. The gallery and kiosk now cut away when between Blackie and the lens. A real-time software launch also exposed a rival striking during the first door prompt. The High Hat start places that rival at Shipping. During a fall the HUD now waits for Blackie to stand.

### Build and repeat

Apple M5, 16 GB, macOS 27 arm64. Node 24.24.0, npm 11.21.3, Playwright 1.64.1, Chromium 156.0.8078.4. Browser route fixtures supply timed keyboard and touch inputs without writing simulation state. The recording loads the mark in the pause menu. Non-recorded runs reload the page.

```sh
npm ci --no-audit --no-fund --prefer-offline
npm test
node scripts/plate-map.mjs
npm run build
npx playwright install chromium
npm run smoke
node tests/high-hat-browser.mjs .talkie/02/replay wide,phone,landscape,flat,narrow
node tests/ensemble-browser.mjs .talkie/02/replay-ensemble
node tests/velvet-browser.mjs .talkie/02/replay-paw
node tests/ensemble-profile.mjs
RECORD=1 node tests/high-hat-browser.mjs .talkie/02/movie wide
git diff --check
```

The Mac runs smoke in separate clean folders to preserve existing root screenshots. For the second launch run `node scripts/serve.mjs` and set `PLAY_URL=http://127.0.0.1:4173/tuxedoboss/` for smoke and the High Hat fixture. The served file must compare equal to the build. SHA-256 of the 24,643,261-byte review HTML is `b8fdc71b0e7d1d93daf46fe57eed464df2028cc57f8c6d184fdf0b26411c56df`.

### Scope and limits

- Original code-built architecture, signs, fixtures, gag and dialogue use the existing project cast, lighting pipeline and licensed assets. [Review stills](../../../art/high-hat/review) and the local silent recording at `.talkie/02/route/High-Hat.webm` are captures of this project. State Street before and after use the smoke route on main and this branch. Raw local evidence stays under `.talkie/02/`. No new third-party media or music.
- Buildings and addresses are fictional placements in the compressed sixteen-block Loop. Shop windows use transparent glazing over recessed displays. Upper façades remain textured. Interior rooms use cutaways and transitions. The hatbox adds consequences to the three existing endings. The visit to Finch and the trade board introduce later stories. Measured districts, the Blender streetcar and vehicle transactions belong to Phase 3. Apartments and long-lived saves belong to Phase 4.
- The checkpoint holds one whole take in session storage per tab. If storage is denied it survives only in memory until reload. It has no cross-device sync. Camera checks cover the High Hat routes and sampled obstructions. Touch is browser emulation. Physical phones, native packaging, remote Pages and public deployment were outside this review.
- Changes are confined to `src/hat/`, the simulation, projector, city, UI, map, route plate and generator, two High Hat tests, phase notes, README and review stills. The review Mac retains the pre-approval diff and patch in `.talkie/02/`. To roll back after integration, revert the Phase 2 merge with `git revert -m 1 <merge-sha>` on a fresh topic branch, repeat the checks and submit the rollback for review.
