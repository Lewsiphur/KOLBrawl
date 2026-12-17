// FTX Arena: exchange-floor parody stage. Hazard: giant FTT coin rolls across the main platform.
import * as THREE from 'three';
import { vinyl, glow, canvasTex, slab, mesh, smooth, wordmark } from './common.js';
// minimal position+normal merge (vendored three has no BufferGeometryUtils)
const mergeGeos = (gs) => {
  const parts = gs.map((g) => (g.index ? g.toNonIndexed() : g)); const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'color']) { // color: per-part tints (v3.6)
    if (parts.some((g) => !g.attributes[name])) continue;
    const total = parts.reduce((a, g) => a + g.attributes[name].array.length, 0); const arr = new Float32Array(total); let o = 0;
    for (const g of parts) { arr.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, 3));
  }
  return out;
};

const TICKER = 'FTT ▼ 87.3%     SRM ▼ 91.0%     CUSTOMER FUNDS ▼ 100%     WITHDRAWALS: PAUSED     SOL ▼ 12.4%     "ASSETS ARE FINE" ▼ 99.9%     MARGIN CALLS ▲ 4,200%     ';

export default {
  id: 'ftx-arena', name: 'FTX Arena', subtitle: 'Exchange floor · Hazard: FTT coin roll',
  thumbColor: '#1a2550',
  spawns: [[-5, 0], [5, 0]],
  spawns4: [[-7, 0], [7, 0], [-6.5, 4.4], [6.5, 4.4]], // v3.18: P1/P2 on the floor, P3/P4 on the glass platforms
  platforms: [
    { id: 'main', x1: -11, x2: 11, y: 0, soft: false },
    { id: 'left', x1: -9, x2: -4, y: 4.4, soft: true },
    { id: 'right', x1: 4, x2: 9, y: 4.4, soft: true },
  ],
  camera: { minX: -12, maxX: 12, minY: 0.5, maxY: 9, minDist: 17.6, maxDist: 29, bias: 0.34 }, // v3.20: tighter, more readable broadcast framing while keeping the scoreboard & ticker clear
  blast: { left: -25, right: 25, top: 22, bottom: -12 },
  heroCam: { pos: [0, 6.5, 31], target: [0, 4.0, -3], fov: 40 },
  orbArea: { cx: 0, cy: 3.5, ax: 7, ay: 1.5 },
  build(ctx) {
    const { scene, rng, hud } = ctx;
    const root = new THREE.Group(); scene.add(root);
    scene.background = new THREE.Color(0x0b1026); scene.fog = new THREE.Fog(0x0b1026, 36, 118);
    ctx.lights.hemi.color.set(0xcfe0ff); ctx.lights.hemi.groundColor.set(0x2a2040);
    ctx.lights.hemi.intensity = 0.78; ctx.lights.key.intensity = 2.55; ctx.lights.fill.intensity = 0.62; ctx.lights.rim.intensity = 1.95; if (ctx.lights.kickC) { ctx.lights.kickC.intensity = 1.35; ctx.lights.kickW.intensity = 0.95; } // v3.20: sculptural arena spotlight contrast + crisp rim separation

    // main platform + trading floor decal
    const deck = slab(22, 1.4, 7, 0.5, vinyl(0x27314d)); deck.position.y = -0.7; root.add(deck);
    const floorTex = canvasTex(2048, 640, (g, w, h) => {
      g.fillStyle = '#171e38'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 128) for (let y = 0; y < h; y += 128) { g.fillStyle = (x / 128 + y / 128) % 2 ? '#1b2340' : '#161d36'; g.fillRect(x + 3, y + 3, 122, 122); }
      // center-court mark: ring + original FTX ARENA parody lettering
      g.strokeStyle = 'rgba(255,194,26,.85)'; g.lineWidth = 12; g.beginPath(); g.ellipse(w / 2, h / 2, 560, 250, 0, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(51,225,255,.45)'; g.lineWidth = 5; g.beginPath(); g.ellipse(w / 2, h / 2, 520, 222, 0, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, 40); g.lineTo(w / 2, h - 40); g.stroke();
      wordmark(g, 'FTX ARENA', w / 2, h / 2 + 6, 170, 'rgba(255,214,90,.92)', 'rgba(8,12,26,.85)');
      // court boundary lines
      g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 8; g.strokeRect(40, 36, w - 80, h - 72);
    });
    mesh(new THREE.PlaneGeometry(21.6, 6.6), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.48, metalness: 0.06, clearcoat: 0.24, clearcoatRoughness: 0.38, envMapIntensity: 0.48 }), root, [0, 0.085, 0], [-Math.PI / 2, 0, 0]);
    mesh(new THREE.BoxGeometry(22.1, 0.1, 0.14), new THREE.MeshStandardMaterial({ color: 0x33e1ff, emissive: 0x1fb6d6, emissiveIntensity: 0.8, roughness: 0.4 }), root, [0, 0.03, 3.5]);
    mesh(new THREE.BoxGeometry(22.1, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: 0xFFC21A, emissive: 0xb07f00, emissiveIntensity: 0.5, roughness: 0.4 }), root, [0, -1.36, 3.56]);
    mesh(new THREE.BoxGeometry(18, 4, 5), vinyl(0x161c30), root, [0, -3.2, -0.3], [0, 0, 0], [1, 1, 1]);
    // front ticker ribbon on the deck face
    const ribbon = canvasTex(2048, 64, () => {});
    mesh(new THREE.PlaneGeometry(21.4, 0.8), new THREE.MeshBasicMaterial({ map: ribbon }), root, [0, -0.72, 3.64]);
    mesh(new THREE.BoxGeometry(21.7, 0.98, 0.04), vinyl(0x070a14), root, [0, -0.72, 3.61]);
    // floating glass platforms
    for (const p of this.platforms.slice(1)) {
      const s = slab(p.x2 - p.x1, 0.4, 3, 0.18, vinyl(0x6fd8ff, { transparent: true, opacity: 0.8, roughness: 0.1, clearcoat: 1 }));
      s.position.set((p.x1 + p.x2) / 2, p.y - 0.2, 0); root.add(s);
      mesh(new THREE.BoxGeometry(p.x2 - p.x1 + 0.1, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xFFC21A }), root, [(p.x1 + p.x2) / 2, p.y - 0.36, 1.58]);
    }
    // crowd stands + instanced low-poly fans (v3.6: replaces the pill-figure crowd)
    const tiers = 7, perRow = 50;
    for (let i = 0; i < tiers; i++) {
      mesh(new THREE.BoxGeometry(64, 1.2, 1.7), vinyl(i % 2 ? 0x1a213c : 0x1f2746, { roughness: 0.8, clearcoat: 0.1 }), root, [0, -2.6 + i * 1.2, -11 - i * 1.6]);
      mesh(new THREE.BoxGeometry(64, 0.06, 1.72), new THREE.MeshStandardMaterial({ color: 0x2e3a66, roughness: 0.6 }), root, [0, -2.0 + i * 1.2 + 0.0, -11 - i * 1.6]);
    }
    // aisle steps between sections
    for (const ax of [-20, -7, 7, 20]) for (let i = 0; i < tiers; i++) mesh(new THREE.BoxGeometry(0.9, 0.08, 1.5), new THREE.MeshStandardMaterial({ color: 0x3a4778, roughness: 0.7 }), root, [ax, -1.97 + i * 1.2, -11 - i * 1.6]);
    const n = tiers * perRow;
    const fanMat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.0, vertexColors: true });
    // merge torso + head + arms into one low-poly fan geometry so the whole crowd is 2 draw calls (fans + phone lights)
    const geos = [];
    // v3.6b: vertex tints so heads/hair read as dark silhouettes while the torso keeps the instance team color
    const tint = (geo, c) => { geo = geo.index ? geo.toNonIndexed() : geo; const cnt = geo.attributes.position.count, a = new Float32Array(cnt * 3); const col = new THREE.Color(c); for (let i = 0; i < cnt; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo; };
    const addGeo = (geo, y, sx = 1, sy = 1, sz = 1, rz = 0, x = 0, c = 0xffffff) => { geo = tint(geo, c); geo.scale(sx, sy, sz); if (rz) geo.rotateZ(rz); geo.translate(x, y, 0); geos.push(geo); };
    addGeo(new THREE.CylinderGeometry(0.3, 0.24, 0.6, 8), 0.3, 1, 1, 0.75);                 // torso (shoulders wider than waist)
    addGeo(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 6), 0.65, 1, 1, 1, 0, 0, 0x8a8a8a);  // neck
    addGeo(new THREE.SphereGeometry(0.2, 10, 8), 0.82, 1, 1.08, 1, 0, 0, 0x9a8068);         // head (skin-toned, muted)
    addGeo(new THREE.SphereGeometry(0.21, 10, 6, 0, 6.283, 0, 1.25), 0.85, 1, 1.05, 1, 0, 0, 0x2a2230); // hair cap
    addGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.5, 5), 0.72, 1, 1, 1, -2.55, -0.36);  // left arm raised
    addGeo(new THREE.CylinderGeometry(0.055, 0.065, 0.5, 5), 0.72, 1, 1, 1, 2.55, 0.36);   // right arm raised
    const merged = mergeGeos(geos);
    const fans = new THREE.InstancedMesh(merged, fanMat, n);
    const phones = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.17), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), n);
    // team colors, slightly muted so the fighters read in front
    const shirts = [0xd9455a, 0xd9a524, 0x35b8d6, 0xc9cedd, 0x7450d6, 0x36c985, 0xd66ab8, 0x2c3a6b], skins = [0xd9b08e, 0xc08d63, 0x95623f, 0x63402a, 0xe8c9ae];
    const seats = []; const col = new THREE.Color();
    for (let i = 0; i < tiers; i++) for (let j = 0; j < perRow; j++) {
      const k = i * perRow + j; const x = -29 + j * 1.18 + (i % 2) * 0.5;
      seats.push({ x, y: -1.98 + i * 1.2, z: -10.6 - i * 1.6, ph: rng() * 6.28, sp: 2.2 + rng() * 2.2, phx: rng() * 6.28, phone: rng() < 0.22, tw: rng() * 6.28 });
      fans.setColorAt(k, col.set(shirts[Math.floor(rng() * shirts.length)]).multiplyScalar(0.72 - i * 0.035)); // darker toward the back rows
    }
    fans.castShadow = false; fans.receiveShadow = false; phones.frustumCulled = false; fans.frustumCulled = false;
    seats.forEach((st, k) => { st.phone2 = !st.phone && ((Math.imul(k + 1, 2654435761) >>> 0) % 100) < 45; }); // extra phones that light up on big moments (hash, keeps the sim rng untouched)
    root.add(fans, phones); const dummy = new THREE.Object3D();
    // ---- v3.17 back-wall assembly: pushed back to z=-36 and lowered so the jumbotron + FTX ARENA sign sit fully in frame ----
    const BZ = -36;
    // dark back wall with glowing luxury-suite strips (fills the view at wide zoom)
    const wallTex = canvasTex(2048, 512, (g, w, h) => {
      g.fillStyle = '#0a1024'; g.fillRect(0, 0, w, h);
      for (const [y, c] of [[150, 'rgba(255,194,26,.55)'], [300, 'rgba(51,225,255,.45)']]) {
        g.fillStyle = '#060a18'; g.fillRect(0, y - 26, w, 52);
        for (let x = 10; x < w; x += 64) { g.fillStyle = c; g.fillRect(x, y - 16, 44, 32); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y - 16, 44, 6); }
      }
      g.fillStyle = 'rgba(51,225,255,.35)'; g.fillRect(0, 404, w, 4);
    });
    mesh(new THREE.PlaneGeometry(150, 38), new THREE.MeshBasicMaterial({ map: wallTex, color: 0x9aa6c8 }), root, [0, 12, BZ - 1.2]);
    // giant screens
    const screenTex = canvasTex(1024, 480, () => {});
    mesh(new THREE.BoxGeometry(13.2, 6.6, 0.6), vinyl(0x0b0f1c), root, [0, 9.6, BZ]);
    mesh(new THREE.BoxGeometry(13.5, 0.14, 0.7), new THREE.MeshStandardMaterial({ color: 0xFFC21A, emissive: 0xb07f00, emissiveIntensity: 0.7 }), root, [0, 6.28, BZ]);
    mesh(new THREE.PlaneGeometry(12.6, 6.0), new THREE.MeshBasicMaterial({ map: screenTex }), root, [0, 9.6, BZ + 0.38]); // pulled forward off the frame face (no z-fighting)
    const sideTex = [canvasTex(1024, 200, () => {}), canvasTex(1024, 200, () => {})];
    for (const [i, sx] of [[0, -1], [1, 1]]) {
      const g = new THREE.Group(); g.position.set(sx * 15.5, 7.6, -25); g.rotation.y = -sx * 0.38; root.add(g);
      mesh(new THREE.BoxGeometry(10.6, 2.5, 0.4), vinyl(0x0b0f1c), g, [0, 0, -0.25]);
      mesh(new THREE.PlaneGeometry(10, 2.0), new THREE.MeshBasicMaterial({ map: sideTex[i] }), g, [0, 0, 0.02]);
    }
    // ---- FTX ARENA branding (original parody lettering, no real logo artwork) ----
    // overhead sign above the jumbotron
    const signTex = canvasTex(2048, 400, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141b33'); gr.addColorStop(1, '#080b16'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#FFC21A'; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24);
      g.strokeStyle = 'rgba(51,225,255,.8)'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60);
      wordmark(g, 'FTX ARENA', w / 2, h / 2 + 8, 270, '#FFC21A', '#0b0f1c', '#7a1414');
    });
    signTex.anisotropy = 8;
    mesh(new THREE.BoxGeometry(15.4, 3.1, 0.6), vinyl(0x0b0f1c), root, [0, 14.3, BZ]);
    mesh(new THREE.PlaneGeometry(14.9, 2.85), new THREE.MeshBasicMaterial({ map: signTex }), root, [0, 14.3, BZ + 0.34]);
    const signGlow = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 4.6), glow(0xFFC21A, 0.07)); signGlow.position.set(0, 14.3, BZ + 0.2); root.add(signGlow);
    // hanging banners flanking the jumbotron
    const bannerTex = canvasTex(256, 768, (g, w, h) => {
      g.fillStyle = '#b3121f'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFC21A'; g.fillRect(0, 0, w, 18); g.fillRect(0, h - 18, w, 18);
      g.strokeStyle = 'rgba(255,194,26,.9)'; g.lineWidth = 8; g.strokeRect(16, 34, w - 32, h - 68);
      g.save(); g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); wordmark(g, 'FTX ARENA', 0, 0, 104, '#ffffff', '#5a0a10'); g.restore();
    });
    for (const sx of [-1, 1]) {
      mesh(new THREE.PlaneGeometry(1.9, 5.6), new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.8, side: THREE.DoubleSide }), root, [sx * 8.7, 9.5, BZ + 0.6]);
      mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), vinyl(0xd0d4e0), root, [sx * 8.7, 12.4, BZ + 0.6], [0, 0, Math.PI / 2]);
    }
    // courtside ribbon boards: FTX ARENA end panels framing the scrolling parody ticker
    const panelTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#0b2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#33e1ff'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h); wordmark(g, 'FTX ARENA', w / 2, h / 2 + 2, 84, '#FFC21A', '#06101f'); });
    for (const sx of [-1, 1]) mesh(new THREE.PlaneGeometry(3.4, 0.8), new THREE.MeshBasicMaterial({ map: panelTex }), root, [sx * 9.0, -0.72, 3.655]);
    // side ribbon boards along the stands' front wall
    const sideRibbonTex = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#081226'; g.fillRect(0, 0, w, h); wordmark(g, 'FTX ARENA   ·   FTX ARENA', w / 2, h / 2 + 2, 80, '#33e1ff', '#030812'); });
    for (const sx of [-1, 1]) {
      mesh(new THREE.BoxGeometry(12, 1.3, 0.3), vinyl(0x0b0f1c), root, [sx * 18.5, -1.2, -9.6]);
      mesh(new THREE.PlaneGeometry(11.6, 1.05), new THREE.MeshBasicMaterial({ map: sideRibbonTex }), root, [sx * 18.5, -1.2, -9.43]);
    }
    // sweeping spotlight beams
    const beams = [];
    // v3.17: crisper beams = soft outer haze + bright inner core, both fading toward the floor, plus a lamp-head flare
    const beamTex = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,.05)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const beamMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, map: beamTex, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const flareTex = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    for (let i = 0; i < 4; i++) {
      const c = i % 2 ? 0x3be0ff : 0xffc21a, b = new THREE.Mesh(new THREE.ConeGeometry(2.2, 26, 32, 1, true), beamMat(c, 0.075)); b.geometry.translate(0, -13, 0); b.position.set(-15 + i * 10, 25, -6);
      const core = new THREE.Mesh(new THREE.ConeGeometry(0.8, 26, 24, 1, true), beamMat(0xffffff, 0.09)); core.geometry.translate(0, -13, 0); b.add(core);
      const flare = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ color: c, map: flareTex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); flare.position.set(-15 + i * 10, 25, -5.6);
      root.add(b, flare); beams.push(b);
    }
    // candle data (always dumping)
    const candles = []; let p = 100;
    for (let i = 0; i < 400; i++) { const o = p; const c = Math.max(3, p + (rng() - 0.64) * 7); candles.push({ o, c, h: Math.max(o, c) + rng() * 3, l: Math.min(o, c) - rng() * 3 }); p = c < 6 ? 100 : c; }

    // ---- hazard: FTT coin ----
    const R = 2.3;
    const coinTex = canvasTex(512, 512, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffe58a'); gr.addColorStop(1, '#d99a12');
      g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#a86e05'; g.lineWidth = 26; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 40, 0, 6.283); g.stroke();
      g.fillStyle = '#7a4d00'; g.font = '900 170px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FTT', w / 2, h / 2 + 8);
    });
    const coin = new THREE.Group(); root.add(coin);
    const faceMat = new THREE.MeshStandardMaterial({ map: coinTex, metalness: 0.5, roughness: 0.32 });
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.9, 64), [vinyl(0xE0A21E, { metalness: 0.6, roughness: 0.28 }), faceMat, faceMat]);
    cyl.rotation.x = Math.PI / 2; cyl.castShadow = true; coin.add(cyl); coin.visible = false;
    const siren = new THREE.Group(); root.add(siren);
    mesh(new THREE.SphereGeometry(0.6, 20, 12, 0, 6.283, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff2030 }), siren, [0, 0, 0]);
    const sirenGlow = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), glow(0xff2030, 0.3)); siren.add(sirenGlow);
    const sirenLight = new THREE.PointLight(0xff2030, 0, 30, 1.2); sirenLight.position.y = 1.5; siren.add(sirenLight); siren.visible = false;
    const H = { phase: 'idle', t: 0, dir: 1, x: 0, hit: new Set(), next: ctx.autoHazards ? 6 : Infinity, puff: 0 };

    const runtime = {
      trigger() { if (H.phase !== 'idle') return; H.phase = 'warn'; H.t = 0; H.dir = rng() < 0.5 ? 1 : -1; hud.banner('⚠ FTT COIN INCOMING ⚠', '#FFC21A', 2.0); },
      danger() {
        if (H.phase === 'roll') return [{ x1: Math.min(H.x, H.x + H.dir * 9) - R, x2: Math.max(H.x, H.x + H.dir * 9) + R, jump: true }];
        if (H.phase === 'warn' && H.t > 1.3) { const ex = -H.dir * 11; return [{ x1: ex - 5, x2: ex + 5, jump: true }]; }
        return [];
      },
      // v3.17: crowd + screens + beams run every frame (also during finisher cinematics). Fans react to game.crowd:
      // energy (big hits / ultimates / KOs) makes them bounce faster + higher, phones pulse and strobe, and a cheer wave sweeps out from the impact x
      ambient(dt, game) {
        const t = game.t; game.frameCount % 2 === 0 && drawScreens(t);
        const hype = game.hype, C = game.crowd || { energy: 0, waveX: 0, waveT: -9, flash: 0 }, E = C.energy, F = C.flash, wt = t - C.waveT, wOn = wt >= 0 && wt < 2.4, front = wt * 22, wk = 1 - wt / 2.4;
        for (let k = 0; k < n; k++) {
          const s = seats[k]; const wave = Math.sin(t * s.sp * (1 + 1.3 * E) + s.ph);
          let w = 0; if (wOn) { const d = Math.abs(s.x - C.waveX) - front; w = Math.exp(-(d * d) / 10) * wk; }
          const b = (0.05 + 0.16 * hype + 0.3 * E) * Math.max(0, wave) + 0.8 * w;
          dummy.position.set(s.x, s.y + b, s.z); dummy.rotation.set(0, 0, Math.sin(t * (1.3 + 4 * E) + s.phx) * (0.05 + 0.1 * E)); dummy.scale.set(1, 1 + 0.12 * w, 1);
          dummy.updateMatrix(); fans.setMatrixAt(k, dummy.matrix);
          let tw = s.phone ? (0.55 + 0.45 * Math.sin(t * 7 + s.tw) * Math.sin(t * 2.3 + s.tw * 2)) * (1 + 0.8 * F) : 0;
          if (s.phone2 && E > 0.3) tw = Math.max(tw, Math.min(1, (E - 0.3) * 3) * (0.6 + 0.4 * Math.sin(t * 9 + s.tw)));
          if (F > 0.25 && (s.phone || s.phone2) && Math.sin(t * 31 + s.tw * 5) > 0.55) tw = Math.max(tw, 1.2 + 0.8 * F); // camera-flash strobe
          tw += 0.9 * w * (s.phone || s.phone2 ? 1 : 0);
          dummy.position.set(s.x + 0.36, s.y + b + 0.78, s.z + 0.12); dummy.scale.setScalar(Math.max(0.0001, tw)); dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix(); phones.setMatrixAt(k, dummy.matrix);
        }
        fans.instanceMatrix.needsUpdate = true; phones.instanceMatrix.needsUpdate = true;
        beams.forEach((b, i) => { b.rotation.z = Math.sin(t * (0.6 + 0.6 * E) + i * 1.7) * 0.45; b.rotation.x = 0.25 + Math.sin(t * 0.4 + i) * 0.15; });
        signGlow.material.opacity = 0.07 + 0.08 * F;
      },
      update(dt, game) {
        runtime.ambient(dt, game);
        if (game.t >= H.next && H.phase === 'idle') { runtime.trigger(); }
        if (H.phase === 'warn') {
          H.t += dt; siren.visible = true; siren.position.set(-H.dir * 10.5, 0.02, 2.4);
          const on = Math.sin(H.t * 22) > 0; sirenLight.intensity = on ? 60 : 0; sirenGlow.visible = on; game.hype = Math.max(game.hype, 0.6);
          if (H.t >= 2) { H.phase = 'roll'; H.x = -H.dir * 30; H.hit.clear(); siren.visible = false; coin.visible = true; }
        } else if (H.phase === 'roll') {
          H.x += H.dir * 17 * dt; coin.position.set(H.x, R + 0.02, 0.3); coin.rotation.z = -H.x / R;
          if (Math.abs(H.x) < 13) { if (game.rumble) game.rumble(0.42); else game.shake(0.12); if ((H.puff += dt) > 0.07) { H.puff = 0; game.vfx.puff(H.x - H.dir * R * 0.6, 0.3, 0.9); } }
          for (const f of game.fighters) {
            if (!f.hittable() || H.hit.has(f)) continue;
            if (Math.abs(f.x - H.x) < R + 0.55 && f.y < 2 * R - 0.4 && f.y > -1.5) { H.hit.add(f); game.hitFighter(null, f, { damage: 15, angle: 55, base: 16, growth: 0.1 }, H.dir); }
          }
          if (Math.abs(H.x) > 32) { H.phase = 'idle'; coin.visible = false; H.next = ctx.autoHazards ? game.t + 14 : Infinity; }
        }
      },
    };
    function drawScreens(t) {
      const off = t * 3.2;
      screenTex.redraw((g, w, h) => {
        g.fillStyle = '#05070e'; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(80,110,180,.25)'; g.lineWidth = 1; for (let y = 60; y < h; y += 52) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
        const base = Math.floor(off), fr = off - base, N = 34, cw = w / N;
        const win = candles.slice(base % 360, base % 360 + N + 1); let lo = 1e9, hi = -1e9; win.forEach((c) => { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); });
        const Y = (v) => 90 + (h - 120) * (1 - (v - lo) / (hi - lo + 1e-6));
        win.forEach((c, i) => {
          const x = (i - fr) * cw + cw / 2; const red = c.c < c.o; g.strokeStyle = g.fillStyle = red ? '#ff3048' : '#2bff9a';
          g.beginPath(); g.moveTo(x, Y(c.h)); g.lineTo(x, Y(c.l)); g.lineWidth = 3; g.stroke(); const y1 = Y(Math.max(c.o, c.c)), y2 = Y(Math.min(c.o, c.c)); g.fillRect(x - cw * 0.32, y1, cw * 0.64, Math.max(4, y2 - y1));
        });
        g.fillStyle = 'rgba(5,7,14,.85)'; g.fillRect(0, 0, w, 72);
        g.font = '900 46px Arial Black, Arial'; g.fillStyle = '#FFC21A'; g.textAlign = 'left'; g.fillText('FTT / USD', 24, 54);
        g.fillStyle = '#ff3048'; g.textAlign = 'right'; g.fillText('▼ ' + (87 + 6 * Math.abs(Math.sin(t * 0.7))).toFixed(1) + '%', w - 24, 54);
      });
      for (const [i, tex] of sideTex.entries()) tex.redraw((g, w, h) => {
        g.fillStyle = '#05070e'; g.fillRect(0, 0, w, h); g.font = '900 92px Arial Black, Arial'; g.fillStyle = i ? '#ff3048' : '#ff5a6a'; g.textBaseline = 'middle';
        const s = TICKER + TICKER; const tw = g.measureText(TICKER).width; const x = -((t * (220 + i * 60)) % tw); g.fillText(s, x, h / 2 + 4);
      });
      ribbon.redraw((g, w, h) => {
        g.fillStyle = '#0a0e1a'; g.fillRect(0, 0, w, h); g.font = '900 44px Arial Black, Arial'; g.fillStyle = '#ff3048'; g.textBaseline = 'middle';
        const tw = g.measureText(TICKER).width; const x = -((t * 160) % tw); g.fillText(TICKER + TICKER + TICKER, x, h / 2 + 2);
      });
    }
    drawScreens(0);
    return runtime;
  },
};
