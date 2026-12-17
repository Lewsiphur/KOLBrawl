// FTX HQ Bahamas: tropical island office parody. Hazard: BANKRUPTCY STORM (darkness, rain, wind push, telegraphed lightning).
import * as THREE from 'three';
import { vinyl, glow, canvasTex, slab, mesh, smooth } from './common.js';

const SKY = new THREE.Color(0x86d4ff), STORM = new THREE.Color(0x1a2130);
const SEA = new THREE.Color(0x1aa6cf), SEA_STORM = new THREE.Color(0x163447);

export default {
  id: 'ftx-hq-bahamas', name: 'FTX HQ Bahamas', subtitle: 'Island office · Hazard: Bankruptcy Storm',
  thumbColor: '#1aa6cf',
  spawns: [[-4, 0], [4, 0]],
  spawns4: [[-6.5, 0], [5, 0], [-4.4, 4.4], [4.8, 4.8]], // v3.18: terrace x2, awning, cabana
  platforms: [
    { id: 'terrace', x1: -9, x2: 7, y: 0, soft: false },
    { id: 'dock', x1: 7, x2: 14, y: 0, soft: false },
    { id: 'awning', x1: -6.8, x2: -2, y: 4.4, soft: true },
    { id: 'cabana', x1: 2.5, x2: 7, y: 4.8, soft: true },
  ],
  camera: { minX: -11, maxX: 13, minY: 0.5, maxY: 9, minDist: 17, maxDist: 32 },
  blast: { left: -26, right: 28, top: 22, bottom: -12 },
  heroCam: { pos: [2, 6.5, 31], target: [2, 3.6, -3], fov: 40 },
  orbArea: { cx: 1, cy: 3.6, ax: 7, ay: 1.5 },
  build(ctx) {
    const { scene, rng, hud, lights } = ctx;
    const root = new THREE.Group(); scene.add(root);
    scene.background = SKY.clone(); scene.fog = new THREE.Fog(SKY.clone(), 55, 170);
    lights.hemi.intensity = 0.92; lights.key.intensity = 2.6; lights.fill.intensity = 0.65; lights.rim.intensity = 1.55; // v3.20: crisper tropical daylight contrast
    const base = { hemi: lights.hemi.intensity, key: lights.key.intensity, fill: lights.fill.intensity, rim: lights.rim.intensity };
    // sea + sun
    const seaMat = new THREE.MeshPhysicalMaterial({ color: SEA.clone(), roughness: 0.12, clearcoat: 1, metalness: 0.05 });
    const sea = mesh(new THREE.PlaneGeometry(400, 400), seaMat, root, [0, -2.6, 0], [-Math.PI / 2, 0, 0]); sea.castShadow = false;
    const sun = mesh(new THREE.SphereGeometry(7, 24, 16), glow(0xfff2b0, 0.9), root, [40, 34, -110]);
    // island + terrace
    mesh(new THREE.SphereGeometry(1, 40, 20), vinyl(0xF2D7A0, { roughness: 0.8, clearcoat: 0.1 }), root, [-1, -3.0, -6], [0, 0, 0], [19, 3.6, 8.5]);
    mesh(new THREE.SphereGeometry(1, 30, 16), vinyl(0x5fbf63, { roughness: 0.7 }), root, [-3, -1.6, -9], [0, 0, 0], [14, 2.2, 4]);
    const terrace = slab(16, 1.4, 8, 0.45, vinyl(0xB9814E, { roughness: 0.55, clearcoat: 0.35 })); terrace.position.set(-1, -0.7, 0); root.add(terrace);
    mesh(new THREE.BoxGeometry(16.3, 0.18, 0.2), vinyl(0xffffff), root, [-1, -0.02, 4.12]);
    // pool
    mesh(new THREE.BoxGeometry(5, 0.05, 2.4), vinyl(0x34c8ff, { roughness: 0.05, clearcoat: 1, emissive: 0x0a4a66 }), root, [-5, 0.035, 2.4]);
    for (const [x, z, w, d] of [[-5, 1.15, 5.3, 0.15], [-5, 3.65, 5.3, 0.15], [-7.6, 2.4, 0.15, 2.6], [-2.4, 2.4, 0.15, 2.6]]) mesh(new THREE.BoxGeometry(w, 0.12, d), vinyl(0xffffff), root, [x, 0.06, z]);
    // dock
    for (let i = 0; i < 14; i++) mesh(new THREE.BoxGeometry(0.44, 0.2, 3.4), vinyl(i % 2 ? 0xA8743F : 0x9c6a38, { roughness: 0.7, clearcoat: 0.2 }), root, [7.25 + i * 0.5, -0.1, 0]);
    for (const x of [7.6, 10.6, 13.6]) for (const z of [-1.5, 1.5]) mesh(new THREE.CylinderGeometry(0.16, 0.16, 3, 10), vinyl(0x7a4e28), root, [x, -1.6, z]);
    // yacht
    const yacht = new THREE.Group(); yacht.position.set(19.5, -2.2, -4); root.add(yacht);
    const hs = new THREE.Shape(); hs.moveTo(-5, 1.6); hs.lineTo(5.5, 1.6); hs.quadraticCurveTo(4.4, 0.2, 3, 0); hs.lineTo(-4.6, 0); hs.lineTo(-5, 1.6);
    const hull = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 3, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 3 }), vinyl(0xffffff)); hull.position.z = -1.5; hull.castShadow = true; yacht.add(hull);
    mesh(new THREE.BoxGeometry(10, 0.22, 3.2), vinyl(0x1d2a55), yacht, [0.2, 1.1, 0]);
    mesh(new THREE.BoxGeometry(5.5, 1.3, 2.4), vinyl(0xffffff), yacht, [-0.5, 2.3, 0]); mesh(new THREE.BoxGeometry(5.3, 0.5, 2.45), vinyl(0x172033, { roughness: 0.05 }), yacht, [-0.5, 2.4, 0]);
    mesh(new THREE.BoxGeometry(3, 1, 2), vinyl(0xffffff), yacht, [-1, 3.4, 0]); mesh(new THREE.CylinderGeometry(0.07, 0.07, 3, 8), vinyl(0xdddddd), yacht, [-1, 5, 0]);
    const nameTex = canvasTex(512, 96, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'italic 900 64px Arial Black, Arial'; g.fillStyle = '#1d2a55'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MARGIN CALL', w / 2, h / 2); });
    mesh(new THREE.PlaneGeometry(4.2, 0.8), new THREE.MeshBasicMaterial({ map: nameTex, transparent: true }), yacht, [1, 0.6, 1.72]);
    // glassy office towers
    const winTex = canvasTex(256, 512, (g, w, h) => { // v3.6: softer, lower-contrast windows + vertical glass gradient to reduce moire/aliasing
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#a9dcf2'); gr.addColorStop(0.5, '#8fcbe8'); gr.addColorStop(1, '#6fb4da'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let y = 8; y < h; y += 32) for (let x = 8; x < w; x += 32) { g.fillStyle = (x * 7 + y * 3) % 5 ? 'rgba(90,160,205,.55)' : 'rgba(225,245,255,.6)'; g.beginPath(); g.roundRect(x, y, 24, 24, 3); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.8, 0); g.lineTo(w * 0.25, h); g.fill(); });
    winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
    for (const [x, h, w] of [[-13, 15, 9], [-2, 21, 8], [9, 13, 9], [18, 17, 7]]) {
      const tm = winTex.clone(); tm.needsUpdate = true; tm.repeat.set(w / 4, h / 4);
      mesh(new THREE.BoxGeometry(w, h, 6), new THREE.MeshPhysicalMaterial({ map: tm, metalness: 0.35, roughness: 0.1, clearcoat: 1, emissive: 0x0a2233 }), root, [x, h / 2 - 2.5, -30]);
    }
    const signTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.font = '900 92px Arial Black, Arial'; g.fillStyle = '#1d2a55'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FTX HQ', w / 2, h / 2 + 4); });
    mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshBasicMaterial({ map: signTex }), root, [-2, 19.6, -26.9]);
    // floating cabana platforms
    for (const p of this.platforms.slice(2)) {
      const w = p.x2 - p.x1, cx = (p.x1 + p.x2) / 2;
      const s = slab(w, 0.35, 3, 0.15, vinyl(p.id === 'awning' ? 0xffffff : 0xE9C77B)); s.position.set(cx, p.y - 0.18, 0); root.add(s);
      for (let i = 0; i <= w * 2; i++) mesh(new THREE.ConeGeometry(0.22, 0.6, 6), vinyl(p.id === 'awning' ? 0xff5a6a : 0xC9A055, { roughness: 0.7 }), root, [p.x1 + i * 0.5, p.y - 0.62, 1.45], [Math.PI, 0, 0]);
    }
    // palms
    const palms = [];
    const palm = (x, z, h, lean) => {
      const g = new THREE.Group(); g.position.set(x, -0.2, z); g.rotation.z = lean; root.add(g);
      for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.26 - i * 0.02, 0.3 - i * 0.02, h / 7 + 0.05, 10), vinyl(i % 2 ? 0x9b6b3e : 0x87592f, { roughness: 0.7 }), g, [Math.sin(i * 0.3) * 0.15 * i, (i + 0.5) * h / 7, 0]);
      const top = new THREE.Group(); top.position.set(Math.sin(2) * 1.0, h, 0); g.add(top);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; const f = mesh(new THREE.SphereGeometry(1, 16, 8), vinyl(i % 2 ? 0x2f9e4a : 0x3bb85a), top, [Math.cos(a) * 1.3, -0.25, Math.sin(a) * 1.3], [0, -a, -0.45], [1.6, 0.12, 0.42]); }
      for (let i = 0; i < 3; i++) mesh(new THREE.SphereGeometry(0.22, 12, 10), vinyl(0x6b4423), top, [Math.cos(i * 2) * 0.3, -0.35, Math.sin(i * 2) * 0.3]);
      palms.push({ g, lean, ph: rng() * 6 });
    };
    palm(-12.5, -2.5, 8, 0.12); palm(-9, -5, 9.5, -0.05); palm(-4, -7, 8.5, 0.08); palm(4.5, -6.5, 9, -0.1); palm(9.5, -3.8, 7.5, -0.18); palm(14.5, -6, 8.5, 0.05);

    // ---- hazard: BANKRUPTCY STORM ----
    const N = 1400; const rainPos = new Float32Array(N * 6); const rainSeed = [];
    for (let i = 0; i < N; i++) rainSeed.push({ x: -32 + rng() * 66, z: -9 + rng() * 15, o: rng() * 26, s: 26 + rng() * 10 });
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xbfd4ff, transparent: true, opacity: 0 })); rain.frustumCulled = false; root.add(rain);
    const S = { active: false, t: 0, dur: 7.5, wind: 1, next: ctx.autoHazards ? 8 : Infinity, strikeT: 0, n: 0 };
    const markers = [];
    const groundY = (x) => { let y = null; for (const p of ctx.platforms) if (!p.soft && x >= p.x1 && x <= p.x2) y = p.y; return y ?? -2.6; };
    function spawnMarker(game) {
      const alive = game.fighters.filter((f) => f.state !== 'dead');
      const tgt = alive.length ? alive[S.n % alive.length] : null; S.n++;
      const x = THREE.MathUtils.clamp((tgt ? tgt.x : 0) + (rng() - 0.5) * 2, -10, 13.5), y = groundY(x);
      const g = new THREE.Group(); g.position.set(x, y + 0.05, 0.2); root.add(g);
      const ring = mesh(new THREE.RingGeometry(1.5, 1.8, 40), glow(0xffe14a, 0.9), g, [0, 0, 0], [-Math.PI / 2, 0, 0]);
      const disc = mesh(new THREE.CircleGeometry(1.5, 40), glow(0xffe14a, 0.25), g, [0, 0.01, 0], [-Math.PI / 2, 0, 0]);
      const col = mesh(new THREE.CylinderGeometry(1.5, 1.5, 18, 24, 1, true), glow(0xfff3a0, 0.07), g, [0, 9, 0]);
      markers.push({ g, ring, disc, col, x, y, t: 0 });
    }
    function strike(game, m) {
      const pts = []; let px = m.x + (rng() - 0.5) * 3;
      for (let i = 0; i <= 12; i++) { const y = 26 - (i / 12) * (26 - m.y); pts.push(new THREE.Vector3(i === 12 ? m.x : px + (rng() - 0.5) * 1.6, y, 0.2)); px += (m.x - px) * 0.25; }
      const bolt = new THREE.Group();
      for (let i = 0; i < 12; i++) {
        const a = pts[i], b = pts[i + 1], len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
        for (const [r, c, o] of [[0.09, 0xffffff, 1], [0.35, 0x9fd0ff, 0.35]]) {
          const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), glow(c, o)); s.position.copy(mid);
          s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); bolt.add(s);
        }
      }
      const light = new THREE.PointLight(0xcfe6ff, 120, 40, 1.2); light.position.set(m.x, m.y + 3, 2); bolt.add(light);
      game.vfx.add(bolt, 0.32, (u, o) => { o.visible = (Math.floor(u * 9) % 3) !== 2; light.intensity = 120 * (1 - u); });
      game.vfx.hitSpark(m.x, m.y + 0.5, 0xbfe4ff, 2.2); game.vfx.puff(m.x, m.y + 0.3, 2.0);
      hud.flash(0.55); game.shake(0.7); S.flash = 1;
      for (const f of game.fighters) if (f.hittable() && Math.abs(f.x - m.x) < 1.9 && f.y - m.y < 4.5 && f.y > m.y - 1.5) game.hitFighter(null, f, { damage: 12, angle: 80, base: 13, growth: 0.08 }, Math.sign(f.x - m.x) || 1);
    }
    let k = 0;
    const runtime = {
      trigger() { if (S.active) return; S.active = true; S.t = 0; S.wind = rng() < 0.5 ? 1 : -1; S.strikeT = 1.0; hud.banner('⚡ BANKRUPTCY STORM ⚡', '#9fd0ff', 2.4); },
      danger() { return markers.map((m) => ({ x1: m.x - 2.4, x2: m.x + 2.4, jump: false })); },
      update(dt, game) {
        const t = game.t;
        if (!S.active && t >= S.next) runtime.trigger();
        if (S.active) {
          S.t += dt; k = smooth(0, 0.9, S.t) * (1 - smooth(S.dur - 1.0, S.dur, S.t));
          if (S.t > 1.0 && S.t < S.dur - 1.3 && (S.strikeT -= dt) <= 0) { S.strikeT = 1.35; spawnMarker(game); }
          if (S.t >= S.dur) { S.active = false; k = 0; S.next = ctx.autoHazards ? t + 18 : Infinity; }
          game.hype = Math.max(game.hype, 0.5 * k);
        }
        for (let i = markers.length - 1; i >= 0; i--) {
          const m = markers[i]; m.t += dt; const pulse = 0.5 + 0.5 * Math.sin(m.t * 18);
          m.ring.material.opacity = 0.5 + 0.5 * pulse; m.disc.material.opacity = 0.12 + 0.25 * (m.t / 1.1); m.ring.scale.setScalar(1.25 - 0.25 * (m.t / 1.1));
          if (m.t >= 1.1) { strike(game, m); root.remove(m.g); markers.splice(i, 1); }
        }
        S.flash = Math.max(0, (S.flash || 0) - dt * 4);
        // atmosphere
        scene.background.copy(SKY).lerp(STORM, k); scene.fog.color.copy(scene.background); seaMat.color.copy(SEA).lerp(SEA_STORM, k);
        const L = 1 - 0.62 * k + 0.9 * S.flash;
        lights.hemi.intensity = base.hemi * L; lights.key.intensity = base.key * (1 - 0.7 * k) + 2 * S.flash; lights.fill.intensity = base.fill * L; lights.rim.intensity = base.rim * L;
        sun.material.opacity = 0.9 * (1 - k);
        // wind
        for (const f of game.fighters) f.extVx = S.active ? S.wind * 3.4 * k : 0;
        palms.forEach((p) => { p.g.rotation.z = p.lean + Math.sin(t * (1.2 + 2 * k) + p.ph) * (0.02 + 0.05 * k) - S.wind * 0.12 * k; });
        // rain
        rain.visible = k > 0.01; rain.material.opacity = 0.55 * k;
        if (rain.visible) {
          const slant = S.wind * 0.35;
          for (let i = 0; i < N; i++) { const s = rainSeed[i]; const y = 22 - ((t * s.s + s.o * 10) % 26); const x = s.x + (22 - y) * slant * 0.3; const j = i * 6;
            rainPos[j] = x; rainPos[j + 1] = y; rainPos[j + 2] = s.z; rainPos[j + 3] = x - slant; rainPos[j + 4] = y + 0.9; rainPos[j + 5] = s.z; }
          rg.attributes.position.needsUpdate = true;
        }
        yacht.position.y = -2.2 + Math.sin(t * 1.1) * (0.08 + 0.2 * k); yacht.rotation.z = Math.sin(t * 0.9) * (0.01 + 0.05 * k);
      },
    };
    return runtime;
  },
};
