# KOL Brawl

Smash-style browser fighter with crypto Twitter KOLs. Built with three.js (vendored in `vendor/three`), with no build step.

## Fighter 1: Lewtenant Rex (@Lewsiphur)
- `characters/lewtenant-rex/lewtenant-rex.js`: a procedural vinyl-toy dino built from an Object3D pivot rig (root, hips, spine, neck1-3, head, jaw, mic, armL/R, legL/R, tail1/2) plus AnimationClips (idle, run, jump, finisher) and the finisher VFX.
- `characters/lewtenant-rex/lewtenant-rex.glb`: the rigged model with its 4 clips, exported with GLTFExporter.
- Finisher: **Drive-Thru Liquidation**. The dino spins its headset mic up, whips its neck forward and shouts, firing shockwave rings plus burgers, red candles and gold "M" tokens. Then "LIQUIDATED!" flashes on screen.

## Run
`python3 -m http.server`, then open `/index.html` (buttons: Idle / Run / Jump / Finisher / Preview loop / Download GLB).

## Previews
`npm i`, then run `node tools/render-previews.mjs [hero|glb|video|frames|all]`. It uses headless Chrome (SwiftShader) and ffmpeg, and steps time deterministically.
