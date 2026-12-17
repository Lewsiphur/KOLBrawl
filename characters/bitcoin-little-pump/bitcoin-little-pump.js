// Bitcoin Little Pump: 100% original parody persona (no X handle, no real likeness, no logos): an ironic "dump instead of
// pump" hype character in a bright crimson candlestick-inspired puffer jacket with a dark wick stripe and a glowing red
// downward arrow on the chest, a red candle-shaped cap with a wick on top, orange-gold chain with a plain coin medallion,
// and chunky white-and-red sneakers. Hyped-up open-mouth grin, spiky dark hair.
// Special: Dump Candle (drops a falling red candle). Ultimate: Red Candle Dump -> "DUMPED!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function blpExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, hn = nodes.hair, sp = nodes.spine;
  const red = mat(0xE0263A, { roughness: 0.45, clearcoat: 0.5 }), redDk = mat(0xA8142A, { roughness: 0.5 });
  const wick = mat(0x2A1A1E, { roughness: 0.6 });
  // spiky dark hair tufts peeking out under the candle cap
  const hair = mat(0x241a18, { roughness: 0.6 });
  for (const sx of [1, -1]) { mesh(sph(0.12, 14, 10), hair, hn, [sx * 0.47, -0.02, 0.08], [0, 0, 0], [0.6, 1.0, 0.9]); mesh(new THREE.ConeGeometry(0.06, 0.2, 6), hair, hn, [sx * 0.4, 0.02, 0.3], [1.3, 0, -sx * 0.6]); }
  // red candle cap: a rounded candle body sitting on the head with a dark wick on top and a thin wick stripe
  const cap = new THREE.Group(); cap.position.set(0, 0.76, -0.02); cap.rotation.set(-0.08, 0, 0.05); h.add(cap);
  mesh(new THREE.CylinderGeometry(0.47, 0.5, 0.42, 32), red, cap, [0, 0.2, 0], [0, 0, 0], [1.02, 1, 1.0], 0.025);
  mesh(sph(0.47, 32, 16), red, cap, [0, 0.41, 0], [0, 0, 0], [1.02, 0.45, 1.0]);
  mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 36), redDk, cap, [0, 0.0, 0], [Math.PI / 2, 0, 0], [1.02, 1.0, 1]);
  mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.26, 8), wick, cap, [0, 0.68, 0], [0, 0, 0.1]);
  mesh(new THREE.BoxGeometry(0.05, 0.36, 0.02), wick, cap, [0.0, 0.2, 0.5]);
  // puffer jacket: horizontal quilted bands + dark wick stripe down the side
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.335 - i * 0.004, 0.018, 8, 32), redDk, sp, [0, 0.24 + i * 0.15, 0], [Math.PI / 2, 0, 0], [1.1, 0.86, 1]);
  mesh(new THREE.BoxGeometry(0.04, 0.6, 0.02), wick, sp, [0.3, 0.36, 0.12], [0, 0.8, 0]);
  // glowing red downward arrow on the chest
  const glow = new THREE.MeshStandardMaterial({ color: 0xFF3B4E, emissive: 0xFF1E38, emissiveIntensity: 1.3, roughness: 0.3 });
  mesh(new THREE.BoxGeometry(0.06, 0.2, 0.02), glow, sp, [0, 0.46, 0.275]);
  mesh(new THREE.ConeGeometry(0.09, 0.13, 4), glow, sp, [0, 0.31, 0.275], [Math.PI, 0, Math.PI / 4]);
  // orange-gold chain with a plain round coin medallion (no symbol)
  const gold = mat(0xF2A93B, { roughness: 0.25, metalness: 0.6, clearcoat: 0.8 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, fr = Math.max(0, Math.cos(a)); mesh(sph(0.03, 10, 8), gold, sp, [Math.sin(a) * 0.22, 0.66 - fr * fr * 0.12, Math.cos(a) * 0.2 + 0.03]); }
  mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 24), gold, sp, [0, 0.2, 0.285], [Math.PI / 2, 0, 0]);
  mesh(new THREE.TorusGeometry(0.06, 0.01, 6, 24), mat(0xC97F1E, { roughness: 0.3, metalness: 0.5 }), sp, [0, 0.2, 0.298]);
  // chunky sneaker soles accents
  for (const n of ['legL', 'legR']) mesh(new THREE.BoxGeometry(0.2, 0.05, 0.1), red, nodes[n], [0, -0.5, 0.2]);
}
const IMP = 1.8, DUR = 3.2;
// Red Candle Dump: hypes up with arms pumping -> leaps as giant red candles rain down -> slams down; a huge red candle crashes onto the target with a downward-arrow burst at IMP
function finisherPose(t, L, { S }) {
  const hype = L([[0, 0], [0.25, 1], [0.75, 1], [0.88, 0]]);
  const leap = L([[0.85, 0], [1.1, 1], [1.38, 1], [1.52, 0]]);
  const slam = L([[1.46, 0], [1.62, -0.2], [IMP, 1], [IMP + 0.35, 1], [IMP + 0.8, 0]]);
  const hp = hype * S(t * 16), hop = Math.max(0, Math.min(1, (t - 0.9) / 0.55)), air = Math.sin(Math.PI * hop) * leap;
  return {
    root: { p: [0, 0.14 + 0.05 * Math.abs(hp) + 1.1 * air, 0], r: [0, 0.1 * hype, 0], s: [1 + 0.06 * slam, 1 - 0.08 * slam, 1 + 0.06 * slam] },
    spine: { r: [-0.1 * hype - 0.15 * leap + 0.4 * slam, 0, 0] },
    head: { r: [-0.15 * hype - 0.2 * leap + 0.15 * slam, 0, 0.05 * hp] },
    jaw: { r: [0.35 * hype + 0.2 * leap + 0.3 * slam, 0, 0] },
    armL: { r: [-2.6 * hype * (0.7 + 0.3 * hp) - 2.8 * leap - 0.8 * slam, 0, 0.5 + 0.3 * hype] },
    armR: { r: [-2.6 * hype * (0.7 - 0.3 * hp) - 2.8 * leap - 1.4 * slam, 0, -0.5 - 0.3 * hype] },
    legL: { r: [-0.5 * air - 0.2 * slam, 0, 0.1] }, legR: { r: [0.3 * air + 0.15 * slam, 0, -0.1] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const redM = new THREE.MeshStandardMaterial({ color: 0xE0263A, emissive: 0x8A0E20, emissiveIntensity: 0.5, roughness: 0.4 });
  const wickM = new THREE.MeshStandardMaterial({ color: 0x2A1A1E, roughness: 0.6 });
  const candle = (w, hgt) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, w), redM); g.add(b); const k = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, hgt * 0.5, 6), wickM); k.position.y = hgt * 0.72; g.add(k); const k2 = k.clone(); k2.position.y = -hgt * 0.72; g.add(k2); return g; };
  const rain = []; for (let i = 0; i < 6; i++) { const c = candle(0.28, 0.7); c.userData = { dx: ((i * 37) % 10) / 10 - 0.5, dz: ((i * 53) % 10) / 10 - 0.5, d: i * 0.07 }; group.add(c); rain.push(c); }
  const big = candle(1.1, 2.4); group.add(big);
  // downward arrows bursting
  const arrows = []; for (let i = 0; i < 10; i++) { const g = new THREE.Group(); const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.05), add(0xFF3B4E, 1)); g.add(m1); const m2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 4), add(0xFF3B4E, 1)); m2.rotation.x = Math.PI; m2.rotation.y = Math.PI / 4; m2.position.y = -0.22; g.add(m2); g.userData = { a: (i / 10) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(g); arrows.push(g); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xFFB347 : 0xFF3B4E, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0xFF3B4E, 0, 18, 1.4); group.add(light);
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    const after = ft - IMP;
    rain.forEach((c) => { const u = win(ft, 0.9 + c.userData.d, 1.6 + c.userData.d); c.visible = u > 0 && u < 1; if (c.visible) { c.position.set(tg.x + c.userData.dx * 3 * sc, tg.y + (7 - 7 * u) * sc, tg.z + c.userData.dz * 1.5 * sc); c.scale.setScalar(sc); } });
    const fall = win(ft, 1.35, IMP), stay = win(ft, IMP + 0.3, IMP + 0.8);
    big.visible = fall > 0 && stay < 1;
    if (big.visible) { big.position.set(tg.x, tg.y + (1.2 + 6 * (1 - ease(Math.min(1, fall)))) * sc - 1.6 * sc * stay, tg.z); big.scale.setScalar(sc * (1 - 0.3 * stay)); }
    arrows.forEach((g) => { const u = after / 0.75; g.visible = u > 0 && u < 1; if (g.visible) { const d = (0.5 + 2.6 * u) * g.userData.s * sc; g.position.set(tg.x + Math.cos(g.userData.a) * d, tg.y + (2.6 - 2.2 * u) * sc, tg.z + Math.sin(g.userData.a) * d * 0.5); g.scale.setScalar(sc); } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.8, 1.5) : 100 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.38 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'bitcoin-little-pump', name: 'Bitcoin Little Pump', handle: '', seed: 23, finisherName: 'Red Candle Dump', impact: IMP, duration: DUR, swagger: 1.3, bulk: 1.08,
  colors: { skin: 0xC68A5E, hair: 0x241a18, brow: 0x241a18, top: 0xE0263A, pants: 0xB81E30, shoe: 0xF4F4F4, sole: 0xE0263A, accent: 0xFF3B4E, pupil: 0x2a1a10, mouth: 0x5a1e22 },
  hair: 'none', topStyle: 'jacket',
  face: { lids: 0.1, smile: 1.0, jaw: 1.05, browTilt: -0.12, browW: 1.15 },
  fxColor: 0xFF3B4E, extras: blpExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
