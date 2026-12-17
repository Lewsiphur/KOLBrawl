// Easy Eats Bodega (@NotSoEasyMoney): original vinyl-toy caricature inspired by the PFP vibe: a fluffy white cartoon dog
// with floppy ears, big blue eyes, a black nose, tongue out, and a yellow Hawaiian shirt with red and blue flowers.
// Special: Bodega Bag (throws a paper takeout bag). Ultimate: Bodega Run -> "EASY EATS!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function eebExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, sp = nodes.spine;
  const fur = mat(0xF6F6F4, { roughness: 0.75, clearcoat: 0.1 }), furSh = mat(0xE4E4E2, { roughness: 0.8 });
  // fluffy cheek tufts + top tuft
  for (const sx of [1, -1]) { mesh(sph(0.17, 18, 12), fur, h, [sx * 0.42, 0.3, 0.2], [0, sx * 0.4, sx * 0.3], [0.8, 1.1, 0.7], 0.03); mesh(new THREE.ConeGeometry(0.08, 0.2, 7), fur, h, [sx * 0.46, 0.14, 0.2], [Math.PI, 0, sx * 0.4]); }
  mesh(new THREE.ConeGeometry(0.09, 0.22, 7), fur, h, [0.04, 1.02, 0.02], [-0.2, 0, -0.3]);
  mesh(sph(0.2, 20, 14), fur, h, [0, 0.92, -0.05], [0, 0, 0], [1.4, 0.55, 1.1]);
  // floppy ears hanging beside the head
  for (const sx of [1, -1]) {
    mesh(sph(0.2, 22, 16), fur, h, [sx * 0.52, 0.42, -0.04], [0, 0, sx * 0.18], [0.55, 1.7, 0.9], 0.04);
    mesh(sph(0.14, 18, 12), furSh, h, [sx * 0.56, 0.16, 0.0], [0, 0, sx * 0.15], [0.5, 0.9, 0.8]);
  }
  // muzzle, black nose, tongue out
  mesh(sph(0.22, 26, 18), fur, h, [0, 0.31, 0.37], [0.15, 0, 0], [1.3, 0.8, 0.8], 0.03);
  mesh(sph(0.065, 18, 12), mat(0x111014, { roughness: 0.2, clearcoat: 1 }), h, [0, 0.39, 0.55], [0.2, 0, 0], [1.35, 0.85, 0.9]);
  mesh(sph(0.055, 14, 10), mat(0xE8465A, { roughness: 0.35, clearcoat: 0.6 }), h, [0, 0.2, 0.5], [0.1, 0, 0], [0.9, 1.3, 0.5]);
  // Hawaiian shirt: red and blue flowers on the yellow tee
  const red = mat(0xE23A3A, { roughness: 0.6 }), blue = mat(0x3E9BE0, { roughness: 0.6 }), ctr = mat(0xF6D34A, { roughness: 0.6 });
  const flowers = [[-0.2, 0.5, red], [0.18, 0.42, blue], [-0.08, 0.28, blue], [0.22, 0.2, red], [-0.24, 0.16, red], [0.04, 0.55, red]];
  for (const [x, y, m] of flowers) {
    const z = 0.25 * Math.sqrt(Math.max(0.1, 1 - (x / 0.36) ** 2));
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; mesh(sph(0.024, 8, 6), m, sp, [x + Math.cos(a) * 0.032, y + Math.sin(a) * 0.032, z + 0.012], [0, 0, 0], [1, 1, 0.35]); }
    mesh(sph(0.014, 8, 6), ctr, sp, [x, y, z + 0.02], [0, 0, 0], [1, 1, 0.4]);
  }
  // open camp collar
  for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.1, 0.12, 0.02), mat(0xF2C230, { roughness: 0.6 }), sp, [sx * 0.09, 0.62, 0.2], [-0.5, 0, sx * 0.5]);
}
const IMP = 1.8, DUR = 3.2;
// Bodega Run: happy pant and tail-wag bounce -> dashes off and back with a takeout haul -> tosses a giant bodega bag that bursts over the target at IMP
function finisherPose(t, L, { S, TAU }) {
  const pant = L([[0, 0], [0.25, 1], [0.7, 1], [0.82, 0]]);
  const dash = L([[0.8, 0], [1.0, 1], [1.3, 1], [1.45, 0]]);
  const toss = L([[1.4, 0], [1.58, -0.3], [IMP, 1], [IMP + 0.35, 1], [IMP + 0.8, 0]]);
  const wag = S(t * 18) * L([[0, 0], [0.2, 1], [DUR - 0.3, 1], [DUR, 0]]);
  const hop = pant * Math.abs(S(t * 8));
  return {
    root: { p: [0, 0.14 + 0.08 * hop, 0], r: [0, TAU * dash, 0.06 * wag], s: [1, 1, 1] },
    spine: { r: [0.1 * pant + 0.35 * dash + 0.2 * toss, 0, 0] },
    head: { r: [-0.2 * pant - 0.1 * dash - 0.1 * toss, 0.1 * wag, 0.12 * wag] },
    jaw: { r: [0.3 * pant + 0.15 * Math.abs(wag) + 0.2 * toss, 0, 0] },
    armL: { r: [-0.6 * pant - 1.4 * dash - 2.2 * toss, 0, 0.5 * pant + 0.4 * toss] },
    armR: { r: [-0.6 * pant - 1.4 * dash - 1.6 * toss, 0, -0.5 * pant - 0.3 * toss] },
    legL: { r: [-0.4 * dash, 0, 0.08] }, legR: { r: [0.4 * dash, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const bagM = new THREE.MeshStandardMaterial({ color: 0xC8965A, roughness: 0.8 });
  const bag = new THREE.Group(); group.add(bag);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.2, 0.6), bagM); bag.add(body);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.2, 0.62), new THREE.MeshStandardMaterial({ color: 0xB5824A, roughness: 0.8 })); flap.position.y = 0.55; bag.add(flap);
  // snacks bursting out
  const snackCols = [0xE23A3A, 0x3E9BE0, 0xF6D34A, 0x6CCB5A];
  const snacks = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.08), new THREE.MeshStandardMaterial({ color: snackCols[i % 4], roughness: 0.5 })); m.userData = { a: (i / 16) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(m); snacks.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0xF2C230, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0xF6D34A, 0, 18, 1.4); group.add(light);
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale, dir = Math.sign(tg.x - b.x) || F.fx || 1;
    const after = ft - IMP;
    const show = win(ft, 1.25, 1.45), fly = ease(win(ft, 1.45, IMP)), fade = win(ft, IMP, IMP + 0.12);
    bag.visible = show > 0 && fade < 1;
    if (bag.visible) { const x0 = b.x + dir * 0.6 * sc, y0 = b.y + 1.8 * sc; bag.position.set(x0 + (tg.x - x0) * fly, y0 + (tg.y + 1.0 * sc - y0) * fly + 2.4 * sc * fly * (1 - fly), b.z + 0.3); bag.rotation.z = -dir * fly * 4; bag.scale.setScalar(sc * Math.min(1, show) * (1 - fade)); }
    snacks.forEach((m) => { const u = after / 0.8; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.3 + 2.8 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (2.6 * u * (1 - u) * 2.4 + 0.3) * m.userData.s * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.rotation.set(u * 7, u * 5, 0); m.scale.setScalar(sc * (1 - 0.4 * u)); } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 6 * win(ft, 0.4, 1.4) : 80 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.32 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'easy-eats-bodega', name: 'Easy Eats Bodega', handle: '@NotSoEasyMoney', seed: 58, finisherName: 'Bodega Run', impact: IMP, duration: DUR, swagger: 1.0,
  colors: { skin: 0xF6F6F4, hair: 0xF6F6F4, brow: 0xD8D8D6, top: 0xF2C230, pants: 0x3A6EA8, shoe: 0xF4F4F4, sole: 0xD8D8D6, accent: 0xF2C230, eye: 0xffffff, pupil: 0x1E6FD0, mouth: 0x3a2018 },
  hair: 'none', topStyle: 'tee',
  face: { bigEyes: true, lids: 0.0, noBrows: true, smile: 0.6, jaw: 1.0 },
  fxColor: 0xF2C230, extras: eebExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
