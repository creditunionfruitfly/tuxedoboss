# The Last Tin · Cast and motion

[Local review and verification](HANDOFF.md) · [Blackie](source/blackie.blend) · [The Boss](source/the-boss.blend) · [All players, takes and triangle counts](animations.md)

![Blackie in the saved rig](review/blackie-Idle-0-0-face.png)

[Run](review/blackie-Run-4--36.png) · [Strap and tail](review/blackie-Walk-5-141.png) · [The Boss seated](review/the-boss-Loan-24--31.png) · [Sneer](review/the-boss-Sneer-22-23.png)

## Working with the players

The 14 files in **source** are independent, editable Blender 5.3.1 scenes. Each opens with the control armature selected. Enable viewport overlays, enter Pose Mode and use the Action Editor to select an action. Make a single-user copy before editing. The first frame is tick zero. Set the preview range to the action length. Use the Root bone for placement and F12 for the studio lighting, fur and fabrics.

Each player has a 49-bone **Controls** armature and a matching hidden **Deform** armature driven by local copy constraints. The coloured handles are grouped by body, expression, limbs, costume and tail. The nine tail controls follow the spine. Carry moves the watch or satchel. The face supports gaze, blinks, ears, whiskers, brows, lips and jaw. Separate shoulder, hock, paw and toe pivots carry the skin. Foot and hand targets are solved during authoring and baked to editable local keys. Posing in Blender uses FK. The groom is a layer of short tapered mesh locks over the two original painted coats.

Blender uses metres, +Z up, −Y forward and a floor origin. The web files use +Y up and +Z forward. World north is −Z. **web** contains self-contained glTF 2.0 skins, linear greys, woven UV swatches, three mesh levels via MSFT_lod and the named takes. The closest mesh is the default. The web picture uses vertex markings and smaller fabrics, with the strand layer retained in Blender.

## Source and export

All models, animations, markings, swatches and renders here were made for Tuxedo Boss. The starting point was the project's [two costume studies](../cast-blockouts/README.md), based on the original [cast sheet](../cast.png) and [key art](../marquee.png). Those studies remain intact. Supporting designs interpret the project brief using a common feline construction, individually tailored faces, proportions, uniforms and props. The two porters wear the removable hats from the Paw set. Four rival uniforms correspond to State, Wabash, Washington and Clark. The roof attendant and three musicians are original supporting designs. No outside mesh, motion capture, fabric, sound or recording was added.

The offline scripts run from the project root. Set BLENDER to the installed executable. Choose fresh output folders. A web build needs only the committed GLBs.

```sh
mkdir -p .talkie
work=$(mktemp -d .talkie/cast-export.XXXXXX)
"$BLENDER" -b --factory-startup --python-exit-code 1 -P art/ensemble/author/export.py -- art/ensemble/source "$work/web"
"$BLENDER" -b --factory-startup --python-exit-code 1 -P art/ensemble/author/studies.py -- art/ensemble/source "$work/studies"
```

To reconstruct the original keyed scenes from the costume studies, run the following separately. This recipe omits later manual Blender edits. Append one or more player IDs to assemble or export a subset. The exporter expects this rig's local basis, garment cuts, vertex groups and keyed action channels. Update the action's ticks property if retiming.

```sh
"$BLENDER" -b --factory-startup --python-exit-code 1 -P art/ensemble/author/assemble.py -- "$work/source" blackie the-boss
```
