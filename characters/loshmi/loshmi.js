// Loshmi (@loshmi): original vinyl-toy caricature. Short dark buzz cut with a faded side, short beard and mustache, thick brows,
// calm half-smile, steel-blue hoodie over a black tee. Special: Hood Rush (shoulder dash). Ultimate: Road to 7 Figs -> "SEVEN FIGS!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function loshmiExtras(K) {
  const { mat, mesh, nodes } = K;
  // short trimmed beard: jaw + chin shell kept below the mouth, thin mustache from the spec
  const bm = mat(0x2a201a, { roughness: 0.8, clearcoat: 0.1 });
  mesh(new THREE.SphereGeometry(0.512, 40, 16, Math.PI * 0.5 - 1.45, 2.9, Math.PI * 0.66, Math.PI * 0.34), bm, nodes.head, [0, 0.5, 0.01], [0, 0, 0], [1.1, 1.06, 0.96]);
  mesh(new THREE.SphereGeometry(0.35, 36, 14, Math.PI * 0.5 - 1.35, 2.7, Math.PI * 0.5, Math.PI * 0.36), bm, nodes.head, [0, 0.27, 0.13], [0.2, 0, 0], [1.17, 0.88, 1.02]);
  mesh(K.sph(0.16), bm, nodes.head, [0, 0.07, 0.35], [0.3, 0, 0], [1.5, 0.6, 0.8]);
  // black tee visible inside the hood opening
  mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 24), mat(0x141418, { roughness: 0.7 }), nodes.spine, [0, 0.62, 0.02]);
  // hood drawstrings
}
const IMP = 1.75, DUR = 3.2;
// Road to 7 Figs: pull the hood up -> a green candle chart rockets up behind him and he rides the last candle -> leaps at the target -> drawstring uppercut at IMP
function finisherPose(t, L, { S }) {
  const hood = L([[0, 0], [0.14, 1], [0.42, 1], [0.58, 0]]);
  const crouch = L([[0.5, 0], [0.7, 1], [1.18, 1], [1.3, 0.2], [1.5, 0.7], [1.62, 1], [IMP, 0], [DUR, 0]]);
  const y = L([[0, 0.14], [0.6, 0.14], [1.22, 3.3], [1.38, 3.6], [1.62, 1.6], [IMP, 1.1], [IMP + 0.22, 2.1], [IMP + 0.7, 0.3], [DUR - 0.4, 0.14], [DUR, 0.14]]);
  const fly = L([[1.22, 0], [1.38, 1], [1.62, 1], [IMP, 0]]);
  const up = L([[1.5, 0], [1.64, -0.5], [IMP, 1], [IMP + 0.35, 1], [IMP + 0.85, 0]]);
  const land = L([[IMP + 0.62, 0], [IMP + 0.72, 1], [IMP + 1.0, 0]]);
  const fist = L([[0.6, 0], [0.75, 1], [1.2, 1], [1.3, 0]]);
  return {
    root: { p: [0, y, 0], r: [0.45 * fly - 0.25 * Math.max(0, up), -0.3 * Math.max(0, up), 0], s: [1 + 0.12 * land, 1 - 0.16 * land + 0.06 * Math.max(0, up), 1 + 0.12 * land] },
    hips: { p: [0, -0.12 * crouch, 0] },
    spine: { r: [0.35 * crouch + 0.2 * hood - 0.3 * Math.max(0, up) + 0.2 * Math.max(0, -up), -0.35 * up, 0] },
    head: { r: [0.25 * hood - 0.1 * crouch - 0.25 * Math.max(0, up), 0, 0] }, jaw: { r: [0.15 * Math.max(0, up), 0, 0] },
    armL: { r: [-2.7 * hood - 0.6 * crouch * (1 - fist) - 1.9 * fist, 0, 0.45 * hood + 0.6 * crouch + 0.3 * Math.max(0, up) - 0.2 * fist] },
    armR: { r: [-2.7 * hood - 0.6 * crouch + 0.9 * Math.max(0, -up) * 1.4 - 2.95 * Math.max(0, up), 0, -0.45 * hood - 0.6 * crouch + 0.2 * Math.max(0, up)] },
    legL: { r: [-1.0 * crouch - 0.4 * fly, 0, 0.12] }, legR: { r: [-0.8 * crouch + 0.3 * fly + 0.4 * Math.max(0, up), 0, -0.1] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, S, C, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  // hood (hidden on the model; pops up over the buzz cut during the ultimate)
  const hoodM = new THREE.MeshPhysicalMaterial({ color: 0x4F7FB8, roughness: 0.65, clearcoat: 0.2, side: THREE.DoubleSide });
  const hood = new THREE.Group(); hood.visible = false; character.nodes.head.add(hood);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.6, 36, 22, Math.PI * 0.5 + 0.85, TAU - 1.7, 0, Math.PI * 0.72), hoodM); shell.position.set(0, 0.52, -0.04); shell.scale.set(1.02, 1.08, 1.04); shell.castShadow = true; hood.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 10, 36, Math.PI * 1.25), hoodM); rim.position.set(0, 0.6, 0.3); rim.rotation.set(0.25, 0, -Math.PI * 0.125 + Math.PI * 0.0); rim.rotation.z = Math.PI * 1.375 - Math.PI; hood.add(rim);
  // candle chart behind him: staircase of green candles, the last one is under his feet
  const green = new THREE.MeshPhysicalMaterial({ color: 0x2BD46A, emissive: 0x0f8a3a, emissiveIntensity: 0.6, roughness: 0.3, clearcoat: 1, transparent: true });
  const wickM = new THREE.MeshBasicMaterial({ color: 0xbff5cf, transparent: true });
  const candles = []; const N = 7;
  for (let i = 0; i < N; i++) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1, 0.62), green); body.geometry.translate(0, 0.5, 0); body.castShadow = true; g.add(body);
    const wick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), wickM); wick.geometry.translate(0, 0.5, 0); g.add(wick); g.userData = { body, wick, i }; group.add(g); candles.push(g); }
  const arrow = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5, 6].map((i) => new THREE.Vector3(-4.2 + i * 0.7, 0.6 + Math.pow(i / 6, 1.6) * 3.6, 0))), 64, 0.06, 8, false), add(0x7dffa8, 0.9)); group.add(arrow);
  // uppercut swoosh + drawstrings + money-green burst at the target
  const swoosh = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.1, 8, 40, Math.PI * 0.9), add(0x9dffbf, 0.9)); group.add(swoosh);
  const strings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), add(0xffffff, 0.95)); m.geometry.translate(0, -0.7, 0); group.add(m); return m; });
  const geyser = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1, 1.1), add(0x2BD46A, 0.6)); geyser.geometry.translate(0, 0.5, 0); group.add(geyser);
  const confetti = []; for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.02), add(i % 3 ? 0x2BD46A : 0xd8ffe4, 1)); m.userData = { a: (i / 30) * TAU, s: 0.6 + ((i * 31) % 9) / 10, v: 0.6 + ((i * 17) % 7) / 7 }; group.add(m); confetti.push(m); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), add(0x2BD46A, 1)); ring.rotation.x = -Math.PI / 2; group.add(ring);
  const light = new THREE.PointLight(0x2BD46A, 0, 18, 1.4); group.add(light);
  let start = null, lastFt = -1; const hand = new THREE.Vector3(), chest = new THREE.Vector3();
  function update(ft, ctx) {
    const on = ft >= 0 && ft < DUR; group.visible = on; hood.visible = on && ft > 0.3 && ft < DUR - 0.15;
    if (!on) { start = null; lastFt = -1; return { shake: 0, flash: 0 }; }
    const F = K.frame(character, ctx), b = F.base;
    if (!start || ft < lastFt) start = { x: b.x, y: b.y, z: b.z, fx: F.fx, fz: F.fz }; lastFt = ft;
    const tg = F.tgt, back = { x: -start.fx, z: -start.fz };
    if (hood.visible) { const p = ease(win(ft, 0.3, 0.45)); hood.scale.set(0.9 + 0.1 * p, 0.6 + 0.4 * p, 0.9 + 0.1 * p); }
    // candles rise one after another (0.5-1.22); the last sits under him and lifts him to ~3.3; they fade after the uppercut
    const fade = 1 - ease(win(ft, IMP + 0.3, IMP + 0.9)); green.opacity = fade; wickM.opacity = fade;
    candles.forEach((g) => { const i = g.userData.i, last = i === N - 1, t0 = 0.48 + i * 0.1, u = ease(win(ft, t0, last ? 1.22 : t0 + 0.22));
      g.visible = u > 0 && fade > 0.01; if (!g.visible) return; const h = last ? 3.0 : 0.5 + Math.pow(i / (N - 1), 1.5) * 2.6;
      const off = (N - 1 - i) * 0.78, zb = last ? 0 : 0.9;
      g.position.set(start.x + back.x * off + (start.fz ? 0 : 0) , start.y + (last ? 0 : 0.3 * Math.pow(i / (N - 1), 1.5) * 2), start.z + back.z * off - zb);
      g.userData.body.scale.set(1, Math.max(0.01, h * u), 1); g.userData.wick.scale.set(1, Math.max(0.01, (h + 0.5) * u), 1); });
    const au = ease(win(ft, 0.55, 1.25)); arrow.visible = au > 0 && fade > 0.01;
    if (arrow.visible) { arrow.position.set(start.x, start.y, start.z - 1.1); arrow.scale.set(start.fx >= 0 ? 1 : -1, au, 1); arrow.material.opacity = 0.9 * fade; }
    // drawstrings whip off his chest while he flies
    character.nodes.spine.getWorldPosition(chest); character.nodes.handR.getWorldPosition(hand);
    strings.forEach((m, i) => { m.visible = ft > 1.2 && ft < IMP + 0.6; if (!m.visible) return; m.position.set(chest.x + (i ? 0.08 : -0.08), chest.y + 0.55 * F.scale, chest.z + 0.2); m.rotation.set(0, 0, (F.fx > 0 ? 1 : -1) * (1.2 + 0.4 * S(ft * 25 + i))); });
    const su = (ft - IMP + 0.06) / 0.4; swoosh.visible = su > 0 && su < 1;
    if (swoosh.visible) { swoosh.position.set(hand.x - F.fx * 0.3, hand.y - 0.6, hand.z + 0.4); swoosh.rotation.set(0, 0, (F.fx > 0 ? -0.4 : Math.PI - 0.5) + su * 1.2 * (F.fx > 0 ? 1 : -1)); swoosh.scale.setScalar(0.7 + 0.6 * su); swoosh.material.opacity = 0.9 * (1 - su); }
    const gu = (ft - IMP) / 0.8; geyser.visible = gu > 0 && gu < 1; if (geyser.visible) { geyser.position.set(tg.x, tg.y, tg.z); geyser.scale.set(1 + 0.5 * gu, 9 * Math.min(1, gu * 4), 1 + 0.5 * gu); geyser.material.opacity = 0.65 * (1 - gu); }
    confetti.forEach((m) => { const d = m.userData; m.visible = gu > 0 && gu < 1; if (!m.visible) return; const r = 0.3 + 3.4 * ease(gu * 1.3) * d.s; m.position.set(tg.x + C(d.a) * r, tg.y + 1 + 5 * gu * d.v - 3 * gu * gu, tg.z + S(d.a) * r * 0.5); m.rotation.set(gu * 9 * d.v, gu * 7, d.a); m.material.opacity = 1 - gu; });
    const ru = (ft - IMP) / 0.6; ring.visible = ru > 0 && ru < 1; if (ring.visible) { ring.position.set(tg.x, tg.y + 0.06, tg.z); ring.scale.setScalar(0.4 + 6 * (1 - (1 - ru) ** 2)); ring.material.opacity = 1 - ru; }
    light.position.set(ft > 1.3 ? hand.x : start.x, (ft > 1.3 ? hand.y : start.y + 2), 1.5); light.intensity = ft < IMP ? 30 * au : 130 * Math.max(0, 1 - (ft - IMP) / 0.5);
    const after = ft - IMP;
    return { shake: after > 0 && after < 0.45 ? 0.45 * (1 - after / 0.45) : (ft > 0.5 && ft < 1.25 ? 0.06 : 0), flash: after > 0 && after < 0.2 ? 0.3 * (1 - after / 0.2) : 0 };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'loshmi', name: 'Loshmi', handle: '@loshmi', seed: 77, finisherName: 'Road to 7 Figs', impact: IMP, duration: DUR, swagger: 0.8,
  colors: { skin: 0xD9A77E, hair: 0x1d1714, brow: 0x1d1714, top: 0x4F7FB8, pants: 0x2a2d36, shoe: 0xF2F2F2, sole: 0xCFCFD6, accent: 0x6FA8E6, pupil: 0x3a2a1c, mouth: 0x5a2a2a },
  hair: 'short', fade: true, topStyle: 'hoodie',
  face: { lids: 0.45, mustache: 0.9, facialColor: 0x2a201a, smile: 0.7, jaw: 1.1, browW: 1.2, browTilt: 0.05, nose: 1.1 },
  fxColor: 0x2BD46A, extras: loshmiExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
