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


## v3: Stages + playable game

Open **play.html**. You pick fighters and a stage, then fight to 3 stocks. P2 is the CPU by default.

    cd /workspace/KOLBrawl && python3 -m http.server 8080
    # then open http://localhost:8080/play.html   (index.html = character viewer, it links to play.html)

### Controls
| | Move | Jump | Attack (neutral/air = jab, left/right + attack on ground = smash) | Special / Finisher |
|---|---|---|---|---|
| P1 | A / D | W (double jump in air), S = drop through soft platform | F | G (when the finisher meter is full, G fires the finisher) |
| P2 | ← / → | ↑, ↓ = drop | K | L |

Enter = start / rematch, Esc = back to character select.

### Rules
- Damage % rises with each hit. Knockback grows with % and is scaled by the victim's weight (Smash-style). Hits cause hitstun, hitstop, sparks and screen shake.
- 3 stocks. Leaving the blast zone means a ring-out: you get a blast VFX, then respawn on a platform with a short invincibility.
- **Orbs** float in now and then. A few hits break one, and whoever breaks it gets their **finisher** (Rex: _Liquidation_ → "LIQUIDATED!", Frisk: _Rug Phase_ → "PHASED OUT!"). The finisher plays the full animation + VFX and deals heavy damage/knockback.
- "GAME!" shows when only one fighter has stocks left.

### Stages (stages/*.js, registered in stages/registry.js)
- **FTX Arena**: a main stage plus two floating soft platforms, a 350-member instanced bobbing crowd, an FTT/USD candle screen and red tickers. **Hazard: FTT coin.** A siren and red flash warn you 2 s ahead, then a giant gold "FTT" coin rolls across the stage (15%, strong knockback). Jump over it or stand on a platform.
- **FTX HQ Bahamas**: a wooden terrace, a yacht dock ("MARGIN CALL"), two awning soft platforms, palms, a pool and glass towers. **Hazard: BANKRUPTCY STORM.** The sky darkens, rain falls and wind pushes fighters sideways. Lightning strikes are telegraphed by ground markers about 1.1 s before each bolt (12%, launches upward).
- Hazards run automatically (arena every ~14 s, storm every ~18 s).

Each stage file exports data (spawns, platform colliders with solid/soft, camera bounds, blast zone, hero camera) plus build() and a hazard object.

### Adding a fighter
1. Create characters/<id>/<id>.js. It must export build() (returns { root, mixer, clips: { idle, run, jump, finisher } }) and createFinisherFX(scene, character), the same contract as Rex/Frisk.
2. Add one entry to ROSTER in **characters/registry.js**:
   - Identity: id, name, handle, portrait, color, module path, scale, height.
   - hurt circle and stats (weight, walk, air, jump, doubleJump, gravity, maxFall).
   - moves.jab / moves.smash: melee frame data + hitbox.
   - moves.special: 'projectile' | 'dash'.
   - finisher: name, title, duration, impact time, damage/base/growth/angle/range, impactLocal, fxSpace.
3. Done. The select screen, HUD, AI and engine read everything from the registry.

### Adding a stage
Copy stages/ftx-arena.js, then edit its data block plus build()/hazard. Register it in stages/registry.js.

### Rendering previews
    node tools/render-gameplay.mjs stills   # previews/stage-*.png (1600x900)
    node tools/render-gameplay.mjs video    # previews/gameplay-preview.mp4 (scripted director, deterministic seed)



## v3.1: FrankDGods + shared toy builder
- New fighter **FrankDGods** (@FrankDGods): characters/frankdgods/frankdgods.js, GLB, hero at previews/frankdgods-hero.png. Original vinyl-toy caricature: bleached tight curls, mustache, sleepy smug lids, blue tee, stacked bead necklaces.
- His **special (TODO Special)** and **ultimate (TODO Ultimate / "ULTIMATE!")** are clearly marked PLACEHOLDERS: a generic orb toss and a generic leap-slam with a shockwave and light pillar. Entries flagged placeholder: true in the registry.
- **characters/common/toy.js** is a shared builder: makeToyFighter(spec) builds a rigged big-headed toy (same node names as Rex/Frisk) from a spec. The spec sets colors, hair style (curly / crop / wavy / buzz / swept / messy), outfit (tee / henley / suit / vest / hoodie / jacket), face (lids, mustache, beard, stubble, glasses...), necklaces, and an extras(K) hook for props/hats. It also builds idle / run / jump / placeholder finisher / victory clips and a generic finisher VFX.
- The index.html viewer and tools/render-previews.mjs now read the roster from characters/registry.js, so a new entry shows up in play.html, in the viewer (?char=<id>), and in the preview renderer with no extra wiring:

      node tools/render-previews.mjs frankdgods hero   # previews/frankdgods-hero.png
      node tools/render-previews.mjs frankdgods glb    # characters/frankdgods/frankdgods.glb


## v3.1.1: FrankDGods fix
- FrankDGods skin lightened to a fair complexion to match his real look. Everything else is unchanged.
- Roster handle corrected to @frankdegods (the real X account).
- Rebuilt characters/frankdgods/frankdgods.glb and re-rendered previews/frankdgods-hero.png.

## v3.2: Toly
- New fighter **Toly** (@toly; picture from /workspace/kol-brawl/toly-pfp.jpg, copied to assets/toly-pfp.jpg): characters/toly/toly.js, characters/toly/toly.glb, hero at previews/toly-hero.png.
- Original vinyl-toy caricature built with characters/common/toy.js: black bucket hat, yellow bandana mask over nose/mouth with a pointed drape, messy dark hair with violet fringe, purple eyes, black techwear jacket with collar flares and a harness strap with small neon tabs. No Solana "S" mark, logo or text.
- Placeholder special ("TODO Special", generic orb toss) and ultimate ("TODO Ultimate" / "ULTIMATE!", generic leap-slam). Flagged placeholder: true.
- Selectable in play.html and the viewer (index.html?char=toly).

## v3.2.1: Toly cap
- Toly's black bucket hat is replaced by a black dad hat / sports cap with a curved front brim, worn forward so his eyes show, with "BP26" text on the side of the crown. The yellow bandana and black techwear jacket are unchanged.
- Rebuilt characters/toly/toly.glb and re-rendered previews/toly-hero.png.

## v3.3: Loshmi
- New fighter **Loshmi** (@loshmi; picture from /workspace/kol-brawl/loshmi-pfp.jpg, copied to assets/loshmi-pfp.jpg): characters/loshmi/loshmi.js, characters/loshmi/loshmi.glb, hero at previews/loshmi-hero.png.
- Original vinyl-toy caricature: short dark buzz cut with a clean hairline, thick dark brows, short trimmed beard along the jaw and chin, mustache, toothy half-smile, steel-blue hoodie with a hood and white drawstrings over a black tee, white sneakers.
- Placeholder special ("TODO Special") and ultimate ("TODO Ultimate" / "ULTIMATE!"). Flagged placeholder: true. Selectable in play.html and the viewer (index.html?char=loshmi).
- characters/common/toy.js gained a 'short' hair style (buzz cut with a clean hairline, optional fade).

## v3.2.2: Toly cap text
- "BP26" moved from the front of Toly's cap to the side panel of the crown (his left, +X), so it reads at an angle in the hero shot. The brim now has a stronger dad-hat curve (droops toward the tip and sides).
- Rebuilt characters/toly/toly.glb and re-rendered previews/toly-hero.png.

## v3.4: Vo
- New fighter **Vo** (@vohvohh; picture from /workspace/kol-brawl/vohvohh-pfp.jpg, copied to assets/vo-pfp.jpg): characters/vo/vo.js, characters/vo/vo.glb, hero at previews/vo-hero.png.
- Original vinyl-toy caricature inspired by the PFP vibe: golden cartoon pup, long floppy ears, big brown eyes with lashes, cream muzzle with a black nose and gentle smile, cheek spots, floating golden halo, teal zip jacket with a white collar lining and pink/white diagonal stripes, white sneakers with pink soles. No Avalanche logo or branding.
- Placeholder special ("TODO Special") and ultimate ("TODO Ultimate" / "ULTIMATE!"). Flagged placeholder: true. Selectable in play.html and the viewer (index.html?char=vo).
- Roster entries can set viewer: { hero: {...} } to override the viewer's hero framing (Vo uses a wider framing so the halo fits).

## v3.5: Full kits + original ultimates for FrankDGods, Toly, Loshmi, Vo
All six fighters are now fully playable in play.html (no more placeholder kits). Previews: `previews/<id>-ultimate.png` (finisher hero frames) and `previews/ultimates-v3.5.mp4` (all four ultimates back to back, 1280x720 H.264).

| Fighter | Jab | Smash | Special | Ultimate (callout) |
|---|---|---|---|---|
| FrankDGods | Bead Swipe | Drip Kick | Floor Price Roll: rolls a loop of beads along the floor that pops foes up | Floor Sweep ("SOLD OUT!"): smug lean-back, necklace flick, the beads sweep the floor to the target, mustache twirl, then an NFT-frame SOLD OUT stamp slams it |
| Toly | Ping | Leader Kick | Tx Burst: three tiny transaction blocks (multi-hit) | Proof of History ("FINALIZED!"): levitates inside a spiral of glowing hash-timestamp ticks, snaps, and fires a high-throughput barrage of tiny tx blocks at the target (purple/teal, no logos) |
| Loshmi | Hoodie Jab | Drawstring Uppercut (launches up) | Hood Rush: shoulder-charge dash | Road to 7 Figs ("SEVEN FIGS!"): pulls his hood up, a green candle chart rockets up behind him, he rides the top candle and drops a drawstring uppercut on the target |
| Vo | Paw Pat | Halo Bonk | Halo Toss: throws a spinning golden halo | Good Boy Judgment ("HEAVENLY!"): his halo grows huge and spins, happy pup spin, then a halo-ring shockwave and a golden light beam slam down on the target |

Engine / rig additions (backwards compatible; Rex and Frisk unchanged):
- Moves can layer `windup` (anticipation) -> `pose` (strike) -> `follow` (follow-through) and add a root `lunge` / `hop`. Hitboxes for the four were measured against the striking limb at mid-active frames (`node tools/test-fighters.mjs align`).
- Hit reactions: toy fighters ship `hit` (snap-back flinch) and `tumble` (launch spin) clips, used automatically in hitstun.
- Finishers: `cam` camera beats ([t, distance, yOffset, weightTowardTarget], held ~0.4 s past impact), `targeted` (impact centred on the locked target), `travel` (dash to the target, used by Loshmi). FX receive the fighter/target context.
- Projectiles: new `beads`, `blocks`, `halo` meshes and multi-shot `count`/`gap`. Dashes can take `dashVy`.
- Toly's cap: thick extruded brim with a real dad-hat arch and droop, brows tucked under the brim, crown hugs the forehead (no skin gap), and a larger "BP26" decal wrapping the left side panel.

Tools: `node tools/test-fighters.mjs [align|func|match|all] [ids]` (headless checks, prints page errors), `node tools/render-ultimates.mjs [sheet|pick|hero|video|all] [ids]`.

## v3.5.1: Rex vs FrankDGods gameplay clip
- `previews/rex-vs-frankdgods-v3.5.mp4`: 30.4s, 1280x720 H.264 yuv420p faststart, 2-stock CPU match on FTX Arena (seed 4). Rex uses Headset Slap, Neck Whip and Burger Toss, FrankDGods trades hits back, and at t=26 a director gives Rex the finisher and sets FrankDGods to 80%. Drive-Thru Liquidation hits at 27.28s and KOs FrankDGods' last stock at 27.98s, then GAME! / LEWTENANT REX WINS.
- Tool: `node tools/render-rex-vs-frank.mjs [seed=4] [stage=ftx-arena] [tailSeconds=2.4]` (set `CRF` to change quality).

## v3.5.2: Polish pass
- **Impact flash:** the finisher impact no longer whites out the screen. `HUD.flash` now draws a partial, colored vignette pulse (capped at ~42% opacity, clear center), tinted with the finisher's title color (`game/hud.js`, `game/hud.css`, `game/engine.js`). Re-rendered `previews/*-ultimate.png`.
- **CPU specials:** `game/ai.js` uses specials at sensible ranges on a cooldown: projectiles at mid range (3-10.5), ground-rolling beads a bit closer and only when level (2.6-8.5), dashes to close distance from mid range (3-8).
- **Simultaneous last-stock KO:** the match result is decided once at the end of each step (`game/engine.js`), so same-frame KOs are all counted. If nobody is left, the HUD shows "DRAW!" / "NOBODY WINS" (`game/hud.js`).
- **Finisher camera:** shared beat for all six fighters (`game/engine.js` updateCamera): eased push-in to a close-up on the attacker over the first ~0.5s, hold through the windup, fast whip to the target just before impact, 0.3s hold on the hit, then the camera follows the launched victim until ~0.9s after the KO. The old per-fighter `finisher.cam` keys are no longer used. New clip: `previews/ultimates-v3.5.2.mp4`.

## v3.6.0: Arena polish, new FTX Arena crowd, FTX Arena branding
- **Arena visual polish:** canvas textures now use mipmaps + 8x anisotropy (less aliasing/shimmer) and a shared wordmark lettering helper was added (stages/common.js). Key-light shadows are softer with a normal bias, so no shadow acne (game/engine.js). FTX Arena: softer key, stronger ambient and rim light so fighters separate from the crowd; matte floor; front edge strips and the ticker ribbon moved off coplanar surfaces (no z-fighting); jumbotron and side screens pulled forward off their frames; tier lips and aisle steps on the stands; softer spotlight beams (stages/ftx-arena.js). FTX HQ Bahamas: softer, balanced daylight and slightly deeper fog; lower-contrast tower windows with rounded corners and a glass gradient (less moire); pool lifted off the terrace top (stages/ftx-hq-bahamas.js). Platform positions, spawns, camera bounds and blast zones are unchanged.
- **FTX Arena crowd:** the pill-figure crowd is replaced by instanced low-poly fans in muted team colors, with raised cheering arms, muted skin heads and dark hair. They bob subtly (more with hype) and sway, and about 1 in 5 holds a twinkling phone light. Each fan is one merged geometry with per-part vertex tints, so the whole crowd is 2 draw calls (stages/ftx-arena.js).
- **FTX Arena branding:** big overhead "FTX ARENA" sign above the jumbotron, jumbotron header, two hanging "FTX ARENA" banners, courtside ribbon boards with "FTX ARENA", front deck ribbon end panels, and a center-court floor mark (gold ring + "FTX ARENA"). All of it uses original bold italic parody lettering; no real FTX logo. The parody tickers stay.
- Previews: re-rendered previews/stage-ftx-arena.png and previews/stage-ftx-hq-bahamas.png; new previews/gameplay-v3.6.mp4 (Rex vs Frisk on FTX Arena, Drive-Thru Liquidation KO at ~20.8s, trimmed to 25s) via node tools/render-gameplay-v36.mjs [seed=7]; re-rendered previews/rex-vs-frankdgods-v3.6.mp4 with the v3.5.2 finisher camera (Rex wins).

## v3.7.0: Threadguy
- New fighter **Threadguy** (@notthreadguy; picture from /workspace/kol-brawl/Threadguy-pfp.jpg, copied to assets/threadguy-pfp.jpg): characters/threadguy/threadguy.js, characters/threadguy/threadguy.glb, hero at previews/threadguy-hero.png. Built with the shared toy builder: tousled, voluminous light-brown wavy hair, brown mustache, light stubble, grey suit over a white shirt with a dark tie.
- Moves: Quote Jab, Mic Drop Kick, special Hot Take (throws a crumpled paper ball; new 'paper' projectile mesh in game/engine.js). Ultimate: Thread Drop -> "RATIOED!" (adjusts his tie, types in the air, then points as a stack of reply posts slams the target with a ratio burst).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=threadguy.

## v3.8.0: Razmer
- New fighter **Razmer** (@rasmr_eth; picture from /workspace/kol-brawl/Razmer-pfp.jpg, copied to assets/razmer-pfp.jpg): characters/razmer/razmer.js, characters/razmer/razmer.glb, hero at previews/razmer-hero.png. Built with the shared toy builder: short dark tousled hair, thick dark brows, light stubble, charcoal henley with a buttoned placket, silver chain bracelet, and a glass of red wine in his right hand.
- Moves: Swirl Jab (left hand), Sommelier Kick, special Cork Pop (fires a flying cork; new 'cork' projectile mesh in game/engine.js). Ultimate: Vintage Reserve -> "CHEERS!" (swirls the glass, raises a toast, then tips it as a giant wave of red wine crashes onto the target).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=razmer.

## v3.9.0: Ansem
- New fighter **Ansem** (@blknoiz06; picture from /workspace/kol-brawl/Ansem-pfp.jpg, copied to assets/ansem-pfp.jpg): characters/ansem/ansem.js, characters/ansem/ansem.glb, hero at previews/ansem-hero.png. Built with the shared toy builder: a cream-white cat with cat ears poking above a tan wide-brim explorer hat, round orange-tinted glasses, a long flowing white beard with whiskers, a brown trench coat with a small green pin, and a wooden baseball bat resting on his shoulder. No logos.
- Moves: Bat Jab, Home Run Swing, special Bat Crack (a dashing bat swing). Ultimate: Noiz Wizard -> "WAGMI!" (strokes his beard, raises the bat as green candles orbit him, then swings as green candles erupt under the target).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=ansem.

## v3.10.0: Raj Gokal
- New fighter **Raj Gokal** (@rajgokal; picture from /workspace/kol-brawl/rajgokal-pfp.jpg, copied to assets/raj-gokal-pfp.jpg): characters/raj-gokal/raj-gokal.js, characters/raj-gokal/raj-gokal.glb, hero at previews/raj-gokal-hero.png. Built with the shared toy builder: short dark hair with faded sides, a full thick dark beard and mustache, a big toothy grin, charcoal suit jacket, white shirt and a blue-violet tie with small dots. No Solana logo or branding.
- Moves: Handshake Jab, Boardroom Kick, special Validator Toss (throws a glowing violet validator cube with a teal edge; new 'validator' projectile mesh in game/engine.js). Ultimate: Mainnet Launch -> "CONFIRMED!" (laughs and spreads his arms as ledger blocks stack behind him, then slams a fist as a block tower erupts under the target).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=raj-gokal.

## v3.11.0: Bandit
- New fighter **Bandit** (@banditxbt; picture from /workspace/kol-brawl/banditxbt-pfp.jpg, copied to assets/bandit-pfp.jpg): characters/bandit/bandit.js, characters/bandit/bandit.glb, hero at previews/bandit-hero.png. Built with the shared toy builder: a pale anime-style chibi with big glossy black eyes, soft light-brown hair with a jagged fringe, chunky black over-ear headphones with silver rings and a blue accent, a white shirt with a small purple tie under a cream sweater vest with a maroon trim, and a tiny lapel pin.
- Moves: Vibe Jab, Headphone Swing, special Vibe Check (throws a glowing music note; new 'note' projectile mesh in game/engine.js). Ultimate: Inner Monologue -> "TRANSCENDED!" (cups his headphones as thought bubbles spiral up, then opens his eyes as glowing ideas burst on the target).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=bandit.

## v3.12.0: Quantum Clavicular
- New fighter **Quantum Clavicular** (original parody persona, no X handle; not based on any real account's likeness, no logos): characters/quantum-clavicular/quantum-clavicular.js, characters/quantum-clavicular/quantum-clavicular.glb, hero at previews/quantum-clavicular-hero.png. A quantum-computing know-it-all with a looksmaxxing-parody look: chiseled cheekbones and square jaw, smug half-lidded expression, sleek platinum side-swept hair, a white futuristic lab coat over a black turtleneck, glowing cyan/violet qubit accents and a small holographic qubit by his head.
- Moves: Jawline Jab, Mewing Uppercut, special Qubit Flick (throws a glowing cyan qubit orb with violet rings; new 'qubit' projectile mesh in game/engine.js). Ultimate: Quantum Supremacy -> "DECOHERED!" (slicks his hair back, holographic qubits orbit him, then a finger snap collapses a superposition burst on the target).
- Portrait: assets/quantum-clavicular-pfp.png, an original crop of his hero render (no reference photo exists).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=quantum-clavicular.

## v3.13.0: Bitcoin Little Pump
- New fighter **Bitcoin Little Pump** (original parody persona, no X handle; not based on any real person, no logos): characters/bitcoin-little-pump/bitcoin-little-pump.js, characters/bitcoin-little-pump/bitcoin-little-pump.glb, hero at previews/bitcoin-little-pump-hero.png. An ironic "dump instead of pump" hype character: hyped open-mouth grin, spiky dark hair under a red candle-shaped cap with a wick, a bright crimson quilted puffer jacket with dark wick stripes and a glowing red downward arrow, an orange-gold chain with a plain coin medallion, and chunky white sneakers with red soles.
- Moves: Hype Jab, Candle Slam, special Dump Candle (throws a small red candlestick; new 'candle' projectile mesh in game/engine.js). Ultimate: Red Candle Dump -> "DUMPED!" (hypes up pumping his arms, leaps as red candles rain down, then slams as a huge red candle crashes onto the target with a downward-arrow burst).
- Portrait: assets/bitcoin-little-pump-pfp.png, cropped from his hero render.
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=bitcoin-little-pump.

## v3.14.0: Easy Eats Bodega
- New fighter **Easy Eats Bodega** (@NotSoEasyMoney; picture from /workspace/kol-brawl/notsoeasymoney-pfp.jpg, copied to assets/easy-eats-bodega-pfp.jpg): characters/easy-eats-bodega/easy-eats-bodega.js, characters/easy-eats-bodega/easy-eats-bodega.glb, hero at previews/easy-eats-bodega-hero.png. Built with the shared toy builder: a fluffy white cartoon dog with floppy ears, big blue eyes, a black nose and tongue out, wearing a yellow Hawaiian shirt with red and blue flowers and blue pants.
- Moves: Paw Swat, Bodega Bonk, special Bodega Bag (throws a brown paper takeout bag; new 'bag' projectile mesh in game/engine.js). Ultimate: Bodega Run -> "EASY EATS!" (happy pant, a spin dash, then tosses a giant bodega bag that bursts into snacks over the target).
- Registered in characters/registry.js, so he is selectable in play.html and via index.html?char=easy-eats-bodega.

## v3.15.0: Removed Quantum Clavicular and Bitcoin Little Pump
- Removed fighters **Quantum Clavicular** (v3.12.0) and **Bitcoin Little Pump** (v3.13.0): deleted characters/quantum-clavicular/, characters/bitcoin-little-pump/, their hero previews and portrait crops, and both entries in characters/registry.js.
- Removed their 'qubit' and 'candle' projectile meshes from game/engine.js. The v3.12.0 and v3.13.0 notes above are kept as history only; those files no longer exist.
- Roster is now 12: Lewtenant Rex, Frisk, FrankDGods, Toly, Loshmi, Vo, Threadguy, Razmer, Ansem, Raj Gokal, Bandit, Easy Eats Bodega.

## v3.16.0: Fighter visual upgrade (Visual Elevation Part 1)
- New characters/common/finish.js, used by the shared toy builder plus Rex and Frisk, so all 12 fighters get it. It sorts materials into glossy (eyes, lenses, buttons, accessories), satin vinyl (skin, plastic) and soft matte cloth, hair and fur (with sheen), and adds a subtle fresnel rim so silhouettes stand out. Only materials change: bones, clips and the glTF export are untouched.
- Shared builder: sleeve cuffs and pant hems on every toy fighter; the vest now has a real V-neck trim plus a hem band; a softer, higher-resolution hair fade with no seam artifacts; new face.beardShape 'tapered' and face.mouthZ options.
- Ansem: the bat is now gripped in his right fist (parented to handR). A deterministic wrist driven by the arm pose keeps it upright at rest, cocks it back on windup and swings it out on jab, smash, special and the ultimate.
- Razmer: the wine glass is held by its stem inside his right fist, with curled fingers and a thumb.
- Raj Gokal: a tapered full beard replaces the round chin lump, and his grin sits on top of the beard.
- Bandit: proper maroon V-neck vest trim; a jagged fringe that follows the hairline; thin, soft arched brows.
- Hero studio (index.html): radial backdrop, warm and cool kicker lights, tighter shadows, 2x supersampled hero renders.
- All 12 .glb files re-exported and all 12 previews/<id>-hero.png re-rendered. Before/after images: previews/compare-ansem.png, compare-razmer.png, compare-raj-gokal.png, compare-bandit.png.

## v3.17.0: VFX, animation smoothing, arena and HUD (Visual Elevation Part 2)
- Combat VFX (game/vfx.js rewrite): hit sparks scale with hit weight across 4 tiers (jab / special / smash and hazards / ultimate). Each spark has a white core and flash, a colored star, 1 to 3 shockwave rings, streaks aimed along the launch direction, and falling sparks. Ring-outs fire a Smash-style KO blast: a beam, a starburst, rings, and confetti and embers thrown back toward the arena. Also new: jump, landing and run dust (landing dust scales with fall speed), dash afterimage trails, projectile trails, and charge motes while a fighter holds the finisher. VFX randomness uses its own seeded PRNG, so the simulation and captures stay deterministic.
- Camera: shake is trauma-based and damped, plus a spring kick in the hit direction. Both scale with hit weight: subtle on a jab, sharp on a smash, huge on an ultimate or KO. Victims shudder during hit-stop (visual only; hit-stop timing is unchanged). New game.rumble() gives rolling hazards a shake that holds steady instead of stacking.
- Crowd (FTX Arena): game.crowd energy rises on big hits, ultimates and KOs. All 350 fans bounce faster and higher, extra phones light up and strobe, and a cheer wave spreads out from the impact. The crowd now keeps animating during finisher cinematics (stage.ambient).
- Animation: base clips (idle, run, jump, hit, tumble, finisher) cross-fade over 0.07 to 0.14 s instead of cutting hard. The root eases out of clip-driven poses, and the hitstun lean eases in and out.
- Toly and Vo ultimates toned down: dimmer beams, lights, rings and flashes, and a tinted ultimate impact core, so finisher frames no longer blow out to white.
- FTX Arena: the jumbotron, the FTX ARENA sign and the banners moved back to z = -36 and down. There is a new dark back wall with glowing suite strips, the side screens moved in, and the camera's minimum distance went from 17 to 20 with a slight downward bias. The sign stays fully in frame in standard and close-up shots, and the courtside ticker sits clear above the HUD. Spotlights now have an inner core, a fade toward the floor and lamp flares. The engine adds warm and cool kicker lights for rim separation.
- HUD: compact Smash-style player cards with a portrait frame, a color tag, italic damage %, stocks and a cosmetic ultimate meter. The meter fills from damage dealt and taken and glows when the finisher is ready. Damage % follows a color ramp (white, yellow, orange, red, deep red) and pops and shakes in proportion to the hit.
- Previews: previews/v3.17-hit-hud.png, previews/v3.17-arena-framing.png, previews/v3.17-ko-blast.png, previews/v3.17-vo-ultimate.png, previews/v3.17-toly-ultimate.png.

## v3.18.0: 4-player versus mode, battle-sim clip and playable demo
- **2P / 4P versus in play.html.** Use the 2P / 4P toggle on the select screen, or open play.html?mode=4p (or ?players=4; ?players=3 opens 4P with P4 off). There are four player slots: P1 red, P2 blue, P3 gold, P4 green. Each slot can be HUMAN, CPU or OFF, and FIGHT needs at least 2 active fighters. 4P defaults to P1 HUMAN and P2–P4 CPU, and all four slots can be human on one keyboard and/or gamepads.
- **Select screen.** A Smash-style grid shows all 12 fighters with portraits, names and handles, and colored P1–P4 / CPU chips mark who picked whom. Each slot has a panel with big art, a HUMAN/CPU/OFF toggle and its keys. There is a stage picker (FTX Arena / FTX HQ Bahamas), a stocks setting, a FIGHT! button and a controls strip.
  - Picking with the mouse: click a fighter and it goes to the next active slot in turn; click a slot panel first to choose which slot picks.
  - Picking with the keyboard or a gamepad: each player's move keys move their own cursor, and their special key cycles HUMAN / CPU / OFF.
  - Enter or gamepad START = FIGHT.
- **Controls in 4P mode** (no key is shared between players):
  - P1: A/D move, W jump, S drop, F attack (hold a direction for smash), G special/finisher
  - P2: J/L move, I jump, K drop, U attack, O special
  - P3: ←/→ move, ↑ jump, ↓ drop, , (comma) attack, . (period) special
  - P4: Numpad 4/6 move, Numpad 8 jump, Numpad 5 drop, Numpad 1 attack, Numpad 2 special
  - Gamepads 1–4 (navigator.getGamepads(), pad N = slot N): left stick or D-pad move, A attack, B special, X/Y or up jump, down drop, START fight/rematch
- **Controls in 2P mode** (unchanged): P1 is the same as above; P2 is ←/→/↑/↓ with K attack and L special.
- **During a match:** Esc returns to character select. When a match ends, a GAME! banner shows the winner's portrait and seat, followed by REMATCH and CHARACTER SELECT buttons. Enter also rematches.
- **Engine.** Matches run with 2–4 fighters.
  - Stages gained spawns4: on FTX Arena, P1 and P2 start on the floor and P3 and P4 on the glass platforms; on Bahamas, two start on the terrace and two on the awning/cabana.
  - The new game.opts.slots keeps each fighter's seat color and tag even when a slot is OFF.
  - Any fighter can hit any other live fighter with melee, projectiles and finishers, and finishers lock onto the nearest opponent.
  - With 3 or more fighters, the CPU targets the nearest opponent that isn't respawning or invulnerable. Behaviour in 2-fighter matches is unchanged.
  - The camera frames the bounding box of all live fighters.
  - The HUD fits 4 compact cards across the bottom, below the courtside ticker.
  - The match ends when one fighter is left (DRAW if the last fighters are KO'd at the same time).
- **Captures** (tools/render-v318.mjs select|battle|demo|sim|smoke|all):
  - previews/battle-sim-v3.18.mp4: a 4-fighter CPU free-for-all on FTX Arena (Toly, Vo, Razmer, Raj Gokal) with ultimates and KOs.
  - previews/demo-4p-v3.18.mp4: the 4P select screen, where P1–P4 pick Rex, Ansem, Bandit and Easy Eats Bodega, then FIGHT and a 4-player battle. In the capture, the two HUMAN seats are driven by the CPU brain.
  - previews/v3.18-select-4p.png and previews/v3.18-battle-4p.png.
- **Run locally:** cd /workspace/KOLBrawl && python3 -m http.server 8080, then open http://localhost:8080/play.html?mode=4p (or play.html for 2P).

## v3.19.0: Fighter #13 — Macy
- New fighter **Macy** (id: macy, short: MACY, handle: blank, portrait at assets/macy-pfp.jpg): characters/macy/macy.js, characters/macy/model.glb (+ macy.glb), hero render at previews/macy-hero.png. Built in the KOLBrawl vinyl-toy style (characters/common/toy.js + finish.js): shaggy shoulder-length pale yellow/blonde hair with jagged bangs, huge expressive half-lidded bright green eyes with bold dark outlines, olive-taupe sleeveless tank top, casual slate-denim shorts and white sneakers, gripping an oversized wooden artist paintbrush with pink/cyan/gold paint-dipped bristles in her right fist (brushWrist() tracks her arm pose).
- Moves: Brush Flick (jab), Canvas Slam (smash), Paint Splash (special — new 'paint' colorful paint-glob projectile mesh in game/engine.js). Ultimate: Powerpuff Trio -> "SUGAR & SPICE!" (#FF6EC7) — Macy sweeps her paintbrush and summons three original tiny big-eyed vinyl-toy chibi superheroines in pink, baby-blue, and lime-green with glowing triple-color energy ribbons that streak across the arena and slam the target.
- Registered in characters/registry.js (roster is now 13 fighters) and updated the play.html character select grid to 7 columns so all 13 fighters sit cleanly in 2 rows with zero clipping.

## v3.19.1: Macy — blue eyes + light blue tank top
- Macy recolored: eyes are now a vibrant bright blue (iris #3DB4F5, rim #1E7FD0) and her tank top is a fun light blue (#7EC8F5) with deeper sky-blue trim/hem (#4FA6DE).
- Powerpuff Trio ultimate re-choreographed so the three chibi superheroines swirl around Macy, streak in with their ribbons and stack up on the target at impact.
- Re-exported characters/macy/model.glb (+ macy.glb), re-rendered previews/macy-hero.png, and added the ultimate clip previews/macy-ultimate.mp4 with peak-action keyframe previews/macy-ultimate.png.

## v3.20.0: Visual Quality Pass (PBR Vinyl Toys, Studio Lighting, Contact Shadows & Animation Polish)
- **Richer PBR vinyl-toy materials** (`characters/common/finish.js`, `characters/common/toy.js`): explicit separation across metal props, glossy lacquer (eyes, lenses, paint tips), sculpted vinyl hair, velvety matte cloth, and satin vinyl skin with subtle warm subsurface-like wrap shading, hemisphere cavity darkening under chins/bangs/collars, and stronger upward-weighted studio fresnel rim lighting across all 13 fighters.
- **Studio environment, lighting, shadows & tone mapping** (`characters/common/finish.js`, `index.html`, `play.html`, `game/engine.js`, `game/hud.css`, `stages/ftx-arena.js`, `stages/ftx-hq-bahamas.js`): replaced generic RoomEnvironment with a custom procedural Studio Softbox PMREM environment, switched to ACES Filmic tone mapping, tightened shadow frustums for sharper cast shadows, added dynamic per-fighter grounded contact shadows that scale and fade with height, upgraded the FTX Arena court to a satin broadcast finish with deeper atmospheric crowd separation, and added a subtle broadcast edge vignette.
- **Improved camera framing & animation polish** (`game/engine.js`, `stages/ftx-arena.js`): tighter, more readable battle framing (`minDist: 17.6`, subtle velocity lead) and wider finisher framing so attackers and targets stay cleanly on screen; added volume-preserving squash-and-stretch springs on jumps, landings, strikes, and hit impacts, smooth run momentum lean, aerial pitch, frame-rate-independent yaw turns, and silkier clip cross-fades across all 13 fighters.
- **Before / after previews:** `previews/v3.20-before-hero.png`, `previews/v3.20-after-hero.png`, `previews/v3.20-before-battle.png`, `previews/v3.20-after-battle.png`, `previews/v3.20-before-after.png`, and 9 s 4P showcase clip `previews/v3.20-quality-pass.mp4`.
