# Tuxedo Boss TODOs

## Phase 7 · Exhibition

**Reel access follows the active campaign save.** Keep the [local screening shortcuts](README.md#phase-5--river-business--local-screening) available during development. Check the following before release.

- [ ] Start every fresh campaign at Reel I. Completing a Reel unlocks the next one in that campaign and records the result in its save.
- [ ] Remove direct starts for unearned Reels from the release menus. Enforce the same rule when the game handles a start request, including shortcuts and repeated actions.
- [ ] Resume the current Reel with its existing choices. Preserve earned progress on reload and when upgrading earlier saves. A missing or unreadable save must never grant access to later Reels.
- [ ] Test fresh, in-progress, completed and recovered campaigns. Switch between two saves and verify one cannot unlock a Reel for the other. Check keyboard and touch on the standalone file, Pages path and native host.
