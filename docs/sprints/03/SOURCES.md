# Loop survey and art ledger

Checked 15 December 2026 for a game set in autumn 1928. This is a compressed play space. The drawings, registration marks and block IDs belong to the project. No historic scan, museum photograph, map tile, recorded sound or City basemap ships with the picture.

## Measurements

The [City of Chicago street center lines](https://data.cityofchicago.org/Transportation/Street-Center-Lines/6imu-meau/about) supply modern intersection relationships. The public map is dated 31 July 2013 with an update on 24 April 2024. The [underlying table](https://data.cityofchicago.org/api/views/pr57-gg9e) identifies its time period as August 2016. Confidence is high for present-day order, limited for unaltered 1928 positions. Retain node IDs and measurement facts. Do not infer period façades or lots. The [City data terms](https://www.chicago.gov/city/en/narr/foia/data_disclaimer.html) include a display notice, reservations and indemnity conditions. The notice is in the README and under **How to play → Street data** in the offline game. No separate license for imagery is assumed.

The [control ledger](survey/controls.csv) contains 64 intersections. Longitude and latitude use WGS84. The tangent plane has east and north in metres, zero elevation and its origin at State and Madison, node 6275 (−87.6278061°, 41.8820420°). Convert geodetic positions to Earth-centred Cartesian coordinates, subtract the origin, then rotate to the local east and north axes. Use the midpoint of the two LaSalle approaches at Jackson. The generator excludes both validation points from all interval estimates. It takes median chord lengths over the remaining rows and columns. The table also records the final game coordinates at each crossing.

| Consecutive axes | Median centre-to-centre intervals in metres | In-game transform |
| --- | --- | --- |
| Franklin, Wells, LaSalle, Clark, Dearborn, State, Wabash, Michigan | 123.14, 121.99, 122.33, 122.82, 132.58, 132.59, 148.25 | West from Clark multiply by 0.36. Keep the four original intervals at 36 each. |
| Lake, Randolph, Washington, Madison, Monroe, Adams, Jackson, Van Buren | 140.42, 140.63, 135.19, 142.66, 141.54, 141.25, 141.25 | South from Monroe multiply by 0.32. Keep the four original intervals at 36 each. |

The game retains State and Washington at (0, 0) for earlier saves. X increases east, Y increases up and Z increases south. The orthogonal grid removes the tilt of the surveyed street lines. Footprints leave a 12 m street corridor between adjacent blocks. The original sixteen roof indices, heights and entrance offsets stay fixed. Streetcar stops are named for their service area, with boarding at a marked curb within the block.

**Validation.** Interpolate the withheld position along the same cross street, weighted by the two adjacent median intervals. Compare in the uncompressed tangent plane. Wells at Washington is 0.73 m off. **State at Adams is 3.14 m off**, over the 3 m review threshold. Retain that flag. Do not use that prediction for lot boundaries or place a period entrance from it. Arcade Flats is a fictional notice west of State. Neither historical parcel registration nor historian sign-off has been completed. The 1927 [Sanborn collection](https://digital.library.illinois.edu/items/21dc5660-d050-013b-46a1-02d0d7bfd6e4-0) returned HTTP 403. No measurements were taken from it.

### Reproduce the axes

Run in a clean checkout. The first extract contained 716 features and had SHA-256 `9b57cd01dc9cffc0fefff14c6b7c4c435e246c9eda0a129be9fd8be4f5a08ee1`. Portal revisions and row ordering may change. Review any resulting diff before replacing the ledger.

```sh
mkdir -p .talkie/03
curl -fsSL -G 'https://data.cityofchicago.org/resource/pr57-gg9e.json' \
  --data-urlencode '$where=within_box(the_geom,41.889,-87.642,41.871,-87.621)' \
  --data-urlencode '$limit=5000' -o .talkie/03/loop.json
python3 scripts/street/measure.py .talkie/03/loop.json
node scripts/plate-map.mjs
```

## Period decisions and rights

| Source and date | Evidence and confidence | Use in the picture |
| --- | --- | --- |
| Rand McNally, [Chicago Rapid Transit Company map](https://www.chicago-l.org/maps/route/maps/1926map.jpg), listed under [1926](https://www.chicago-l.org/maps/route/index.html) | The Loop inset shows a closed elevated circuit and connections. High confidence in connectivity. The main sheet has north to the right. | Topology only. No scan or tracing. |
| National Park Service, [HAER IL-1, Union Elevated Railroad](https://tile.loc.gov/storage-services/master/pnp/habshaer/il/il0300/il0389/data/il0389data.pdf#page=3), transmitted 1983, PDF pages 2–3 | The 1897 loop follows Wells, Van Buren, Wabash and Lake. High confidence in street sequence. | Original geometry follows these four axes with 11 m corner radii. The 932.42 game metre circuit, columns, clearances, station signs and single circulating train are staging choices. No agency images. |
| Illinois Railway Museum, [Brill car 3142](https://www.irm.org/player/cta3142/), built 1923 | Steel double-ended arch-roof family, 48 seats, length 48 ft 11 in, width 8 ft 8 in, height 12 ft. High confidence in the listed dimensions. Restoration reflects about 1950. | Use proportions and car type. Original mesh, trucks, hardware, glass, lettering and finishes. Museum photography viewed for reference only, all rights retained by its owners. |
| CTA, [2016 historic calendar](https://www.transitchicago.com/assets/1/6/15JD_072_historic_calendar_2016.pdf#page=8), July and notes on PDF page 17 | Madison carried east–west downtown traffic. The illustrated Peter Witt dates from 1929, after this story. | Corridor evidence only. No calendar image, text, livery or later car copied. Route 28, exact stops, press pass, terminal reversal and use of a Brill type here are fictional. |

The boarding side, double leaves, seats, cable run, speeds, traffic patterns, rents, prices and outcomes are authored for play. The Clarion on Franklin, Arcade Flats on Adams and the commercial addresses have no claimed real tenants. District names group game blocks. The river, Wacker decks and an exact 1928 skyline remain outside this survey.

## Source and export

[Madison-28.blend](../../../art/streetcar/Madison-28.blend) is the editable source. [Study](../../../art/streetcar/study.png) shows both trolley poles for inspection. The game raises the trailing one. The vehicle collection has 28 objects including four axles on two trucks, eight separate door leaves and editable type. The studio is excluded. Blender uses metres, +Y forward and Z up. The [GLB](../../../art/streetcar/madison.glb) uses −Z forward and Y up. Reopening measured 14.912 m long, 2.854 m wide across projecting steps, and 5.598 m high to the raised pole. The nominal body is about 2.64 m wide and 3.66 m high.

```sh
blender --factory-startup --background -t 6 art/streetcar/Madison-28.blend \
  --python-exit-code 1 -P scripts/street/export.py -- --study
```

Use the installed Blender executable. This checks dimensions and parts, renders the study and replaces the derived GLB from an unsaved in-memory conversion. Keep the source when editing. [The construction recipe](../../../scripts/street/streetcar.py) refuses to overwrite a source. Run it only in a separate empty study directory with Blender's `--python-exit-code 1 -P` options. The game embeds compressed GLB bytes during the build.

All review stills and the silent route recording come directly from the project build, captured by Playwright. The comparison plate comes from the previous merged build. No new composition, recording, external font file or third-party model was added. The existing ensemble, game score and source notices remain in place.
