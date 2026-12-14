# Sprint 01 · Acceptance sheet

Use this as a template for RESULTS.md. **All rows start untested.** Every result needs a candidate SHA, reviewer, observed outcome and an evidence path. Use PASS, FAIL or BLOCKED. Name the reason for a blocked check. A passing build records compilation only. It cannot substitute for a device playtest.

## Capture the reference before editing

Run from the integration checkout. Install one copy of the baseline in a separate worktree if HEAD has later gameplay changes. Record the protected SHA and the actual input SHA. Use a clean Node 24 installation, an installed Chromium, the same OS/browser hardware and the same input trace on both builds.

```sh
npm ci
npm test
npm run build
npx playwright install chromium
npm run smoke
npm start
```

The server remains active in that terminal. Open a second terminal at the same checkout and run `PLAY_URL=http://127.0.0.1:4173/tuxedoboss/ npm run smoke`. Preserve each run’s loop.png and phone.png before the next run overwrites them. The public main site is the baseline until an approved merge. Use local previews for unmerged changes.

## Routes and invariants

| ID | Required check | Evidence |
| --- | --- | --- |
| VP01 | State and Washington to the Paw. Approach from the south and north, walk and drive, park, then enter on foot. Return to a free street position, with the vehicle where it was left. | Two uncut routes and assertions for door transforms, separation, held input and re-entry. |
| VP02 | Walk around the rack, spin it, interrupt during anticipation and try it with the landing occupied. Each branch ends with control restored. | Tick trace, a wide shot showing the rack, both performers and exit, and a blocked-landing fixture. |
| VP03 | Enter and leave before delivering. Serve Alma once. Interact repeatedly, revisit, pause during delivery and approach after Pip serves. Never duplicate a receipt. | Inventory log before and after each interaction. Check personal, hired and same-tick orders. |
| VP04 | Complete both club orders, both Pip destinations, copy and quiet choices, all three endings, the print-shop refill, one night-shift cycle and all roof returns. | Prior tests plus new end-to-end fixtures. No test teleports through the new interior in the primary walkthrough. |
| VP05 | The overhead fallback can enter, navigate, bypass, pay and exit. Test keyboard, mouse, touch and lost focus. No door prompt remains behind an intertitle. | Desktop 1280 × 720, phone 390 × 844 and landscape 844 × 390 screenshots. Check the smallest real target available. |
| VP06 | Coat, nose blaze, ears, whiskers and the satchel are readable under street and club lighting. No visible limb penetration or foot skating while planted. | Before/after face and back plates, turntable, rig and material manifest, triangles per LOD and visual review. |
| VP07 | The image stays neutral and the film pass advances with simulation ticks. Grain and weave switch off. Collision, state and cue order match across host refresh rates. | Same-input replay at 24/30/60/90/120/144 Hz, channel comparison, wear-on and wear-off captures. |
| VP08 | With sound muted the gag and every choice still read. With sound on there is no repeated applause when pausing or re-entering. The receipt and physical contacts have distinct effects. | Trigger counts, mix notes, source and rights ledger. No paid invocation required. |
| VP09 | Profile the same route with the same hardware, camera and quality settings. Warm up for 30 seconds and capture three 60-second runs. Report p50/p95 CPU, GPU if available, presented exposures, dropped frames, calls, triangles and payload. | Raw values and medians. Investigate any p95 over 41.667 ms or more than 10% slower than baseline. Distinguish display holds from missed exposure deadlines. If GPU timer queries are unavailable, document that limit. |
| VP10 | Build on a clean checkout. Smoke-test standalone HTML and project subpath. Exercise a native host on the available Mac. Check offline assets, duplicate loads, stale caches and the packaging diff. | Test log, file sizes, native launch observation and exact commands. Record platform gaps separately. Do not tag to run CI. |
| VP11 | Enter and exit twenty times, including a paused transition. Simulate a missing room asset and recover. Review blocked doors, retained resources, listeners and repeated receipts. | Memory and resource counts before and after, recovery fixture and no uncaught browser errors. |
| VP12 | Review changed files, source provenance, licensing notes, performance exceptions, known issues and migration needs. | Checkpoint summary and review-ready branch, results, PR text and explicit recommendation. |

### Numerical oracles

Start with three tins and $2. Before the final choice, carried stock plus orders in transit plus served clubs must equal three. Both personal receipts leave $8, one hired delivery leaves $7, and two hires leave $6. Before entering the Canary there must be a single carried tin and two confirmed receipts. Only the copy branch opens printing, at $4. The indoor transition never changes these totals. The recorded state must be identical after a paused intertitle, a repeated click or an invalid interaction that has no effect.

### Handoff record

For every task report ID, worker, reviewer, base SHA, submitted SHA, outcome, tests and actual results, evidence paths, downstream dependencies, unresolved risks and the next command. Put the accepted integration SHA above the results table. Keep the final docs commit separate if needed to avoid self-referential hashes. For rollback identify which changes to revert, which assets to restore and which tests prove recovery. Never claim a physical device, paid tool, signed build or independent reviewer that was not actually used.
