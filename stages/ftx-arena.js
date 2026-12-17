// FTX Arena: exchange-floor parody stage. Hazard: giant FTT coin rolls across the main platform.
import * as THREE from 'three';
import { vinyl, glow, canvasTex, slab, mesh, smooth } from './common.js';

const TICKER = 'FTT ▼ 87.3%     SRM ▼ 91.0%     CUSTOMER FUNDS ▼ 100%     WITHDRAWALS: PAUSED     SOL ▼ 12.4%     "ASSETS ARE FINE" ▼ 99.9%     MARGIN CALLS ▲ 4,200%     ';

export default {
  id: 'ftx-arena', name: 'FTX Arena', subtitle: 'Exchange floor · Hazard: FTT coin roll',
  thumbColor: '#1a2550',
  spawns: [[-5, 0], [5, 0]],
  platforms: [
    { id: 'main', x1: -11, x2: 11, y: 0, soft: false },
    { id: 'left', x1: -9, x2: -4, y: 4.4, soft: true },
    { id: 'right', x1: 4, x2: 9, y: 4.4, soft: true },
  ],
  camera: { minX: -12, maxX: 12, minY: 0.5, maxY: 9, minDist: 17, maxDist: 32 },
  blast: { left: -25, right: 25, top: 22, bottom: -12 },
  heroCam: { pos: [0, 6.5, 31], target: [0, 4.0, -3], fov: 40 },
  orbArea: { cx: 0, cy: 3.5, ax: 7, ay: 1.5 },
  build(ctx) {
    const { scene, rng, hud } = ctx;
    const root = new THREE.Group(); scene.add(root);
    scene.background = new THREE.Color(0x121a33); scene.fog = new THREE.Fog(0x121a33, 48, 120);
    ctx.lights.hemi.color.set(0xcfe0ff); ctx.lights.hemi.groundColor.set(0x2a2040);

    // main platform + trading floor decal
    const deck = slab(22, 1.4, 7, 0.5, vinyl(0x27314d)); deck.position.y = -0.7; root.add(deck);
    const floorTex = canvasTex(1024, 320, (g, w, h) => {
      g.fillStyle = '#1c2440'; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) { g.fillStyle = (x / 64 + y / 64) % 2 ? '#222c4c' : '#1a2242'; g.fillRect(x + 2, y + 2, 60, 60); }
      g.font = '900 36px Arial Black, Arial'; g.textAlign = 'center';
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 3 === 1 ? 'rgba(60,255,160,.35)' : 'rgba(255,60,80,.45)'; g.fillText(i % 3 === 1 ? '▲' : '▼', 60 + i * 115, 180 + (i % 2) * 60); }
      g.fillStyle = 'rgba(255,255,255,.08)'; g.font = '900 120px Arial Black, Arial'; g.fillText('FTX ARENA', w / 2, 140);
    });
    mesh(new THREE.PlaneGeometry(21.6, 6.6), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.35 }), root, [0, 0.012, 0], [-Math.PI / 2, 0, 0]);
    mesh(new THREE.BoxGeometry(22.2, 0.12, 0.12), new THREE.MeshBasicMaterial({ color: 0x33e1ff }), root, [0, 0.0, 3.58]);
    mesh(new THREE.BoxGeometry(18, 4, 5), vinyl(0x161c30), root, [0, -3.2, -0.3], [0, 0, 0], [1, 1, 1]);
    // front ticker ribbon on the deck face
    const ribbon = canvasTex(2048, 64, () => {});
    mesh(new THREE.PlaneGeometry(21.4, 0.8), new THREE.MeshBasicMaterial({ map: ribbon }), root, [0, -0.72, 3.59]);
    // floating glass platforms
    for (const p of this.platforms.slice(1)) {
      const s = slab(p.x2 - p.x1, 0.4, 3, 0.18, vinyl(0x6fd8ff, { transparent: true, opacity: 0.8, roughness: 0.1, clearcoat: 1 }));
      s.position.set((p.x1 + p.x2) / 2, p.y - 0.2, 0); root.add(s);
      mesh(new THREE.BoxGeometry(p.x2 - p.x1 + 0.1, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: 0xFFC21A }), root, [(p.x1 + p.x2) / 2, p.y - 0.36, 1.58]);
    }
    // crowd stands + instanced toy crowd
    const tiers = 7, perRow = 50;
    for (let i = 0; i < tiers; i++) mesh(new THREE.BoxGeometry(64, 1.2, 1.7), vinyl(i % 2 ? 0x1d2442 : 0x222a4c), root, [0, -2.6 + i * 1.2, -11 - i * 1.6]);
    const n = tiers * perRow;
    const bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.32, 0.42, 4, 8), new THREE.MeshStandardMaterial({ roughness: 0.5 }), n);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 12, 10), new THREE.MeshStandardMaterial({ roughness: 0.45 }), n);
    const shirts = [0xff4d5e, 0xffc21a, 0x3be0ff, 0xffffff, 0x8a5cff, 0x3bff9a, 0xff7ad9], skins = [0xf1c9a5, 0xd9a273, 0xa86f45, 0x6e4529, 0xffe0c4];
    const seats = []; const col = new THREE.Color();
    for (let i = 0; i < tiers; i++) for (let j = 0; j < perRow; j++) {
      const k = i * perRow + j; seats.push({ x: -29 + j * 1.18 + (i % 2) * 0.5, y: -2.0 + i * 1.2 + 0.55, z: -11 - i * 1.6, ph: rng() * 6.28, sp: 5 + rng() * 4 });
      bodies.setColorAt(k, col.set(shirts[Math.floor(rng() * shirts.length)])); heads.setColorAt(k, col.set(skins[Math.floor(rng() * skins.length)]));
    }
    root.add(bodies, heads); const dummy = new THREE.Object3D();
    // giant screens
    const screenTex = canvasTex(1024, 480, () => {});
    mesh(new THREE.BoxGeometry(16.6, 8.2, 0.6), vinyl(0x0b0f1c), root, [0, 13, -23]);
    mesh(new THREE.PlaneGeometry(16, 7.6), new THREE.MeshBasicMaterial({ map: screenTex }), root, [0, 13, -22.68]);
    const sideTex = [canvasTex(1024, 200, () => {}), canvasTex(1024, 200, () => {})];
    for (const [i, sx] of [[0, -1], [1, 1]]) {
      const g = new THREE.Group(); g.position.set(sx * 17, 8, -17); g.rotation.y = -sx * 0.45; root.add(g);
      mesh(new THREE.BoxGeometry(12.6, 2.9, 0.4), vinyl(0x0b0f1c), g, [0, 0, -0.25]);
      mesh(new THREE.PlaneGeometry(12, 2.4), new THREE.MeshBasicMaterial({ map: sideTex[i] }), g, [0, 0, 0]);
    }
    const signTex = canvasTex(1024, 180, (g, w, h) => {
      g.fillStyle = '#0b0f1c'; g.fillRect(0, 0, w, h); g.font = 'italic 900 128px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#FFC21A'; g.fillText('FTX ARENA', w / 2, h / 2 + 6);
    });
    mesh(new THREE.PlaneGeometry(14, 2.4), new THREE.MeshBasicMaterial({ map: signTex }), root, [0, 18.6, -22.7]);
    // sweeping spotlight beams
    const beams = [];
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(2.2, 26, 24, 1, true), glow(i % 2 ? 0x3be0ff : 0xffc21a, 0.08)); b.geometry.translate(0, -13, 0); b.position.set(-15 + i * 10, 25, -6); root.add(b); beams.push(b); }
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
      update(dt, game) {
        const t = game.t; game.frameCount % 2 === 0 && drawScreens(t);
        const hype = game.hype;
        for (let k = 0; k < n; k++) {
          const s = seats[k]; const b = (0.12 + 0.25 * hype) * Math.max(0, Math.sin(t * s.sp + s.ph));
          dummy.position.set(s.x, s.y + b, s.z); dummy.updateMatrix(); bodies.setMatrixAt(k, dummy.matrix);
          dummy.position.y += 0.62; dummy.updateMatrix(); heads.setMatrixAt(k, dummy.matrix);
        }
        bodies.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
        beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.6 + i * 1.7) * 0.45; b.rotation.x = 0.25 + Math.sin(t * 0.4 + i) * 0.15; });
        if (game.t >= H.next && H.phase === 'idle') { runtime.trigger(); }
        if (H.phase === 'warn') {
          H.t += dt; siren.visible = true; siren.position.set(-H.dir * 10.5, 0.02, 2.4);
          const on = Math.sin(H.t * 22) > 0; sirenLight.intensity = on ? 60 : 0; sirenGlow.visible = on; game.hype = Math.max(game.hype, 0.6);
          if (H.t >= 2) { H.phase = 'roll'; H.x = -H.dir * 30; H.hit.clear(); siren.visible = false; coin.visible = true; }
        } else if (H.phase === 'roll') {
          H.x += H.dir * 17 * dt; coin.position.set(H.x, R + 0.02, 0.3); coin.rotation.z = -H.x / R;
          if (Math.abs(H.x) < 13) { game.shake(0.12); if ((H.puff += dt) > 0.07) { H.puff = 0; game.vfx.puff(H.x - H.dir * R * 0.6, 0.3, 0.9); } }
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
