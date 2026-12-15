# Street Department · owner screening

**Approved for integration on 15 December 2026.** The owner authorized publication and merge of `phase/03-street-department` from the Phase 2 baseline `51c3dbeb89f4dcaaa5a1259f443a4de3ab089e4a`. No Phase 4 changes are included.

![Blackie at the open doors of Madison car 28](../../../art/streetcar/review/wide-platform.png)

Open the local screening page at `.talkie/03/review.html` for the frozen standalone build, short silent recording, before and after stills, route diagram and patches. From a fresh copy, run `npm ci` and `npm run build`, then open `dist/index.html`. The film and all its playable assets are embedded. [The street plate](../../../art/loop.svg) and [survey ledger](SOURCES.md) describe how the set was built.

## A short take

1. Choose **Play Reel I → Street Department**. The original State and High Hat starts are still available. At the State stop, press **E** or **Use**. Take the proofs. Choose **$12 cash**. The job stays separate from the three tins.
2. Use the stop again and choose Franklin. Car 28 runs in both directions. Wait for the right direction, step aboard and let the doors close. **E** cancels a wait. Ring in motion before Clark to alight there. Use the curb again and choose Franklin. The map shows a solid Madison line, a dashed elevated circuit, parked cars and moving traffic.
3. At Franklin, **Use → Deliver the proofs → Run the extra edition**. Expect $14, three tins and a lead for the Clarion. The street book keeps the result in **Read the dispatch**. It also appears on the Reel I closing card.
4. Press **G** or **Streets → Keys & titles → Order or trade**. Buy the $4 Club coupé. Open the same menu to buy the $6 Panel van. The papers list both titles and $4 remains. Pause and **Save checkpoint**. Reload the same tab, choose **Resume checkpoint** and verify both titles, cash, selected vehicle and parking.
5. Select the coupé under **Choose a vehicle**. From Franklin’s stop, head west on Madison, toward the end of the rails. On the recorded route, holding **R** for roughly four seconds sidesteps to the car. Press **E** to enter. Tap **W** toward Franklin, brake with **Space**, turn south with a horizontal drag and drive past Adams to Jackson. Brake, park with **E** and walk away. Keep the Madison rails clear when parking. **Recall to curb** moves the selected car to a free spot near you.
6. With the coupé selected, quote the $7 Lake roadster. Trade the coupé for a $3 allowance and pay $4. Sell the roadster for $6. Select the van, recall it, then sell for $5. The take ends this route on foot with $11. The Boss’s loan sedan remains his. All street routes and jobs still work. A separate fixture walks to the Clarion after the last sale.

### Change the bargain

At the first stop try to buy the coupé with only $2. No title or payment should post. Take the **$8 and dealer discount** route, then give the plates to the tenants. Check for $10 cash and Arcade Flats on file. Future new titles cost $2 less each. A coupé and van now cost $2 and $4 and again leave $4. Trade-in credit is what Blackie actually paid less $1, so discounted purchases cannot be flipped for a profit. Either settlement works with either bargain.

Use **Streets → Street directory** to mark a stop, an address or a room notice on the compass. Distances are straight-line metres. Follow the curb around walls. **Follow Reel I** returns the compass to deliveries. At the Washington Motor Works you can also **Browse vehicles** at the board. A choice recorded on the previous visit changes the mechanic’s greeting.

## Replayable routes

The [simulation tests](../../../tests/street.test.mjs) turn and move by normal inputs on these routes. No route requires placing Blackie at the destination.

| Route | Waypoints | Check |
| --- | --- | --- |
| Walk 1 | State → Clark → LaSalle → Franklin along the north curb of Madison | All three intermediate and terminal stop cards open. |
| Walk 2 | State stop → south on State → west on Adams | Keep the Arcade Flats address with no payment. |
| Walk 3 | Madison → north on Dearborn → west on Washington → LaSalle | Visit the Exchange south of Randolph. |
| Drive 1 | From the Franklin stop, buy the coupé, then go south on Franklin | Pass Adams, park at Jackson, leave and recall. Repeat with the roadster. |
| Drive 2 | Buy the van, head west to Franklin and drive north | Pass Randolph, park at Lake, leave and recall. |
| Surface car | State → Clark by bell → LaSalle → Franklin → State | Exercise both directions, two intermediate stops, a cancelled wait, the running board and an onboard restore. The browser take rejoins the route at Clark and rides through LaSalle. |

## Evidence

- [Game stills](../../../art/streetcar/review), [Blender source](../../../art/streetcar/Madison-28.blend), [studio view](../../../art/streetcar/study.png) and [runtime export](../../../art/streetcar/madison.glb). See [sources](SOURCES.md) for dimensions, rights and the reproducible processing steps. The 1923 car family informs the design. The number, stop layout and timetable are fictional.
- **71 tests passed** on clean input, including the 58 earlier tests. The first clean Phase 2 baseline was 24,643,261 bytes. Review HTML is 25,028,925 bytes, SHA-256 `9d3978b086a4f71723b6e4a94c93dc93776f3a9a52388caa7e50d75a90499118`. The survey CSV, generated axes, route plate and HTML reproduce. Browser scripts use public controls and a supplied display clock. Checkpoint replays match at 24, 30, 60, 90, 120 and 144 Hz.
- **Streaming.** Two deterministic sweeps, one with the overhead drawing path, each make 1,024 camera probes in four districts with 1,504 loads, 1,500 retirements and 15 blocks at peak. All 33 added blocks are visited. The probes cover the resident walls, carried box, three tins, parking and title ledger. A separate walk into an off-camera parked van verifies that its collision survives eviction. Mixed road and rail service also runs for 12,000 ticks. These are synthetic stress fixtures. Normal browser routes check real scenery attachment, retirement and the fallback view.
- **Earlier routes.** Both club orders, service stairs, lift, fire escape, both street exits, roof returns, Pip, hatbox, receipts, gags, interruptions, checkpoint recovery, three final cards and night shift remain covered. The street job can settle independently. Leases, recurring charges, dispatch beyond Pip and cross-session campaigns remain in Phase 4.

### Local reproduction

Apple M5, 16 GB, macOS 27 arm64, Node 24.24.0, npm 11.21.3, Playwright 1.64.1, Chromium 156.0.8078.4, Blender 5.3.1. Use separate smoke directories when previous screenshots must be retained. The checks below run from the project root.

```sh
npm ci --no-audit --no-fund --prefer-offline
npm test
node scripts/plate-map.mjs
npm run build
npx playwright install chromium
npm run smoke
node tests/street-browser.mjs .talkie/03/replay wide,phone,landscape,narrow,flat
node tests/high-hat-browser.mjs .talkie/03/replay-high
node tests/ensemble-browser.mjs .talkie/03/replay-ensemble
node tests/velvet-browser.mjs .talkie/03/replay-paw
node tests/ensemble-profile.mjs
RECORD=1 node tests/street-browser.mjs .talkie/03/replay-movie wide
git diff --check
```

For the project path, run `node scripts/serve.mjs` and repeat smoke and the two route scripts with `PLAY_URL=http://127.0.0.1:4173/tuxedoboss/`. Compare the response to the standalone file. Local evidence on the review Mac is under `.talkie/03/`. The gallery uses `movie/Madison.webm` and the `screening/dist/index.html` build. Logs, raw references and movies are kept out of version control.

### Display and integration checks

A 4.2-second wall-clock sample of the Madison start on the local candidate above measured WebGL submissions. These counts describe the browser on this Mac. They are separate from the deterministic 24 Hz simulation and the paced playback used for the movie.

| Chromium viewport | Submissions/s | 95th percentile gap | Peak draws | Peak triangles |
| --- | ---: | ---: | ---: | ---: |
| 1280 × 720 | 24.00 | 52.1 ms | 233 | 568,207 |
| 390 × 844 | 24.01 | 51.6 ms | 209 | 563,647 |

The [input walkthrough](../../../tests/street-browser.mjs) covers the desktop fee, paper and vehicle route and the touch favor and tenant route. On the standalone file it covers 1280 × 720, 390 × 844, 844 × 390, 320 × 568 and a forced WebGL failure. The full overhead plan is available in normal play with **M**. The browser reload reopens the same titles. The paced movie keeps playing without a reload. A supplementary local check exercised each directed stop pair from eight different arrival offsets with repeated save comparisons, and paired both fees and both outcomes with each ending. The latter isolates the closing card by supplying completed orders. Ordinary walks through the clubs are tested independently.

### Scope, limits and rollback

- `src/loop/` holds the compressed axes, address IDs, traffic, vehicle transactions, street book and 3D scenery. `src/sim.js`, `main.js`, `map.js`, `city.js`, `actors.js`, `projector.js`, the HUD and `src/hat/{mark,story}.js` integrate them. The build, Blender and measurement scripts, street tests, profile, SVG, source art, review stills, README and Phase 3 packet complete the change. See the local `diffstat.txt` for exact paths.
- The four service IDs are `m0` through `m3` in westbound order. The two lodging leads are `hotel` on Franklin and `flats` on Adams. `finch` remains the State Street contact. The room notices retain separate flags. The street book preserves a selected mark, job terms, settlement and visited places. The title book records each purchase price, serial, sale or trade allowance and resulting balance. Checkpoints store the selected car separately from other parked keys.
- The single version 3 take stays in session storage in one tab. If unavailable it stays in memory only. Version 2 takes get the new street state. A legacy loan car parked on the new rails moves to a clear street bay so it cannot block the line. A player on the new car’s starting spot sends the car to the opposite terminal. Keep the same game tab open for checkpoint recovery.
- Street-level additions have simplified buildings and traffic. No elevated boarding, full rail network, universal prop collision or new climbable towers. Physical phones, remote Pages and native packaging were outside this local screening. The City control exception and unverified historic placements remain open. Blender’s optional home thumbnail cache was blocked by the sandbox. Reopening, dimension assertions, studio rendering and GLB export succeeded.
- Local review files include `.talkie/03/phase-03.diff` for text and `.talkie/03/phase-03.patch` including binary assets. Use an isolated checkout of the baseline to test forward application. To roll back after integration, prepare a reviewed revert of the merge with `git revert -m 1 <merge-sha>` on a fresh topic branch and rerun the checks. Merging to main runs the normal Pages workflow. No release, tag or change of repository controls is required.
