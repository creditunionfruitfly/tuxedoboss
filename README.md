# Tuxedo Boss

**Project Talkie**  ·  Chicago, 1928  ·  A silent comedy in black and white

[**Play Reel I on GitHub Pages**](https://creditunionfruitfly.github.io/tuxedoboss/)  ·  [Builds](https://github.com/creditunionfruitfly/tuxedoboss/actions/workflows/native.yml)  ·  [Web checks](https://github.com/creditunionfruitfly/tuxedoboss/actions/workflows/pages.yml)  ·  [Production rules](AGENTS.md)

![Blackie looks over his shoulder at The Boss beneath the elevated railway.](art/marquee.png)

> The Boss gives Blackie three tins of catnip and two dollars. Then he takes back the string.

At midnight a tuxedo cat in a borrowed cap gets his first route. A theatre doorman wants to see his invitation. A newsboy wants to see his accounts. His employer, a grey tabby who takes up most of the back seat, would prefer that nobody sees anything.

**Reel I · The Last Tin** is playable. Take the sedan or run through a compressed 49-block Loop. Climb a tower, send a second runner to a club, dodge four rival doormen, read the rent book and decide who gets paid. All three endings open an optional night shift. A take lasts a few minutes. Pause to save a checkpoint, then choose **Resume checkpoint** after a reload in the same tab.

This is the production specification and the first playable build. The concept plates establish the desired finish. This branch uses [fourteen rigged players](art/ensemble/README.md), a stylized street set and a synthesized pit band. Choose **The cast → Screen tests** from the title to rotate the players, change detail, play or scrub any of the [113 exported takes](art/ensemble/animations.md). The local candidate extends the Loop, its interiors and the campaign accounts. Detailed fur and a full orchestral recording remain production targets.

## Phase 5 · River Business · local screening

Choose **Play Reel I → River Business · Reels II–IV** at the local title screen. Blackie begins outside Pike’s Ticket Office. To carry over your first reel, finish at the Canary and select **Reel II · The Wrong Hat**. From a saved night shift, use **G → River Book → Begin The Wrong Hat**. Campaigns carry their dispatches, keys, debts, stock and motor titles with them.

The direct start is a screening shortcut. In **Phase 7 · Exhibition**, a fresh campaign will start at Reel I. Each campaign save will unlock the next Reel as you complete the current one. You can resume a Reel you have reached, but you cannot skip ahead to a Reel that save has yet to unlock. See the [Exhibition checklist](TODO.md#phase-7--exhibition).

Take a payroll hat across State Bridge, go under a parade on Lower Wacker and find six beds for the company. Use **G → River Book** for addresses, day jobs and the terms of earlier choices. Walk up to the counter in each shop and use **E**. The front door is below, the second door up the right aisle. Hold **↓** to descend stairs and **↑** to ascend. The LaSalle and Wabash ramps connect Lake to the lower road. **B → Apartments** now sends a cab through the streets. Use **E** for an early curb stop.

[Walkthrough and owner checks](docs/sprints/05/REVIEW.md) · [Reels II–IV](docs/sprints/05/STORY.md) · [Route plate](art/loop.svg) · [Dates and placement](docs/sprints/05/SOURCES.md) · [Next gates](docs/sprints/05/GOAL.md)

## Phase 4 · Print Room

Choose **Play Reel I → Print Room**, or press **B** during a run. Try **Dispatch board** with Dot and Lou. Each runner carries one tin. Both can work while Blackie travels. The board runs live, while a quote holds the clock for your decision. Send a tin to each of two different clubs. Check **Signed slips → Cash journal** to see the payments. Set type if you run out of cash.

Visit **The editor’s desk** for a story about a second rent roll. Meet the tenants after your first receipt. Look under **Apartments** for a room on State, Franklin or Adams. Each key comes with a different cab ride. Step down to the exit and use the door to leave. At Finch, **E** or **Use** at the same door returns you to your apartment while your key is current. Choose **Visit Finch lobby** inside for the landlady. After two minutes of play, renew a lease to keep using the room. Arrears never take a car.

Pause and choose **Save campaign · device** to continue after a restart in the same browser profile and at the same address. **Resume campaign** loads the latest intact take. **Save checkpoint** still works in one tab. [Play the three outcomes and check the accounts](docs/sprints/04/REVIEW.md).

## Phase 3 · Street Department

Choose **Play Reel I → Street Department** to start beside car 28. **Use** the stop to negotiate the proofs job with Pip. Use the stop again to board for Franklin. Ring once in motion for an earlier stop. Walk up to the marked curb to reboard. Deliver the proofs at Franklin and decide who gets the plates.

Open **Streets** with **G**. Set a compass destination in the directory, check the dispatch, or order a vehicle under **Keys & titles**. Loop Motor Works also takes orders in person. Blackie can park several cars, select a title, recall its vehicle to a clear curb, trade in the selected vehicle or sell it. Save a checkpoint in the pause menu to keep the take in this tab. Use **Follow Reel I** to clear a street mark.

See the [owner walkthrough and evidence](docs/sprints/03/REVIEW.md), [new route plate](art/loop.svg), [survey and rights ledger](docs/sprints/03/SOURCES.md) and [Blender streetcar study](art/streetcar/study.png). The Franklin and Adams notices point to two of the [rental addresses](docs/sprints/04/REVIEW.md).

## Phase 2 · The High Hat

Select **Play Reel I → Start at High Hat** for a short walk to the lobby, or choose **Take the satchel** for the original State Street start. Use the arrows or stick to walk between the three marked doors at the back of each floor. Try **Gag** beside the hat trolley. Follow the pale runner from the roof gallery to Hat Check and bring the missing payroll back to the bell desk. The box travels separately from the three tins.

The freight car serves one load at a time. Use again to cancel before boarding. Hold ↑ or ↓ on the stairs, release to stop and use E at a floor landing to enter. On the long outside ladder, Use requests the next landing. The pause menu keeps one checkpoint per tab, including a climb in progress. If the browser denies session storage the mark lasts until reload.

See the [High Hat review](docs/sprints/02/REVIEW.md) and [acceptance criteria](docs/sprints/02/GOAL.md).

## Sprint 01 · The Velvet Paw

The Paw has a playable interior. Walk in, turn the hat rack or slip around it, then trade one tin for Alma’s receipt. The ledger still lets you send Pip. See [the sprint results](docs/sprints/01/RESULTS.md) and [integration contract](docs/sprints/01/CONTRACT.md).

### Original sprint handoff

The sprint packet starts with one street corner, a working club interior, Alma’s receipt and a physical hat-check gag. The [baseline commit](https://github.com/creditunionfruitfly/tuxedoboss/commit/a57e2952736950bba2e5d4e624dc137622ae57b2) is the reference. Clone current main to get the handoff too.

```sh
git clone https://github.com/creditunionfruitfly/tuxedoboss.git
cd tuxedoboss
codex "$(cat docs/sprints/01/KICKOFF.md)"
```

Already in a clone containing this packet? Use only the last command. Read the [kickoff prompt](docs/sprints/01/KICKOFF.md), [orchestration loop](docs/sprints/01/ORCHESTRATION.md) and [acceptance sheet](docs/sprints/01/ACCEPTANCE.md). The command starts the sprint. Running `node scripts/sprint01.mjs status` only reports its local state. The handoff includes eleven tasks, eight roles, review gates, worktree boundaries and checkpoint recovery. The owner retains the merge decision.

[Baseline native artifacts](https://github.com/creditunionfruitfly/tuxedoboss/actions/runs/49185122280) cover all five build targets. These are test packages. Android is unsigned and the iOS build targets the simulator. The [signing steps](#tauri-2) describe the device-release path.

## Play the first reel

Choose **Play Reel I**, then **Take the satchel**. The white arrow indicates the bearing to the next objective. Distance is straight-line distance. Turn at a corner if the arrow points through brick. A diamond and a ring mark the arrival point. The map keeps north at the top.

| Action | Keyboard or pointer | Touch |
| --- | --- | --- |
| Walk, reverse, run | W / S or ↑ / ↓, hold Shift to run | Push the left stick up or down. Push fully up to run. |
| Turn, steer, look | A / D or ← / →, drag horizontally | Roll the stick sideways or drag the street |
| Sidestep | Q / R on foot | Turn and walk |
| Door, car or ladder | E when the prompt appears | Use |
| Physical gag or brake | Space | Gag or Brake |
| Manage the route | L or Ledger | Ledger |
| Street directory, dispatch and keys | G or Streets | Streets |
| Couriers, newspaper and leases | B or Print | Print |
| Board, cancel a wait, ring for next stop | E | Use |
| Toggle the overhead view | M or click the map | Tap the map |
| Pause, sound, film wear, exit | Esc or Ⅱ | Ⅱ |

You can stop film wear in the pause menu. Reduced-motion preference disables grain, weave and exposure variations on entry. The objectives remain readable with the sound off. If WebGL 2 cannot initialize, the overhead view supports the same controls and rules. In that view, × marks rivals, ≡ marks ladders and pale rectangles mark parked cars. The solid line follows Madison and the dashed line shows the elevated.

### A first run without spoilers

1. Head north from State and Washington. The car is on your left. Use it within reach, steer while moving, and leave it before calling at a door. Head for **The Velvet Paw** at Randolph. Park first. On the east sidewalk, press **E** or **Use** at the lit door. Inside the Paw, the arrows, WASD or stick move in screen directions. Walk up to the hat rack and press **Space** or **Gag** to swap the porters’ hats. Either side aisle leads to Alma. **Use** at the bar and choose whether to hand over a tin. Return to **EXIT** at the bottom of the room and **Use** again. Pip can finish his delivery while you watch.
2. Return south to Washington. Go east halfway to Wabash and face the ladder on the south side of the street. Climb to **The High Hat** or enter its lobby west of the ladder. Walk across the roof to the host. Return by ladder or through the gallery. You can visit this club first.
3. Alternatively, pay Pip a dollar in the ledger to take one of the drops. Watch the time and keep moving. You can deliver the other tin during his run.
4. After the first receipt, answer Pip. After both receipts, find **The Blind Canary** under the Wabash tracks. The last tin is yours to deal with.

![Route chart of seventy blocks, four crossings, two decks and sixteen accessible roofs.](art/loop.svg)

The diagram comes from the simulation. Rebuild it with `node scripts/plate-map.mjs`. The S and P symbols are offset slightly to keep both visible.

## The picture we want to make

The player should remember **what the cat did with the hat**. Show the hat before it rolls. Hold a wide enough shot for the player to see who will step on it. Give Blackie a beat to straighten the brim afterward. The same prop should have a practical purpose, a comic consequence and a second use on the next run.

- **A city that can be learned.** A passenger should recognize a trip from a bridge silhouette, a train shadow and the side of the street on which the theatre stands. Keep storefronts, addresses, roof approaches and sight lines consistent across missions.
- **A cat with obligations.** Blackie answers only to The Boss. Everyone else trades for favors. Let a debt change a route, a price or an invitation. Allow refusal. A spare tin represents somebody’s wages.
- **Readable in silhouette.** If a gag stops working when the music is muted or the coat is filled with black, restage it. Keep title cards short. A pause to read a card must be safe.
- **Physical consequences.** A collision costs time, attention, dignity or a load of hats. No gore. The doorman can come back in the next shot with his uniform pressed.
- **One coherent projection.** Photograph the world at a fixed 24 Hz. Preserve 1920s street geometry and dress wherever evidence allows. Record each compression, fiction and date exception. The rate is an artistic constraint. Silent films were photographed and projected at different speeds.

The open-city ambition comes from the freedom to abandon a job mid-route, explore vertically and return to find the economy has moved on. *Fievel Goes West* suggests how a promised fresh start can conceal a bad bargain. *Adventures in Babysitting* suggests how a simple obligation can grow into a citywide night of favors. Study the timing of Chaplin and Keaton. Give this cast its own faces, physical business, dialogue, environments and staging.

## Company and art direction

![Graphite costume studies. Blackie carries the satchel. The Boss wears a white carnation.](art/cast.png)

| Player | Silhouette and motion | Dramatic rule |
| --- | --- | --- |
| **Blackie** | Lean adult tuxedo shorthair. One white whisker pad climbs into an asymmetric nose blaze. White socks, high collar, narrow tie, herringbone cap between the ears. The strap runs diagonally across the back. | Looks where he meant to go, then at what he actually hit. He can answer the Boss honestly, evasively or with a receipt. |
| **The Boss** | Stout, almost circular grey tabby with heavy cheeks, a dark double-breasted pinstripe, watch chain and white carnation. Small movements carry great weight. | Owns the routes, declines to explain the money. Never give him a first name. The audience learns what he did before they learn why. |
| **Pip** | Angular newsboy, folded broadsheet, one torn ear. Moves in short bursts between long appraising stares. | Carries one order at a time. He can corroborate what he has seen. A copied page opens the printing decision. |
| **The doormen** | Flat hat brims, square cuffs, broad shoulders. Their tails betray the direction of a turn. | Rivals who may become witnesses. State, Wabash, Washington and Clark each have their own model and actions. |
| **Alma Bell** | Bandleader, silver ruff, rolled sleeves and one immaculate cuff. Counts missing wages on her claws. | Runs the exchange at the Paw. Her reaction depends on who served the club and which hats changed heads. |
| **Mrs. Pike** · planned | Station attendant with a punch, a flat stare and a key ring longer than her forearm. | Knows which freight lift is running. Remembers every unpaid ride. |

The [photographic key art](art/marquee.png) and [costume sheet](art/cast.png) are original image-generated concept studies. Match the face and nose blaze to the photographic plate, the body proportions to the drawing. Preserve a real feline muzzle, split lip, whisker follicles, eyelids, paw pads, digitigrade hocks and tail root. Human clothing must be tailored around the anatomy. Blackie and The Boss should remain distinguishable as 32-pixel shadows.

**Asset production.** Use image generation for reference plates. In Krita draw front, profile, rear, expression and prop-contact sheets at a shared scale. In Blender work in metres with unapplied rig controls and a separate export armature. Build a groomed high-resolution reference, retopologize expression loops and shoulders, then create UVs and three LODs. Use GIMP for de-lit albedo, roughness, masks and repairs. Preserve the original marking mask under a strand layer. Export glTF binary with root at floor contact, +Y up after export, forward documented per rig. Keep high-poly sources out of the web payload.

**Look approval.** Review a neutral turntable, a street lamp rim light and a bright shop window at the delivery camera distance. Inspect the mouth on a sneer, the satchel at full stride and both ears under the cap. Check that the black coat contains visible internal detail, white fur retains strands and no whisker crosses the eye on blink. The Boss must sit without the chain entering the waistcoat. Proposed budgets start at 65k / 25k / 8k triangles for a hero and 30k / 12k / 4k for a crowd cat. Profile before adopting those caps.

## Story and systems

### Reel I, implemented

The opening command, Alma’s exchange, the rent book, the final handoff and each of the three endings pair a live performance with a silent intertitle. Walk away from an unfinished delivery as often as you like. The game reserves the final tin through the inventory rules.

| Beat | Trigger | Choice and state change |
| --- | --- | --- |
| The loan | Take the satchel | Start on State with three tins, $2, an idle Pip and an unlocked sedan. |
| Two doors | Call at either open club or send Pip | A personal receipt consumes one tin and pays $3. A dispatch reserves the tin and $1 immediately, then pays $3 on arrival. |
| The enclosure | First receipt, once safely off a ladder and outside the ledger | “Run off a copy, Pip.” sets `copy`. “You saw nothing.” sets `quiet`. Both keep the route playable. |
| The knock | Two receipts, on foot at the Canary | Give the tin to The Boss, pay the band, or give Pip $4 to print the evidence if he has a copy. |
| The curtain | Last tin spent | See the outcome and gag count. Replay, return to title, or enter the repeatable night shift. |

<details>
<summary>Ending cards and their consequences</summary>

| Ending | Condition | Last image | Planned campaign carry |
| --- | --- | --- | --- |
| A Seat at the Table | Choose the Boss | A promoted Blackie puts his first week’s wages in the hat under the table. | Access to the private lift. The band insists on payment in advance. |
| The House Wins | Choose the band | At dawn the Boss is holding the largest tip jar. | Alma opens a backstage entrance. The Boss calls in a debt. |
| Extra! Extra! | Choose print with the copy and $4 | A stout tabby applies for a job at the newly independent clubs. | A cooperative runs the route. A rival starts buying the paper supply. |

The playable ending changes the closing card and remaining cash. Night shift retains the current take and rotates the three club destinations. Collect three tins for free at the print shop whenever empty. A campaign save also preserves the night shift, vehicle titles and any freight still on the road.

</details>

### Dispatch, inventory and the street clock

`src/sim.js` owns the stock and the clock. Each outstanding club has one of three effective states, open, reserved or served. Pip can take one order at a time. His State run costs 504 ticks and the roof run 768 ticks, or 21 and 32 seconds. His route and club handoffs play against the reservation clock. The ledger remains live. Narrative cards, pause and focus loss stop play. Ratios and fees below are game balance values.

The accounting invariant before the final choice is **tins carried + tins in transit + receipts = 3**. At the Velvet Paw the door never takes stock. Alma accepts the tin at tick 14 of the exchange. The newsboy’s card waits for the handoff to finish. The rack is optional and does not affect the price.

A personally delivered pair leaves $8. One hired trip leaves $7. Two sequential hires leave $6. A dispatched order cannot also be claimed at the door. The press option spends $4 exactly once. There is no interest, real money or purchase system.

**Print Room rules.** The press starts with four separate tins and each of three clubs holds one. The market checks service every 120 ticks. One new tin can enter the press every 360 ticks, up to four including outstanding loads. The clock starts on the first Print visit. The board shows live demand. In the overhead street view, D and L mark the couriers. Choose a runner on the board to inspect, cancel or recall a trip. The safe handoff is at the press.

**Production RTS design.** Run a market update every 120 simulation ticks. Persist integer cents, sealed tins and slot reservations. Club records hold target stock, on-hand stock, inbound commitments, due tick, service interval, trust and a preferred door. Runner records hold capacity, location, stamina, next safe stop and a route revision. The overhead map becomes a dispatch desk. Select a runner, compare arrival and shortfall, then confirm a route.

1. Compute unmet demand as `max(0, target − onHand − inbound)`. Accept only available inventory and free capacity. Reserve the courier, venue slot, pay and stock in one transaction.
2. Estimate arrival from travel ticks, lift waits, queue length and the courier’s fatigue. Show each cost before confirmation. Allow a handoff at a marked safe stop. Blackie can carry one delayed consignment himself.
3. Each venue consumes a tin at its service interval. Shortages reduce trust, while a timely partial delivery preserves a booking. A missed order creates a recovery job and leaves the campaign open. No negative inventory.
4. On arrival commit a unique receipt and release the slot. A cancellation before pickup refunds the reservation. After pickup a runner returns stock physically. Duplicate events, save reloads and route changes must leave the same totals.
5. Test a zero-cash recovery, a full lift, two runners competing for the last tin, a delivery during a cut, a save while stock is in transit and cancellation on the arrival tick. Replay the same commands twice and compare state hashes.

### Physical comedy

A 16-tick spin with a 44-tick cooldown disarms the doorman’s dignity. Inside 3.35 game metres he tumbles for five seconds. Missing the timing can cost Blackie 18 ticks and increase pursuit range. A car encounter makes the rival dive aside. The player always keeps the tin. The cast plays saved actions for the spin, pratfall, dive and timed recovery.

For the production prop system, tag each setup with an approach lane, anticipation pose, contact point, safe landing volume and recovery pose. A four-frame ear flick and six-frame crouch can telegraph a slide. Reserve two frames for contact, eight for follow-through and twelve for the offended stare. Buffer the next movement during recovery. Reject a stunt when its landing space is occupied. Keep a player-controlled escape on either side. Cut to a wide view only after the approach and landing have both been validated.

- A cloakroom rack spins. Blackie ducks, two doormen exchange hats, and a hat check in the wrong pocket opens another club.
- A porter catches the satchel while Blackie sails past. Catch it again on the staircase or spend time retrieving it from the lost-property counter.
- A rolling tea trolley can ferry one crate across a ballroom. A late dismount costs a tray of cups and wins the attention of the whole room.

### Further reels, planned

| Reel | Encounter | Branch, recovery and return |
| --- | --- | --- |
| II · The Wrong Hat | Pike hands Blackie a hatbox containing the payroll. A second courier follows the duplicate ticket. | Return the money for a lift pass or float a short delivery. A missed return puts the lift on cash terms. |
| III · Two Floors Down | A street parade closes the upper drive. Pip and Blackie must meet across two levels before a paper deadline. | Send the light load up a service stair or wait for a freight car. A late edition still carries the story on a smaller page. |
| IV · A Room for Everyone | Alma has promised an out-of-town company a warm place to play. The address is a vacant lot. | Open a shuttered theatre with the cooperative or call the Boss for a lease. Find beds for the company even if the show folds. |
| V · The Second Balcony | From the gallery Blackie sees the same carnation on two identical coats. The owner of the building is in the cheap seats. | Compare the rent book, receipts and Pike’s punch marks. Incomplete evidence leads to a negotiation, never a forced restart. |
| VI · Last Call | Balance three club inventories through a strike and escort the last operator home. | The final owner is the syndicate, the band or the cooperative. A fourth outcome leaves the route ownerless if Blackie settles every debt and boards the morning train. |

A dialogue node stores speaker, short caption, optional reaction pose, prerequisites, effects and a fallback. Apply effects after selection. Keep all routes playable with muted audio. Example for Reel II, Pike asks “Which one of you is wearing my husband’s hat?” Returning the hat earns a punch. Showing the lining exposes a second receipt. Walking away leaves the stairs open. Every branch should alter a later encounter.

## Chicago, autumn 1928

### What the map promises

Franklin, Wells, LaSalle, Clark, Dearborn, State, Wabash and Michigan intersect Lake, Randolph, Washington, Madison, Monroe, Adams, Jackson and Van Buren. The original start remains on State near Washington. The vertical theatre sign stands on the east side of State north of Randolph. A moving elevated train follows the full circuit. Ride the surface car along Madison. The [measurement ledger](docs/sprints/03/SOURCES.md) separates modern intervals, compressed game coordinates and period evidence. The original 36 m core stays fixed. Clubs, entrances, heights, district boundaries, service details and individual façades are fictional. Intermediate streets and internal alleys are omitted.

| Reference | What to extract | Decision |
| --- | --- | --- |
| [Sanborn Map Company, Central business district of Chicago, 1927, University of Illinois](https://digital.library.illinois.edu/items/21dc5660-d050-013b-46a1-02d0d7bfd6e4-0) | Street and lot relationships, building footprints and access. Check revision dates on individual sheets. | Anchor the full-scale downtown survey here. Keep the gameplay compression separate. |
| [University of Chicago Library, government maps](https://www.lib.uchicago.edu/e/collections/maps/chigov/) | 1922 land use, 1928–29 topographic sheets and building texture. | Cross-check land use and density. Mark changes between survey year and story date. |
| [1925 Shealy and 1926 Rand McNally route maps](https://www.chicago-l.org/maps/route/index.html) and [HAER, Union Elevated Railroad](https://tile.loc.gov/storage-services/master/pnp/habshaer/il/il0300/il0389/data/il0389data.pdf) | Rail alignments, station sequence, column spans and vertical clearance. | Model the Wabash steel before laying out shopfronts. Check historic station names separately. |
| [Library of Congress, Chicago Theater at State and Randolph](https://www.loc.gov/resource/hhh.il0807.photos) | Street orientation and scale of the projecting sign. | Use as a wayfinding cue. Later documentation needs a 1928 date check for lettering and storefronts. |
| [Chicago Tribune historical image collection, downtown during Wacker construction](https://lib.msu.edu/branches/dmc/tribune/detail.jsp?id=11182) | Relationship of the water, loading entrances and street decks. | Establish elevations for the river district. Check which sections existed by the story date. |
| [WTTW, Al Capone and Prohibition](https://www.pbs.org/video/al-capone-and-prohibition-wggep7/) and [Burns and Novick, Prohibition](https://www.pbs.org/kenburns/prohibition/) | Who worked in, supplied and depended on clubs. Compare respectable fronts with service entrances. | Inform fictional economics and social stakes. No documentary footage or soundtrack is embedded. |

**Survey pipeline.** Build a control-point ledger with URL, sheet, dates, confidence, reuse terms and the operator’s decision. Register at least six intersections per sheet, reserving two further points for validation. Store control points and measurements in a projected metric coordinate system, with east and north axes documented. Flag an error above three real metres or any arrival on the wrong street face. A historian reviews revisions before art uses the block. Keep independently authored footprints and the scan in different layers. Record attribution and distribution rights before shipping any reproduced archive asset.

Convert measured coordinates into engine metres relative to State and Madison for the production map, +X east, +Y up, −Z north. Reel I instead has its origin at State and Washington. Migrate saved positions through a named intersection and local offset. Store district compression as an explicit transform. Preserve corner order, through streets, bridge clearance, street face and vertical adjacency when compressing. A door carries a street address, floor, entrance type, hours and a navigation point on each side.

**Expansion sequence.** Finish the Loop and complete the elevated circuit. Move to the river and two-level Wacker, then the rail terminals and neighborhood routes. Validate the date of each skyline silhouette. Exclude later towers from the 1928 skyline. Represent the residents and trades of each district with local research and review. Give each block a daytime purpose independent of the smuggling story.

### From pavement to roof

Each of the 16 original blocks has a north-wall climb and a bounded walkable roof. The ascent takes one tick per 1/24 second at roughly 8 game metres per second. Roof heights range from 16 to 51 metres. The High Hat stands 42 metres above the street. The elevated train is scenery. Surface transit, street traffic, owned and parked vehicles, building envelopes and High Hat roof fixtures have collision. The added 33 street-level blocks retain solid shells and stream storefronts and fittings at 88 m with retirement beyond 110 m. Other roofs and minor street props still need physical proxies. There is no jump across streets in this build.

For production, use a directed graph connecting sidewalk, alley, loading dock, lobby, stair landing, lift, adjacent roof, water-tower platform and station. Edges specify clearance, movement class, permission, duration and reservation. Blackie, freight, cars and crowds have separate traversal profiles. A locked lift leaves an independent stair or exterior route. Never load a roof without the return edge. Sweep the camera and the satchel against parapets, pillars and overhangs. Keep collisions resident for at least one stopping distance beyond the visible district.

**Streaming.** Partition the surveyed city by block and height band. Load the current block and nearest exits first. Prefetch in the direction of travel, using speed and the slower measured device decode time. Swap simplified skyline shells only after geometry, collision and navigation for a street are ready together. Pin the destination of a moving lift. Preserve mission state and ownership when a district unloads.

**Driving.** Reel I has acceleration, reverse, speed-dependent steering, braking and wall rebounds. The loan sedan tops out at 18 m/s. The panel van, coupé and roadster reach 15, 23 and 26 m/s with their own gearing and steering. Reverse is capped at 8 m/s. Further work covers tire contact, axle motion, wheel rotation on cars, pedestrian right of way and loading limits. Every driver can pull up before a marked entrance without blocking the only footpath. A traffic jam must leave a way out on foot.

## Renderer and projection

**Choice for this phase.** Three.js, WebGL 2 and JavaScript modules with a Tauri 2 host. One build can be inspected in Safari, served from a GitHub project subpath or loaded offline. A custom WebAssembly core is a future optimization option. Keep rendering and input in the browser. Move a measured CPU bottleneck such as route searches or crowd updates to Rust/Wasm only after a replay proves parity. No proprietary engine or game assets are required.

### The frame contract

| Stage | Current implementation | Production target |
| --- | --- | --- |
| Input | Keyboard and touch hold state, one-shot actions and accumulated horizontal drag | Timestamp each command with an integer simulation tick and sequence number. Apply once before movement. |
| Clock | `advance` accumulates elapsed milliseconds × 24, consuming 1,000 units per tick, clamped to six steps per callback | Replay, network-free saves and film cues use tick IDs. Keep input responsive between frames. |
| World | Pure state transitions for deliveries, crew, driving, climbing, pursuit, cooldowns and narrative | Seeded crowd and prop simulation, per-cell occupancy and deterministic event ordering. |
| Pose and camera | Distance-sampled skinned gaits, baked paw contacts, staged performances and a chase arm trimmed at façades | Foot and paw IK, a swept camera volume, controlled staging cuts, height-aware obstruction fades. |
| Scene | Instanced architecture, generated window maps, train, actor meshes, sky fog, hemisphere, sun, local key and contact shadows | Material atlas, distance LOD, baked occlusion, selective dynamic shadows and wet street highlights. |
| Plate | Linear scene into a size-limited render target with up to two MSAA samples | Meter for the coat and shop window together. Test FP16 only where the bandwidth is justified. |
| Film | Fullscreen shader converts to luminance, adds a bright halo approximation, curves exposure, weaves the gate and adds film wear | Compare the same shot against archive frame studies. Add shutter integration within the frame if profiling permits. |
| Exhibition | Controls, map and intertitles sit above the plate. One render after the latest completed tick. | Keep text sharp at native output resolution. Keep readable prompts at 4:3, wide desktop and both phone orientations. |

A tick is **41.667 ms**. A 60 Hz display holds alternate frames for two and three refreshes. A 120 Hz display can hold each for five. There is no synthetic motion between exposures. A slow device may skip visible exposures. Six catch-up ticks cap the effect of a stalled frame. Pause, hidden tabs and focus loss reset the elapsed-time baseline. Validate a ten-second replay at 24, 30, 60, 90, 120 and 144 Hz. Each should produce 240 simulation ticks. Measure presented frames separately. A fixed simulation clock cannot guarantee GPU throughput.

### Silver image

The film pass lives in [projector.js](src/projector.js). Take luminance in linear light with weights 0.2126, 0.7152 and 0.0722. Use a cross of four nearby samples for a small halo around highlights. Compress the toe and shoulder, roll off the corners and write the same value to all RGB channels. Keep the plate near black at its darkest point and retain details in lit whites. Use frame number and output pixel position for grain. Gate drift is subpixel to about two pixels. Exposure variation is subtle. Scratches occasionally persist over several frames. Dirt changes with the film. The pause switch removes these wear effects while preserving monochrome and the tone curve.

The live plate caps its area near 1.65 million pixels. Fine text is independent of that cap. The first performance pass should measure CPU simulation, submission, GPU main view, resolve, film and total frame pacing on the same route. Aim for a p95 CPU frame under 12 ms, p95 GPU under 30 ms and p95 submitted frame under the 41.667 ms deadline. CPU and GPU work can overlap. These are targets awaiting device measurements. Reduce plate area, shadow distance and small dressing before altering timing. Preserve silhouettes, mission markers, contrast and the UI.

**Reference shots.** Keep a fixed State Street establishing shot, a close face against a lit shop window, the roof against fog, the Wabash train in motion and an approach to a dark alley. Check that the brightest mark belongs to a useful object. Read the hat against the sky. Confirm equal color channels on the plate, no temporal crawl on static text and no camera crossing during the climb. The current tests verify boot, controls and cadence. Visual quality and performance still require these captured comparisons.

## Acting and the pit

| Study | Observation to log | Game test |
| --- | --- | --- |
| [The Immigrant, 1917, National Film Registry essays](https://www.loc.gov/programs/national-film-preservation-board/film-registry/descriptions-and-essays/) | A character tries to look respectable while gravity disagrees. Mark glance, preparation and delayed reaction. | Read the gag with a black silhouette before animating the face. |
| [One Week, 1920, Library of Congress](https://www.loc.gov/static/programs/national-film-preservation-board/documents/one_week.pdf) | How a wide frame reveals an architectural joke and the actor’s escape lane. | Check that a trolley, destination and obstruction are visible together. |
| [The Boxing Cats, 1894, Edison collection](https://www.loc.gov/item/00694112/) | Period static framing and the contrast between a small performer and a large gesture. | Compare the width of the stage with two standing cats. Use animated performers only. |
| [Muybridge, A Cat Running, plate 720, 1887](https://wellcomecollection.org/works/prqxj7y6) | Spine compression, extension, paw grouping and flight. | Mark contacts in the study, then adapt the balance for a two-legged courier. |
| [Muybridge, A Man Performing a Forward Flip, plate 365, 1887](https://wellcomecollection.org/works/rzxuaeby) | Center of mass, tuck, opening and landing. | Track hips and landing distance across the wide shot. |

Use the original silent releases as US public-domain study material. Check any particular restoration, score, recording, transfer and territory before reuse. The historical films and studies are reference links. No film frames or recordings are bundled.

**Rig plan.** Build independent spine, scapula, neck, ear, jaw, eyelid, whisker and tail controls. Keep the root coherent through a change in gait. Use planted-foot IK with a sliding tolerance under two centimetres in a held stance. Use paired hand and foot targets on the ladder, with a four-contact rest pose. Resolve the satchel, cap and coat tails after body motion. Bake deterministic secondary motion for the low tier. A camera cut cannot reset a tail or a falling hat.

**What is audible today.** [pit.js](src/pit.js) renders an abbreviated instrumental adaptation of the first strain of [Scott Joplin’s *The Entertainer*, John Stark, 1902](https://www.loc.gov/item/2023864238/). The piano uses decaying partials. The car and roofs add a synthesized reed doubling. The mono bus is filtered roughly from 115 Hz to 3.95 kHz. Short filtered noise bursts stand in for clacks, a board slap, an audience chuckle and applause. No recording, vocals, paid service calls or API keys are included.

**Final exhibition brief.** Make it sound as if the audience, pianist and effects operator share the room. The silent picture is the performance. The talkie-era color comes from a narrow mono perspective, soft transients and the distance to the pit. Preserve unfiltered masters and apply the exhibition treatment only once. Record room tone separately. Leave long stretches without effects. Avoid continuous engine loops and constant footfalls.

| Moment | Instrumental direction | Live effects operator and audience |
| --- | --- | --- |
| Title and assignment | Solo upright with space for the command card | Projector settles. One latch as the case shuts. |
| Quiet delivery | Piano carries the public-domain cue | One knuckle on wood. Hold for the returning knock. |
| Street pursuit | Piano-led jazz orchestra with reeds, brass, bass and restrained traps | A tray and a board cover the collision. Delay the laugh until the hat lands. |
| Lift and roof | Thin to piano alone as the street falls away | A pulley squeak at departure. Let the skyline breathe. |
| Final receipt | Bring the band back only for the house or curtain call | One applause response, then leave the ending card quiet. |

The production music desk may use authorized instrumental recordings or cleared period editions. Archive source edition, arrangement credit, recording owner, output ID and distribution scope separately. ElevenLabs Pro is the proposed foley workstation. Suno Pro and ElevenLabs Music are proposed external music workstations for approved sessions. Account access, billing and distribution permissions are outside this repository. Use no spoken dialogue, lyrics or sung hooks. Never place a vendor key in a browser bundle, public workflow log or project file.

## Production organization

Master owns the plan and a single integration branch. Maestro coordinates the tool queue while other owners work in parallel. Treat these as accountable roles, with named outputs and review partners. A single operator can carry multiple roles when workers are unavailable. Record who actually performed each pass.

| Role | Owns | Hands to |
| --- | --- | --- |
| Master | Sprint goal, dependencies, branch, acceptance tests, conflict resolution, merge recommendation | The project owner gets a playable candidate, evidence and unresolved risks. |
| Maestro | CLI, package management, Blender, Krita, GIMP, browser checks, exports and reproducible builds. Operates authorized external audio sessions. | All owners get tool versions, paths, hashes, job logs and a clear account of disabled tools. |
| Storyteller | Plot, characters, NPC schedules, branching dialogue, receipts, missions, recovery and endings | Engine receives state changes. Animator and Composer receive cue IDs. |
| Artist | Concepts, anatomy, costume, materials, retopology, LODs and exports | Animator receives a versioned rig interface. Engine receives budgets and reference plates. |
| Animator | Rig, IK, contact events, physical comedy, camera safety and recovery | Engine receives clips, root motion and interrupt windows. Storyteller reviews readability. |
| Engine | Simulation clock, input, shader chain, streaming, interaction, state and performance | All owners get stable schemas and automated tests. |
| Environment | Survey sources, district geometry, levels, doors, lights, navigation and world continuity | Engine receives collision and route fixtures. Storyteller receives named locations. |
| Composer | Instrumental source and rights ledger, cue spotting, piano and orchestra direction, foley, crowd response and mix review | Maestro receives approved cue IDs, masters and export requirements. |

### Sprint roadmap

Sprints are exit-gated. Each one ends in a playable build, a short recorded route, tests and an explicit list of compromises. A rendering change that loses a delivery or misses the return path blocks that sprint.

| Phase | Playable result | Exit evidence |
| --- | --- | --- |
| 0 · The Last Tin | The baseline in this repository. Sixteen compressed blocks, two deliveries, three endings, repeatable night runs and a Tauri shell. | Browser smoke, simulation fixtures, Pages deployment and native build matrix. |
| 1 · The Velvet Paw | Take one corner to production quality. Walk through a real club entrance, play or bypass the hat-check gag, trade a tin for Alma’s receipt and return outside. Pip can still serve the club. | Stable street address, entry and exit, replayable gag, one approved Blackie look, all old paths green and measured performance. |
| 2 · The High Hat | Replace the single climb with a lobby, service stairs, freight lift, fire escape and roof route. | Every height has two ways out. Test lift queues, camera occlusion, mid-climb checkpoints and return with cargo. |
| 3 · The street department | Introduce measured Loop blocks, the elevated circuit, drivable traffic and named navigation. | Source ledger, three verified walks, two drive plans and streaming stress test. |
| 4 · The print room | Persistent dispatch, multiple couriers, club consumption, shortfalls, saves and recovery. | Replay and accounting invariants across district unload and save migration. |
| 5 · River business | Two-level Wacker, river crossings and the next three reels. | Date review, branch coverage and at least one return consequence for each ending. |
| 6 · Last call | Late campaign, final ownership decisions, orchestra and foley pass, accessibility and localization. | Fully muted completion, sound review, read-speed tests and saved campaigns through every ending. |
| 7 · Exhibition | [Restrict Reel access to the active save](TODO.md#phase-7--exhibition), profile assets and build signed release candidates for distribution. | Campaign progression checks, on-device smoke matrix, third-party rights inventory, rollback rehearsal and human release sign-off. |

## Build, test and release

The canonical repository is [creditunionfruitfly/tuxedoboss](https://github.com/creditunionfruitfly/tuxedoboss). Use the exact name for clones, CI and deployment. The project runs without a backend or runtime CDN. Install Node 24 and Git. Start in a parent directory where the clone can be created.

```sh
git clone https://github.com/creditunionfruitfly/tuxedoboss.git
cd tuxedoboss
npm ci
npm test
npm run build
npx playwright install chromium
npm run smoke
npm start
```

Open [the local game](http://127.0.0.1:4173/tuxedoboss/) or double-click `dist/index.html` after building. The source HTML is a template. The bundler injects the CSS, code, Three.js license and embedded PNGs and compressed GLBs. Rebuild after edits. On a bare Linux host use `npx playwright install --with-deps chromium` if the browser requires system packages. Smoke tests also accept `PLAY_URL` for a deployed URL.

| Path | Responsibility |
| --- | --- |
| [src/sim.js](src/sim.js) | Deterministic state, coordinates, stock, crew, collision and story outcomes |
| [src/main.js](src/main.js) and [src/look.css](src/look.css) | Input, focus, exhibition cards, touch interface and clock |
| [src/projector.js](src/projector.js) | WebGL stages, resolution, camera and film treatment |
| [src/cast](src/cast) and [art/ensemble](art/ensemble) | Skinned players, Blender sources, actions, street scenes, intertitles and screen tests |
| [src/actors.js](src/actors.js) and [src/city.js](src/city.js) | Vehicles, props, city geometry, materials and batches |
| [src/map.js](src/map.js) and [src/pit.js](src/pit.js) | Playable overhead fallback and instrumental audio |
| [tests](tests) | Rule fixtures and desktop/mobile browser smoke |
| [src-tauri](src-tauri) | Native shell, bundle identity and Rust entry points |

### GitHub Pages

[Check and project](.github/workflows/pages.yml) runs on pull requests, main pushes and manual dispatch. A clean npm install, simulation tests, bundling and two Chromium viewports precede upload. Check the **frames** artifact for the Loop and portrait layout. Only a successful main build goes to the **github-pages** environment. The deployment job alone receives Pages and OIDC write permissions. GitHub Pages uses GitHub Actions as its source. Roll back through a reviewed revert to a known-good tree and verify the deployed title and first delivery. Never publish a developer’s working directory.

### Tauri 2

Read the [platform prerequisites](https://v2.tauri.app/start/prerequisites/) and [CLI reference](https://v2.tauri.app/reference/cli/). Install Rust through rustup and the platform SDK. The project pins the npm CLI launcher. Its first invocation needs registry access. Generate icons before compiling. Keep the web build and icon generation in the project root. The Tauri host invokes the web build again before packaging.

```sh
npm ci
npm run build
npm run tauri -- icon art/mark.svg
npm run tauri -- dev
```

| Platform | Build command after setup | CI output |
| --- | --- | --- |
| Linux x86-64 | `npm run tauri -- build --ci --bundles deb` | Debian package on Ubuntu 24.04 with WebKitGTK 4.1 |
| macOS Apple silicon | `APPLE_SIGNING_IDENTITY=- npm run tauri -- build --ci --bundles dmg` | Ad hoc signed DMG for testing |
| Windows x64 | `npm run tauri -- build --ci --bundles nsis` | NSIS installer with no publisher certificate |
| Android ARM64 | `npm run tauri -- android init --ci`, then `npm run tauri -- android build --ci --apk --aab --target aarch64` | Release APK and AAB. Ordinary builds are unsigned. |
| iOS Simulator on Apple silicon | `npm run tauri -- ios init --ci`, then `npm run tauri -- ios build --ci --target aarch64-sim` | Zipped simulator app, macOS host required |
| iOS device | After registration and provisioning, use `npm run tauri -- ios build --ci --target aarch64 --export-method app-store-connect` on macOS | Signed IPA only with the device signing job and matching profile |

[Native releases](.github/workflows/native.yml) runs on main for shell, icon, signing script or workflow changes. Use manual dispatch to test game-only changes across native platforms. Version tags beginning with `v` also request signed mobile builds. The matrix runs independent jobs and retains successful packages even if a sibling fails. A successful tag run prepares a **draft** release. It never submits an app to a store. Check that the tag, npm, Cargo and Tauri versions agree before tagging. The first builds resolve Rust dependencies from Cargo.toml. Commit the generated application Cargo.lock before a reproducible release freeze.

**Signing.** Configure protected GitHub Actions secrets on a trusted release ref. For [Android](https://v2.tauri.app/distribute/sign/android/), provide `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`, `ANDROID_STORE_PASSWORD` and `ANDROID_KEY_PASSWORD`. The signing step aligns and verifies the APK and signs the AAB. For [iOS](https://v2.tauri.app/distribute/sign/ios/), register `io.github.creditunionfruitfly.tuxedoboss` or change the identifier before provisioning. Set `APPLE_DEVELOPMENT_TEAM`, `IOS_CERTIFICATE` (base64 P12), `IOS_CERTIFICATE_PASSWORD` and `IOS_MOBILE_PROVISION` (base64 profile). Missing credentials should fail a signed run. Developer ID signing, macOS notarization, Windows publisher signing, store listings and physical-device validation remain release tasks.

### Engineering conventions

Use small topic branches and one integrating owner. Read [AGENTS.md](AGENTS.md) before editing. Use metres, seconds, ticks, integer stock and stable IDs. Avoid DOM calls in the simulation. Never advance story from a shader or use random visual output to decide gameplay. Bind imported animation contacts to integer ticks. Keep asset source, export recipe and runtime data separate. Require a dated source for a changed street, a before/after plate for a visual change and a failing fixture for a gameplay correction.

Treat the keyboard, touch, overhead view, muted play and reduced-motion preference as supported paths. Check a 390 × 844 phone, landscape phone, 1280 × 720 desktop and a narrow window before a public cut. Report actual hardware, browser, resolution, commit and route with any frame measurement. Record a skipped test as skipped. Leave credentials, tool caches, installed dependencies, unsanctioned media and generated installers out of Git.

### Street data notice

[City of Chicago data terms](https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html)

This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one’s own risk.
