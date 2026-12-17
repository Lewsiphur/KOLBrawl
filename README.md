# KOL Brawl

Smash-style browser fighter with crypto Twitter KOLs. Built with three.js (vendored in `vendor/three`), with no build step.

## Fighter 1: Lewtenant Rex (@Lewsiphur)
- `characters/lewtenant-rex/lewtenant-rex.js`: a procedural vinyl-toy dino built from an Object3D pivot rig (root, hips, spine, neck1-3, head, jaw, mic, armL/R, legL/R, tail1/2) plus AnimationClips (idle, run, jump, finisher) and the finisher VFX.
- `characters/lewtenant-rex/lewtenant-rex.glb`: the rigged model with its 4 clips, exported with GLTFExporter.
- Finisher: **Drive-Thru Liquidation**. The dino spins its headset mic up, whips its neck forward and shouts, firing shockwave rings plus burgers, red candles and gold "M" tokens. Then "LIQUIDATED!" flashes on screen.

## Fighter 2: Frisk (@friskk)
- `characters/frisk/frisk.js` builds an original ghost-themed toy character. He has a jagged crown of dark hair with slate streaks, a heavy-lidded side-eye, ear gauges and a black turtleneck, all on a crimson palette. He has cel-style outlines that glow purple/teal when he goes ghostly.
- His idle is a floaty hover. His run is a cocky jog that leaves ghost trails, and his jump phases semi-transparent at the peak.
- Finisher: **Rug Phase**. He goes intangible and glows teal/purple, then dives through the stage via a portal. He erupts under the opponent's spot in a spectral beam that fires ghostly trading cards and teal/purple ecto shockwave rings. Then "PHASED OUT!" flashes on screen.
- `characters/frisk/frisk.glb` has the rig and 4 clips. The outline shells and glow are viewer-only and left out of the export.

## Run
`python3 -m http.server`, then open `/index.html` (switch fighters with Rex / Frisk or `?char=rex|frisk`; buttons: Idle / Run / Jump / Finisher / Preview loop / Download GLB).

## Previews
`npm i`, then run `node tools/render-previews.mjs <rex|frisk> [hero|glb|video|frames|all]`. It uses headless Chrome (SwiftShader) and ffmpeg, and steps time deterministically.
