# 4 · Print Room

**Planned.** Start from merged [Street Department](../03/GOAL.md) on its own branch after hands-on approval. Use its addresses, vehicle titles and receipt IDs. Preserve earlier routes.

## Keep the books

Run persistent dispatch with multiple couriers, club consumption and shortfalls. Unlock apartments through story progress at different Chicago addresses. Let Blackie choose where to live, pay rent, move and return to a usable home while the route keeps running.

## Acceptance

- Dispatch two couriers concurrently. Reserve stock and fees atomically, consume stock on the market clock and make a shortage change the next offer. Test interruption, delivery during a cut, duplicate receipts, a zero-cash recovery and a district unloading with an order in flight.
- Offer three enterable apartments in different named Chicago locations with distinct rents and travel benefits. Test gated availability before and after story decisions. Sign, enter, rest, renew, move and surrender a lease. Handle missed rent and recovery without locking any ending or destroying a vehicle.
- Include two branching landlord or newsroom conversations with later consequences. Prove at least three distinct outcomes for the print-room conflict based on evidence, supply and tenant choices. Test muted and alternate routes.
- Save and reload across restart. Migrate an earlier checkpoint, recover a damaged save and replay command logs twice. Reconcile every tin, receipt, courier, vehicle, key, lease and cent after migration and unload.
- Supply a playable review, recorded route, visual evidence, tests and diff. Stop for manual review before the final commit, PR and merge. Further reels and the full river expansion remain in later roadmap phases.
