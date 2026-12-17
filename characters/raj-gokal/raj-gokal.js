// Raj Gokal (@rajgokal): original vinyl-toy caricature inspired by the PFP vibe: short dark hair with faded sides,
// a full thick dark beard, a big toothy grin, a charcoal suit jacket, white shirt and a blue-violet patterned tie.
// No Solana logo or branding. Special: Validator Toss (throws a glowing validator cube). Ultimate: Mainnet Launch -> "CONFIRMED!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function rajExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, hn = nodes.hair, sp = nodes.spine;
  const beard = mat(0x1c1512, { roughness: 0.8, clearcoat: 0.08 });
  // v3.16.0: full beard = builder's jaw shell + a tapered chin (face.beardShape) + slim cheek fill blending into the sideburns
  for (const sx of [1, -1]) mesh(sph(0.15, 20, 14), beard, h, [sx * 0.37, 0.33, 0.2], [0, sx * 0.55, sx * 0.12], [0.42, 1.15, 0.7]);
  // thick mustache over the grin
  for (const sx of [1, -1]) mesh(sph(0.07, 14, 10), beard, h, [sx * 0.08, 0.345, 0.49], [0, 0, sx * 0.25], [1.5, 0.6, 0.6]);
  // short top: soft swept volume on the faded sides
  const hair = mat(0x17120f, { roughness: 0.6, clearcoat: 0.25 });
  mesh(sph(0.3, 24, 16), hair, hn, [0, 0.3, 0.02], [-0.35, 0, 0], [1.35, 0.55, 1.3]);
  // tie: small light dots for a patterned look (original pattern, no logo)
  const dot = mat(0xB9C4F0, { roughness: 0.5 });
  for (let i = 0; i < 4; i++) mesh(sph(0.011, 8, 6), dot, sp, [(i % 2 ? 0.018 : -0.018), 0.56 - i * 0.055, 0.287], [0, 0, 0], [1, 1, 0.4]);
}
const IMP = 1.8, DUR = 3.2;
// Mainnet Launch: laughs and spreads his arms -> glowing ledger blocks stack into a tower behind him -> he slams a fist down and a block tower erupts under the target at IMP
function finisherPose(t, L, { S }) {
  const laugh = L([[0, 0], [0.25, 1], [0.7, 1], [0.82, 0]]);
  const charge = L([[0.8, 0], [1.1, 1], [1.38, 1], [1.5, 0]]);
  const slam = L([[1.46, 0], [1.62, -0.2], [IMP, 1], [IMP + 0.35, 1], [IMP + 0.8, 0]]);
  const lg = laugh * S(t * 14);
  return {
    root: { p: [0, 0.14 + 0.03 * Math.abs(lg), 0], r: [0, 0.15 * laugh - 0.2 * slam, 0], s: [1, 1, 1] },
    spine: { r: [-0.2 * laugh - 0.25 * charge + 0.45 * slam, 0, 0] },
    head: { r: [-0.25 * laugh - 0.1 * charge + 0.2 * slam, 0, 0.04 * lg] },
    jaw: { r: [0.35 * laugh + 0.1 * slam + 0.05 * Math.abs(lg), 0, 0] },
    armL: { r: [-0.4 * laugh - 2.4 * charge - 0.6 * slam, 0, 1.1 * laugh + 0.4 * charge] },
    armR: { r: [-0.4 * laugh - 2.8 * charge - 1.3 * slam, 0, -1.1 * laugh - 0.3 * charge + 0.3 * slam] },
    legL: { r: [-0.12 * slam, 0, 0.08] }, legR: { r: [0.12 * slam, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const cols = [0x8F5BFF, 0x3FE0C8];
  const blockMat = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8, roughness: 0.3 });
  const geo = new THREE.BoxGeometry(0.5, 0.22, 0.5);
  // ledger blocks stacking behind him
  const stack = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geo, blockMat(cols[i % 2])); group.add(m); stack.push(m); }
  // erupting tower under the target
  const tower = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9 - i * 0.1, 0.36, 0.9 - i * 0.1), blockMat(cols[i % 2])); group.add(m); tower.push(m); }
  const sparks = []; const sg = new THREE.OctahedronGeometry(0.08, 0); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(sg, add(i % 2 ? 0x3FE0C8 : 0xB79BFF, 1)); m.userData = { a: (i / 14) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(m); sparks.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0x8F5BFF, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0x8F7BFF, 0, 18, 1.4); group.add(light);
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale, dir = Math.sign(tg.x - b.x) || F.fx || 1;
    const after = ft - IMP;
    stack.forEach((m, i) => { const u = ease(win(ft, 0.3 + i * 0.12, 0.55 + i * 0.12)), out = win(ft, IMP + 0.2, IMP + 0.6); m.visible = u > 0 && out < 1; if (m.visible) { m.position.set(b.x - dir * 1.1 * sc, b.y + (0.15 + i * 0.26) * sc * u, b.z - 0.9 * sc); m.rotation.y = ft * 1.5 + i * 0.3; m.scale.setScalar(sc * u * (1 - out)); } });
    tower.forEach((m, i) => { const u = (after - i * 0.05) / 0.85; m.visible = u > 0 && u < 1; if (m.visible) { const rise = Math.sin(Math.min(1, u * 1.8) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.7) / 0.3); m.position.set(tg.x, tg.y + (i * 0.38 + 0.18) * sc * rise, tg.z); m.rotation.y = i * 0.35 + ft; m.scale.set(sc, sc * Math.max(0.001, rise), sc); } });
    sparks.forEach((m) => { const u = after / 0.7; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.4 + 2.6 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (2.5 * u * (1 - u) * 2 + 0.3) * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.material.opacity = 1 - u; } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.4, 1.4) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.34 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'raj-gokal', name: 'Raj Gokal', handle: '@rajgokal', seed: 84, finisherName: 'Mainnet Launch', impact: IMP, duration: DUR, swagger: 1.0,
  colors: { skin: 0xB9825A, hair: 0x17120f, brow: 0x17120f, top: 0x34363E, pants: 0x2C2E36, shoe: 0x1C1714, sole: 0x120E0C, accent: 0x8F5BFF, pupil: 0x2a1a10, mouth: 0x5a1e22 },
  hair: 'short', fade: true, topStyle: 'suit', shirt: 0xF6F6F4, tie: 0x4A4FA8,
  face: { lids: 0.25, beard: 1.0, beardShape: 'tapered', facialColor: 0x1c1512, smile: 1.2, mouthZ: 0.05, jaw: 1.1, nose: 1.15, browW: 1.2 },
  fxColor: 0x8F5BFF, extras: rajExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
