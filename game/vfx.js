// v3.17.0 combat VFX: tiered directional hit sparks + shockwaves, Smash-style KO starburst with confetti/embers,
// dust puffs, dash / launch / projectile trails and finisher charge motes. Visual only (never touches the sim);
// all randomness comes from a per-match seeded PRNG so deterministic captures stay identical run to run.
import * as THREE from 'three';
const add = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const shared = (g) => { g.userData.shared = true; return g; };
const GEO = {
  plane: shared(new THREE.PlaneGeometry(1, 1)),
  streak: shared(new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)), // unit streak growing along +x from its origin
  ring: shared(new THREE.RingGeometry(0.9, 1, 56)),
  thinRing: shared(new THREE.RingGeometry(0.95, 1, 72)),
  ball: shared(new THREE.SphereGeometry(1, 20, 14)),
  blob: shared(new THREE.SphereGeometry(1, 10, 8)),
  ray: shared(new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)),
  chip: shared(new THREE.PlaneGeometry(0.22, 0.12)),
};
let starTex = null, softTex = null, rayTex = null;
function star() {
  if (starTex) return starTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 40 : 128; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
  g.fill(); starTex = new THREE.CanvasTexture(c); return starTex;
}
function soft() { // round soft glow dot
  if (softTex) return softTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); softTex = new THREE.CanvasTexture(c); return softTex;
}
function rayT() { // streak with a hot head and a fading tail (u: 0 tail -> 1 head)
  if (rayTex) return rayTex;
  const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d');
  const gx = g.createLinearGradient(0, 0, 256, 0); gx.addColorStop(0, 'rgba(255,255,255,0)'); gx.addColorStop(0.7, 'rgba(255,255,255,.85)'); gx.addColorStop(1, 'rgba(255,255,255,1)');
  g.fillStyle = gx; g.fillRect(0, 0, 256, 32);
  g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, 32); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.5, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gy; g.fillRect(0, 0, 256, 32); rayTex = new THREE.CanvasTexture(c); return rayTex;
}
const sprite = (tex, c, o = 1) => new THREE.MeshBasicMaterial({ map: tex, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const easeOut = (u) => 1 - Math.pow(1 - u, 3);
function prng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// tier presets: 0 light (jab) / 1 medium (special) / 2 heavy (smash, hazards) / 3 ultimate
const TIER = [
  { life: 0.26, rings: 1, streaks: 6, sparks: 5, flash: 1.0, spread: 1.7 },
  { life: 0.32, rings: 1, streaks: 9, sparks: 8, flash: 1.15, spread: 1.9 },
  { life: 0.4, rings: 2, streaks: 13, sparks: 12, flash: 1.35, spread: 2.2 },
  { life: 0.55, rings: 3, streaks: 18, sparks: 18, flash: 1.3, spread: 2.6 },
];
export class VFX {
  constructor(scene, seed = 0x5eed) { this.scene = scene; this.items = []; this.rnd = prng(seed); }
  add(obj, life, upd) { this.scene.add(obj); const it = { obj, t: 0, life, upd }; this.items.push(it); upd && upd(0, obj); return it; }
  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]; it.t += dt; const u = Math.min(1, it.t / it.life); it.upd && it.upd(u, it.obj, dt);
      if (it.t >= it.life) {
        this.scene.remove(it.obj);
        it.obj.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material && o.material.dispose) o.material.dispose(); });
        this.items.splice(i, 1);
      }
    }
  }
  // directional, tiered hit spark: hot core flash, colored star, shockwave ring(s), streaks biased along the launch direction, falling sparks
  hitSpark(x, y, color = 0xffffff, size = 1, dir = 0, tier = 1) {
    const T = TIER[Math.max(0, Math.min(3, tier | 0))], R = this.rnd;
    const g = new THREE.Group(); g.position.set(x, y, 1.2);
    const flash = new THREE.Mesh(GEO.plane, sprite(soft(), 0xffffff, 1)); g.add(flash);
    const st = new THREE.Mesh(GEO.plane, sprite(star(), color, 1)); g.add(st);
    const core = new THREE.Mesh(GEO.plane, sprite(star(), tier >= 3 ? color : 0xffffff, tier >= 3 ? 0.7 : 1)); core.rotation.z = 0.4; g.add(core); // ultimate core is tinted so close-up finisher frames don't clip to white
    const rings = []; for (let i = 0; i < T.rings; i++) { const m = new THREE.Mesh(i ? GEO.thinRing : GEO.ring, add(i === 1 ? 0xffffff : color, 0.95)); g.add(m); rings.push(m); }
    const base = dir > 0 ? 0 : dir < 0 ? Math.PI : null;
    const streaks = []; for (let i = 0; i < T.streaks; i++) {
      const a = base == null || i % 3 === 2 ? R() * Math.PI * 2 : base + (R() - 0.5) * T.spread + 0.35;
      const m = new THREE.Mesh(GEO.streak, sprite(rayT(), i % 3 ? 0xffffff : color, 1)); m.rotation.z = a;
      m.userData = { a, sp: 0.7 + R() * 0.9, len: (0.6 + R() * 0.9) * (1 + 0.25 * tier) }; g.add(m); streaks.push(m);
    }
    const sparks = []; for (let i = 0; i < T.sparks; i++) {
      const a = base == null ? R() * Math.PI * 2 : base + (R() - 0.5) * (T.spread + 0.6) + 0.5, sp = (3 + R() * 5) * (1 + 0.2 * tier);
      const m = new THREE.Mesh(GEO.plane, sprite(soft(), i % 2 ? color : 0xfff2c0, 1)); m.userData = { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 0.12 + R() * 0.12 }; g.add(m); sparks.push(m);
    }
    const L = T.life;
    this.add(g, L, (u) => {
      const e = easeOut(u), fade = 1 - u, tt = u * L;
      flash.scale.setScalar(size * T.flash * (1.2 + 0.8 * e) * (u < 0.15 ? 1 : fade)); flash.material.opacity = 0.8 * Math.max(0, 1 - u * 2.4);
      st.scale.setScalar(size * T.flash * (0.7 + 1.3 * e)); st.rotation.z = u * 1.6; st.material.opacity = fade;
      core.scale.setScalar(size * T.flash * 1.1 * Math.max(0, 1 - u * 1.6));
      rings.forEach((m, i) => { const v = Math.max(0, Math.min(1, (u - i * 0.12) / (1 - i * 0.12))); m.scale.setScalar(size * (0.3 + (1.5 + i * 0.75) * easeOut(v)) * (1 + 0.18 * tier)); m.material.opacity = 0.9 * (1 - v) * (1 - v) * (v > 0 ? 1 : 0); });
      streaks.forEach((m) => { const d = m.userData, r = size * (0.25 + 2.6 * e * d.sp); m.position.set(Math.cos(d.a) * r, Math.sin(d.a) * r, 0.02); m.scale.set(size * d.len * (0.4 + 1.2 * (1 - e)) , 0.09 * size * (1 + 0.3 * tier), 1); m.material.opacity = fade; });
      sparks.forEach((m) => { const d = m.userData; m.position.set(d.vx * tt * size * 0.6, (d.vy * tt - 9 * tt * tt) * size * 0.6, 0.03); m.scale.setScalar(d.s * size * (1.2 - u)); m.material.opacity = fade; });
    });
  }
  // landing / jump / run dust: a few soft puffs spreading along the ground
  dust(x, y, size = 1, dir = 0) {
    const R = this.rnd, g = new THREE.Group(); g.position.set(x, y, 0.5); const n = 3 + Math.round(3 * Math.min(1.5, size));
    const parts = []; for (let i = 0; i < n; i++) {
      const side = dir ? -dir : (i % 2 ? 1 : -1), m = new THREE.Mesh(GEO.blob, new THREE.MeshStandardMaterial({ color: 0xe9ecf4, transparent: true, opacity: 0.75, roughness: 1, depthWrite: false }));
      m.userData = { vx: side * (0.8 + R() * 1.8) * size, vy: 0.25 + R() * 0.5, s: (0.16 + R() * 0.14) * size, z: (R() - 0.5) * 0.6 }; g.add(m); parts.push(m);
    }
    this.add(g, 0.5, (u) => { const e = easeOut(u); parts.forEach((m) => { const d = m.userData; m.position.set(d.vx * e, d.vy * e + d.s * 0.5, d.z); m.scale.setScalar(d.s * (0.6 + 1.4 * e)); m.material.opacity = 0.75 * (1 - u) * (1 - u); }); });
  }
  puff(x, y, size = 1) { this.dust(x, y, size * 1.1); }
  jumpRing(x, y) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 36), add(0xffffff, 0.85)); m.position.set(x, y, 0); m.rotation.x = Math.PI / 2;
    const m2 = new THREE.Mesh(GEO.plane, sprite(soft(), 0xbfe8ff, 0.6)); m2.rotation.x = -Math.PI / 2; m2.position.set(x, y + 0.02, 0);
    const g = new THREE.Group(); g.add(m, m2);
    this.add(g, 0.32, (u) => { m.scale.setScalar(1 + u * 1.7); m.material.opacity = 0.85 * (1 - u); m2.scale.setScalar(1.2 + 2 * u); m2.material.opacity = 0.6 * (1 - u); });
  }
  // launch trail behind a fighter flying after a strong hit
  trail(x, y, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0.2);
    const m = new THREE.Mesh(GEO.blob, add(color, 0.55)), c = new THREE.Mesh(GEO.plane, sprite(soft(), 0xffffff, 0.8)); c.position.z = 0.4; g.add(m, c);
    this.add(g, 0.42, (u) => { m.scale.setScalar(0.36 * (1 - u * 0.7)); m.material.opacity = 0.55 * (1 - u); c.scale.setScalar(0.7 * (1 - u)); c.material.opacity = 0.8 * (1 - u); });
  }
  // dash afterimage streak
  dashTrail(x, y, color, facing = 1) {
    const g = new THREE.Group(); g.position.set(x, y, 0.3);
    const s = new THREE.Mesh(GEO.streak, sprite(rayT(), color, 0.85)); s.rotation.z = facing > 0 ? Math.PI : 0; g.add(s);
    const s2 = new THREE.Mesh(GEO.streak, sprite(rayT(), 0xffffff, 0.7)); s2.rotation.z = s.rotation.z; s2.position.y = 0.35; g.add(s2);
    this.add(g, 0.3, (u) => { s.scale.set(1.6 * (1 - u * 0.5), 0.5 * (1 - u), 1); s.material.opacity = 0.85 * (1 - u); s2.scale.set(1.2 * (1 - u * 0.5), 0.14 * (1 - u), 1); s2.material.opacity = 0.7 * (1 - u); });
  }
  projTrail(x, y, color) {
    const m = new THREE.Mesh(GEO.plane, sprite(soft(), color, 0.85)); m.position.set(x, y, 0.1);
    this.add(m, 0.3, (u) => { m.scale.setScalar(0.55 * (1 - u)); m.material.opacity = 0.85 * (1 - u); });
  }
  // finisher-ready charge motes rising around a fighter
  aura(x, y, h, color) {
    const R = this.rnd, a = R() * Math.PI * 2, r = 0.55 + R() * 0.35;
    const m = new THREE.Mesh(GEO.plane, sprite(star(), R() < 0.5 ? color : 0xffffff, 1)); const x0 = x + Math.cos(a) * r, z0 = Math.sin(a) * r * 0.6 + 0.3, y0 = y + R() * h * 0.6;
    this.add(m, 0.7, (u) => { m.position.set(x0 + Math.sin(u * 6 + a) * 0.08, y0 + u * 1.6, z0); m.scale.setScalar(0.26 * Math.sin(Math.PI * u)); m.rotation.z = u * 3; m.material.opacity = 1 - u * u; });
  }
  // Smash-style KO: blast-zone beam + starburst rays + flash + rings, confetti and embers thrown back toward the arena
  explosion(x, y, dx, dy, color, toward = null) {
    const R = this.rnd, g = new THREE.Group(); g.position.set(x, y, 1);
    const ang = Math.atan2(dy, dx);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 14, 32, 1, true), add(color, 0.7)); beam.geometry.translate(0, 7, 0); beam.rotation.z = ang - Math.PI / 2; g.add(beam);
    const beam2 = new THREE.Mesh(new THREE.ConeGeometry(1.0, 12, 24, 1, true), add(0xffffff, 0.75)); beam2.geometry.translate(0, 6, 0); beam2.rotation.z = ang - Math.PI / 2; g.add(beam2);
    const ball = new THREE.Mesh(GEO.plane, sprite(soft(), 0xffffff, 1)); g.add(ball);
    const starM = new THREE.Mesh(GEO.plane, sprite(star(), color, 1)); g.add(starM);
    const rays = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(GEO.ray, sprite(rayT(), i % 2 ? 0xffffff : color, 1)); const a = (i / 14) * Math.PI * 2 + R() * 0.2; m.rotation.z = a; m.userData = { a, len: 5 + R() * 6 }; g.add(m); rays.push(m); }
    const rings = [0, 1].map((i) => { const m = new THREE.Mesh(i ? GEO.thinRing : GEO.ring, add(i ? 0xffffff : color, 1)); g.add(m); return m; });
    const light = new THREE.PointLight(color, 110, 40, 1.2); g.add(light);
    // throw debris back toward the arena (toward = world point, e.g. the stage centre)
    const tx = toward ? toward.x - x : -dx, ty = toward ? toward.y - y : -dy, ta = Math.atan2(ty, tx);
    const CONF = [0xff3b4a, 0x3b8bff, 0x3bff9a, 0xffc21a, 0xffffff, 0xff66dd];
    const conf = []; for (let i = 0; i < 46; i++) {
      const a = ta + (R() - 0.5) * 1.9, sp = 7 + R() * 11;
      const m = new THREE.Mesh(GEO.chip, new THREE.MeshBasicMaterial({ color: CONF[i % CONF.length], transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      m.userData = { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 3, sx: (R() - 0.5) * 18, sy: (R() - 0.5) * 14, ph: R() * 6 }; g.add(m); conf.push(m);
    }
    const emb = []; for (let i = 0; i < 26; i++) {
      const a = ta + (R() - 0.5) * 2.4, sp = 5 + R() * 9;
      const m = new THREE.Mesh(GEO.plane, sprite(soft(), i % 3 ? 0xffb347 : color, 1)); m.userData = { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, s: 0.18 + R() * 0.22 }; g.add(m); emb.push(m);
    }
    const L = 1.5;
    this.add(g, L, (u) => {
      const e = easeOut(Math.min(1, u * 1.35)), fade = Math.max(0, 1 - u * 1.3), tt = u * L;
      beam.scale.set(1 + e, 0.3 + e * 1.1, 1 + e); beam.material.opacity = 0.7 * fade; beam2.scale.set(1, 0.3 + e, 1); beam2.material.opacity = 0.75 * fade;
      ball.scale.setScalar(3 + 9 * e); ball.material.opacity = Math.max(0, 1 - u * 2.2);
      starM.scale.setScalar(4 + 10 * e); starM.rotation.z = u * 2; starM.material.opacity = fade;
      rays.forEach((m) => { const d = m.userData; m.scale.set(d.len * (0.2 + e), 0.35 * (1 - u), 1); m.rotation.z = d.a + u * 0.6; m.material.opacity = fade; });
      rings.forEach((m, i) => { m.scale.setScalar(1 + (7 + 4 * i) * easeOut(Math.min(1, u * (1.6 - i * 0.3)))); m.material.opacity = fade; });
      light.intensity = 110 * fade;
      const drag = (1 - Math.exp(-tt * 1.8)) / 1.8;
      conf.forEach((m) => { const d = m.userData; m.position.set(d.vx * drag, d.vy * drag - 3.2 * tt * tt, 0.4 + Math.sin(d.ph + tt * 6) * 0.3); m.rotation.set(d.sx * tt, d.sy * tt, d.ph + tt * 4); m.material.opacity = Math.min(1, (1 - u) * 2.5); });
      emb.forEach((m) => { const d = m.userData; m.position.set(d.vx * drag, d.vy * drag + 0.8 * tt, 0.5); m.scale.setScalar(d.s * (1 - u)); m.material.opacity = 1 - u; });
    });
  }
  burst(x, y, color) {
    const g = new THREE.Group(); g.position.set(x, y, 0.5);
    const ball = new THREE.Mesh(GEO.plane, sprite(soft(), color, 1)); g.add(ball);
    const ring = new THREE.Mesh(GEO.thinRing, add(0xffffff, 1)); g.add(ring);
    const parts = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(GEO.plane, sprite(star(), i % 2 ? color : 0xffffff, 1)); const a = (i / 18) * Math.PI * 2; m.userData.v = [Math.cos(a), Math.sin(a)]; g.add(m); parts.push(m); }
    this.add(g, 0.8, (u) => { const e = easeOut(u); ball.scale.setScalar(1.5 + 5 * e); ball.material.opacity = 1 - u; ring.scale.setScalar(0.5 + 4 * e); ring.material.opacity = 1 - u; parts.forEach((m) => { m.position.set(m.userData.v[0] * 5 * e, m.userData.v[1] * 5 * e, 0); m.scale.setScalar(0.5 * (1 - u)); m.material.opacity = 1 - u; }); });
  }
}
