# Cast studies · WIP 01

[Lineup](lineup.png) · [Blackie](blackie-study.png) · [Eye check](blackie-portrait.png) · [The Boss](the-boss-study.png)

Open [blackie.blend](blackie.blend) or [the-boss.blend](the-boss.blend) in Blender 5.3.1. Select the **Floor** parent in the Outliner to move a character. Both use metres, Z up and −Y forward. The studio is separate. Use F12 for the coat markings, tweed and pinstripes. The study sheets show front, side and back at a fixed pose.

Original meshes, curves, procedural materials and Cycles renders for Tuxedo Boss. The project's [cast sheet](../cast.png) guided the silhouettes and costumes. The [marquee](../marquee.png) guided the faces and asymmetric blaze. Rear details are inferred. No external assets are required.

**Next pass.** Refine the shoulder seams, collar, pocketed paws and strap attachments. Check the bag in stride and the chain seated. Grooming, deformation topology, rigs, animation, LODs and game export remain open.

**Verified locally** on Apple M5, 16 GB, macOS 27.0. Both saved scenes reopened independently with Blender in background mode and rendered the views above. The desktop thumbnail cache was unwritable. The project files and PNGs saved successfully.

Baseline `e789bfbc30e1f3d733b76e3b48eaafb977886f03` on `art/cast-blockouts` · Node 24.24.0 · npm 11.21.3. A clean archive passed `npm ci`, `npm test` (41 tests) and `npm run build`. No playable changes or browser smoke run. Local art review only. Switch back to `main` to leave this work aside.
