# Blackie · Sprint 01 archive

The active rig, clips and motion studies are in [the Reel I company](../../ensemble/README.md). Run `node art/velvet/blackie/check.mjs` to check the current three detail levels, paw separation and contact drift. The notes below document the earlier implementation.

## Original shop sheet

Original procedural model for this game. The design references the repository’s cast.png and marquee.png costume studies. No external mesh, scan, recording or texture. The source in src/velvet/blackie.js builds directly into the standalone HTML via npm run build. No offline bake, proprietary application or download at play time. The original cat rig remains available as a fallback.

Metre scale, root on floor, +Y up and +Z nose. Body carries shoulders, legs, paws, head and tail. The satchel and curved strap share the coat transform. The head carries the eye glints, muzzle, asymmetric blaze, whiskers, ears and cap. Greys are vertex colours in sRGB converted to linear light, standard shading with roughness .81, plus the original soft shadow. Rigid components merge per joint. Phase follows distance, with 43% stance per paw and separate toe lift in flight. Duck and reaching offsets layer on after pose.

Run `node art/velvet/blackie/check.mjs` for finite geometry, planted paw displacement and budgets including the shadow. Detail 12 (street) costs 12,907 triangles and 10 draws. Detail 8 (wide club) costs 6,539 and 10. Overhead uses a drawn symbol. Camera recipes for the local turntable use a 43° lens at radius 3.2 m and height 1.31 m, aiming at y=1.08 m every 45° with wear disabled. Compare the 1.9 m face crop against the street and inspect the bag from behind and in profile. See the sprint results for local frames.
