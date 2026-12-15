# River Business · owner screening

**Phase 5 awaits hands-on play.** Branch `phase/05-river-business` starts at `dea8bf23b988cf2caef81d44c878ce2f35c4f9ad` plus the local Phase 4 player patch. See [plan and gates](GOAL.md). The local packet includes the exact candidate diff, checksums, build, browser results and a recorded walk. No commit, merge or release has been authorized at this gate.

## First screening

1. Open the local player. Choose **Play Reel I → River Business · Reels II–IV**. At the title, **Sound off** means the game is already muted. Pause with **Esc** or **Ⅱ** to turn wear off if desired. The complete [walking directions and alternatives](STORY.md) include the courier transaction and both theatre entrances.
2. Play Ticket 16 to the last share. Choose **Keep the duplicate**, **Float a short delivery**, send Dot to the Paw and take the lift. Choose **Photo plates** at the Parade Stand. Walk west to the band, hit **Space** and watch the hats. Double back to the stairs. Find Pip at the Rotary Press below. Bring the proof up by lift, save in the cage, reload from this same address and name the owners. Turn the sign at the lot, pool the shares at the theatre and wash sheets at Calico House. Return, open the house and collect your share. With the exact short route the final balance is $12. The advance remains due. Read **G → River Book**.
3. Try the tenants’ voucher, the Boss’s key and the night watch on a second take. Or let the two deadlines pass in live play. File the late edition, sell a weather column downstairs, cancel the show, buy six beds and come back to sell the scenery. Read the changed offer on a second visit. Reading a card freezes a deadline. Opening a live dispatch board keeps it running.
4. From the theatre front, turn west on Kinzie. Walk past Clark to **Hat Renovatory**. Reshape a bowler. Speak again, go up the right aisle and use the side door to Illinois. Turn west and enter **Knot & Sons** on the north side before Wells. Tie the bowline, check the paid card and use the side exit to Grand. Go west to Wells and travel south over the steel bridge. For the LaSalle ramp, continue east on Upper Wacker, turn south at Clark and west on Lake, then north on LaSalle. Come back up at Wabash. Use **G → River Book → Shops & day jobs** to mark another of the 14 jobs.
5. Try the [courtesy cab and a change of address](CAB.md). Save on a turn, reload and ride back. Ring early on Madison car 28, reboard, deliver the proofs and try a trade in **G → Keys & titles**. In a current night shift choose **G → River Book → Begin The Wrong Hat**. On a fresh full run choose **Reel II** directly at the Canary. Confirm your lease, titles, receipts and earlier settlement still count.
6. For the stair review choose **Play Reel I → Start at High Hat**. Enter the lobby. Go to the back left and use the stairs. Hold ↑, release halfway and reverse with ↓. Continue across an intermediate turn and a floor landing. Stop when the door name appears and use **E**. From the roof gallery walk out to the striped crossing, turn on the join and look back while walking. Return through the gallery or use the ladder. On ordinary roofs try the other ladder across the tar surface. On the street, let a skater catch you and stand still through his recovery. Walk away and return to rearm the gag.

## Michigan and Lake follow-up

From Pike’s, step north to the centre of Upper Wacker, turn east and run to Michigan. Turn south at the bridge and stop at Lake. Look north, then a little east with Pike’s about 64 m away. Follow the lamps to Michigan Bridge. Look downriver, then cross to Kinzie and continue to Grand. Follow Grand west to Franklin and look back downriver from Franklin Bridge. Check both corners on Van Buren. From Lake take the Wabash ramp down and look along Lower Wacker at both ends.

The promenades and working waterfront continue the view beyond the railings. The playable streets, entrances, four crossings and campaign saves are unchanged. Run `node --test tests/perimeter.test.mjs` to check the street surfaces, both decks, retaining walls and water before and after leaving the river district.

## Build and repeat

Use a fresh directory on the same machine. Keep the two patches outside it. Fill in absolute paths to the review folder, this checkout and the new empty directory. The existing local npm cache and installed Chromium were used. No browser download step is required here.

```sh
git -C "$checkout" archive dea8bf23b988cf2caef81d44c878ce2f35c4f9ad | tar -xf - -C "$fresh"
cd "$fresh"
git apply "$review/phase-04.patch"
git apply --check "$review/phase-05.patch"
git apply "$review/phase-05.patch"
npm ci --offline --no-audit --no-fund
node scripts/plate-map.mjs
RIVER_TRACE=1 npm test
npm run build
shasum -a 256 dist/index.html
npm run smoke
PORT=4186 node scripts/serve.mjs
```

Use a second terminal in the same directory for the project path. Omit PLAY_URL for direct file playback. The browser journeys control presentation time and use keyboard, stick, drag and visible buttons. The campaign fixtures also compare exact states after every recorded restart.

```sh
PLAY_URL=http://127.0.0.1:4186/tuxedoboss/ npm run smoke
TOUR=1 node tests/river-browser.mjs .talkie/tour wide,phone,landscape,narrow,flat
EDITION=inside node tests/river-browser.mjs .talkie/inside wide
EDITION=late node tests/river-browser.mjs .talkie/late wide
RECORD=1 node tests/river-browser.mjs .talkie/film wide
node tests/hat-crossing-browser.mjs
node tests/high-hat-browser.mjs .talkie/stairs wide,phone,landscape,narrow,flat
CAB=1 node tests/print-browser.mjs .talkie/fares wide,phone,flat
node tests/print-browser.mjs .talkie/print wide,phone
node tests/print-restart.mjs
node tests/street-browser.mjs .talkie/madison wide,phone
node tests/velvet-browser.mjs .talkie/paw
node tests/ensemble-browser.mjs .talkie/ensemble
```

## What changed and who checked it

| Pass | Work and review |
| --- | --- |
| Master and Maestro | The Codex lead preserved the uncommitted base, owned integration, serialized browser runs, inspected captures and prepared the two diffs. The owner retains acceptance. |
| Environment and Engine | The lead built the river, exteriors, streaming, access, roof and alley exits, street map, story integration, jobs and controls. The story worker exercised addresses through movement. The cab worker tested lower-road visibility. The stairs worker checked ladder sight lines. |
| Animator | The stairs worker implemented High Hat and Wacker stair stages, reversible movement, clearance, cargo and tested joints and landings. The lead reviewed the old and revised views and integrated the pose and collision rules. |
| Artist | The cab worker built the car, driver, passenger, travel and recovery, reviewed initial views and fixed the lower camera. The lead did the waterfront, roof and street comedy and checked integrated views. The story worker staged the shops. |
| Storyteller and Composer | The story worker handled choices, cast calls, cue spotting and return fixtures. The lead integrated the tape, reviewed the cards and exercised the muted runs. Existing synthesized cues remain. The orchestral, foley, listening and localization work belongs to Phase 6. |

The original hat-check motion sweep showed two walking surfaces overlapping at the same elevation. The side strip now ends at the main strip. Check the moving image as well as the mesh test. The old public terrace failure and file-only room mismatch remain unconfirmed on this candidate. The [date ledger](SOURCES.md) separates references from design.

## Scope and rollback

Twenty riverside businesses use a shared floor plan with distinct displays, counters and acts. Two further scenes take place on the street. Glass reveals dressed shop windows. Upper storeys outside the accessible routes are scenery. The bridge leaves are fixed. Cab boarding, indoor doorways and arrival use cuts. The continuous stairs use a separate cutaway set. The existing cast doubles for new parts. A pressed key or stick can take you past a landing. A busy rank may require another hail. Browser device sizes simulate phone controls. Physical devices, Tauri builds and release signing are later gates.

For a safe rollback use the preserved Phase 4 player in a separate folder and keep Phase 5 browser storage untouched. To reconstruct that player stop after applying phase-04.patch and repeat the offline install and build. To remove only this phase in a disposable exact source copy, run `git apply --check -R "$review/phase-05.patch"` followed by `git apply -R "$review/phase-05.patch"`. Compare with the preserved Phase 4 source. Avoid a hard reset. Version 5 reads earlier version 2–4 marks. An older player cannot read the new version. Keep the original browser profile and origin for continuing the upgraded campaign.

## Initial candidate results · 15 December 2026

The 96-test baseline and all 141 integrated checks passed. Rebuilding from separate patches and reversing the second patch reproduced both source trees. The file and local project-path smoke checks passed on desktop and phone. The [company route](../../../tests/river-input.mjs) ended at tick 2,372 with $12 at all six host rates, with or without 14 fixture reloads. Two further on-screen walks ended with $8 on the lease route and $7 after cancellation. All three Reel I endings reached Pike’s objective through the ending or the night shift and saved. Five layouts completed the river, cab and stair routes, including forced overhead. The overnight apartment return, streetcar, trading, lease changes, two-process recovery and both club runs also passed.

A separate local route in the screening folder (`node shops.mjs`) earns all 14 wages starting with $2, crosses the outer spans and signs at Finch for $1. It saves at tick 5,956 on State Bridge in cab 38 and arrives home with $15. It drives the controls using the same display-clock method as the river walkthrough.

The 160-frame crossing check dropped from a peak difference of 17.32 on the old join and a 17.20 frame change to 2.00 and 2.64 in Chromium. WebKit measured 2.00 and 2.44. The stationary skater replay registered only the first hit in 240 ticks. The generic-roof sweep returned to the street from both the 19 m and 39 m roofs. An older landing check missed the paws after the suit moved clear of the rungs. The saved frame showed both feet and a clear collar. Moving the two sample windows to the revised profile while retaining their original dimensions and threshold passed on desktop and phone. Repeat with `LADDER_19=1 node tests/print-browser.mjs .talkie/landing wide,phone`.

The two screen recordings are 52.64 and 19.72 seconds. The review page and movies were checked at desktop and phone widths. The owner’s Michigan and Lake report prompted the follow-up above.
