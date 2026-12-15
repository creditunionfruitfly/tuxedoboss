# Courtesy cab 38 · River Business

## Date and provenance

Blackie's driver works for a fictional hotel fleet in autumn 1928. An older carrier with a landaulet body leaves the passenger in the light behind the driver's glazed compartment. The taximeter rides on the cowl. The house pays for the ride.

| Reference reviewed | Decision |
| --- | --- |
| [Commercial West, 14 April 1928, page 9](https://fraser.stlouisfed.org/files/docs/publications/nfr/commercialwest/commercialwest_19280414.pdf#page=9) reports a rate reduction by two Chicago fleets. | Competition for fares predates the story. The rental benefit and fare arrangements are fiction. |
| [The Henry Ford, taxicab collection](https://www.thehenryford.org/collections/explore/sets/detail/taxicabs) dates a split-roof landaulet to 1917, a Model D Checker photograph to 1923 and a Yellow Cab to 1925. [MoMA, The Taxi Project](https://assets.moma.org/documents/moma_catalogue_2460_300297574.pdf#page=122) dates Checker's landaulette to 1924. | A fixed driver's canopy, folded rear hood and running boards suit this period. The fictional body combines features of earlier cars. |
| [Checker Cab Taxi Garage and Office, National Register nomination](https://detroitmi.gov/sites/detroitmi.localhost/files/events/2019-04/MI_Wayne%20County_Checker%20Cab%20Taxi%20Garage%20and%20Office%20Building.pdf#page=22), section 8, locates the checkerboard beltline in Chicago in June 1922. | A two-row band wraps each side of the game model. Number 38, the door lettering and plate are invented. |
| [NIST Museum, 2020, updated 2022](https://www.nist.gov/nist-museum/fare-fair-taximeter-testing-1920s-and-today) reviews 1928 and 1929 taximeter studies. | A mechanical box and small flag let the audience identify a hired car. The visible distance uses compressed game metres. |

The links are research references. The game includes no scans, photographs, recordings or third-party vehicle models from them. [cab-stage.js](../../../src/print/cab-stage.js) creates the body, wheels, spare, lettering and glass at runtime. Driver and passenger use this repository's [porter-west and Blackie models](../../../art/ensemble/README.md) with cab-specific seating and hand positions. The driver is a second casting of the porter. The lead Animator reviews poses and views. Maestro owns the browser captures.

## Walkthrough

1. Choose **Play Reel I → Print Room** and press **B**. Open **The editor’s desk → Keep a carbon copy → Apartments → Finch Rooms → Sign lease → Ride home**. The key costs $1. Watch the cab swing onto State and enter Finch. Pause en route to save a campaign, then reload at the same address and choose **Resume campaign**. The tab checkpoint also works.
2. At home press **E** or **Use** and select **Courtesy cab → High Hat**. Blackie steps out at the lobby. Use **B → Visit the Print Room** for the other direction. **E** or **Use** during travel requests an early drop on a clear curb. To board again, open **Print → My apartment → Ride home**. **M** toggles the map.
3. For a change of address, start another Print Room take. At the editor sell the negative. From **Dispatch board** send Dot to the Paw and Lou to the Canary. Wait for both signed slips, then open **Office → The editor’s desk → Take the landlord’s $2 → Run this edition → Office**. Under **Apartments**, sign at the Clarion and ride to Franklin. Use the courtesy cab there to reach State's Madison platform. Talk to Pip and board car 28 for Franklin. Walk from Franklin south toward Monroe for the hotel door.
4. Open **Print → My apartment → Move to a new address** outside and sign for Arcade Flats. Ride to Adams. Its courtesy cab stops at the Blind Canary. Try another ride home from Kinzie Wharf. The cab uses a bridge. From Lower Wacker, return to street level to hail it.

## Travel contract and checks

The cab runs on the same clock as deliveries and the Madison line. A fare stores the starting address, destination, parade closure, traffic delay and distance. The original vehicles stay parked and their titles are untouched. The route uses Loop centerlines, open spans and Upper Wacker. The car accelerates from a nearby clear rank, slows on bends and gives crossing traffic room. Busy curbs can displace pickup or drop-off by up to nine game metres. Boarding cuts to the seated passenger. Arrival cuts to the room or pavement. If a key expires in transit, the cab leaves Blackie outside and renewal remains available. Direct entry is possible at the destination threshold. A Phase 4 cab save resumes at the corresponding fraction of the journey with its original journal and clock.

Run `node --test tests/cab*.test.mjs tests/print*.test.mjs tests/river-camera.test.mjs` for migration, route sweeps, journals, camera clearance and the 2,160-tick replay at six host rates. Run `CAB=1 node tests/print-browser.mjs .talkie/05/fares wide,phone,flat` for an input-only route and in-flight campaign reload. Add `RECORD=1` and select `wide` for a short uninterrupted film. Omit `CAB` for all three leases, a damaged-save recovery and garage checks. Repeat with the local project path in `PLAY_URL`. Run `node tests/print-restart.mjs` for separate browser processes.
