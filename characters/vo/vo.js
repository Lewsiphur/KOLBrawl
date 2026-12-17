// Vo (@vohvohh): original vinyl-toy caricature inspired by the PFP vibe: a cute golden cartoon pup with long floppy ears,
// big brown eyes with lashes, cream muzzle, a floating golden halo, and a teal zip jacket with pink/white diagonal stripes.
// No Avalanche logo or branding. Special: Halo Toss. Ultimate: Good Boy Judgment -> "HEAVENLY!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function voExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, sp = nodes.spine;
  const fur = mat(0xE8B75E, { roughness: 0.6, clearcoat: 0.3 }), furDk = mat(0xD19A3E, { roughness: 0.65 });
  const cream = mat(0xF8EBC0, { roughness: 0.6 }), spot = mat(0xC98F3A, { roughness: 0.7 });
  // muzzle + nose
  mesh(sph(0.24, 28, 18), cream, h, [0, 0.3, 0.36], [0.15, 0, 0], [1.25, 0.78, 0.8], 0.03);
  mesh(sph(0.07, 18, 12), mat(0x141014, { roughness: 0.25, clearcoat: 1 }), h, [0, 0.37, 0.55], [0.2, 0, 0], [1.3, 0.85, 0.9]);
  // gentle smile on the muzzle
  mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 20, Math.PI * 0.8), mat(0x2a1a14), h, [0, 0.27, 0.545], [0, 0, Math.PI * 1.1], [1, 0.6, 1]);
  // cheek spots
  for (const sx of [1, -1]) for (const [dx, dy, r] of [[0.0, 0.0, 0.035], [0.07, 0.04, 0.028], [0.05, -0.06, 0.03], [-0.05, -0.05, 0.024]]) mesh(sph(r, 10, 8), spot, h, [sx * (0.33 + dx), 0.33 + dy, 0.36], [0, sx * 0.6, 0], [1, 1, 0.3]);
  // long floppy ears hanging beside the head
  for (const sx of [1, -1]) {
    mesh(sph(0.2, 22, 16), fur, h, [sx * 0.52, 0.36, -0.06], [0, 0, sx * 0.12], [0.55, 1.9, 0.95], 0.04);
    mesh(sph(0.14, 18, 12), furDk, h, [sx * 0.55, 0.08, -0.02], [0, 0, sx * 0.1], [0.5, 0.9, 0.8]);
  }
  // lashes on the outer eye corners
  for (const sx of [1, -1]) for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.08, 6), mat(0x141014), h, [sx * (0.33 + i * 0.025), 0.66 + i * 0.012, 0.4], [0.2, 0, -sx * (0.6 + i * 0.2)]);
  // golden halo floating above
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 12, 48), new THREE.MeshPhysicalMaterial({ color: 0xF2B33A, emissive: 0xE08A10, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.4, clearcoat: 1 }));
  halo.userData.halo = true; halo.rotation.x = Math.PI / 2 - 0.15; halo.position.set(0, 1.2, -0.02); halo.castShadow = false; nodes.hair.add(halo);
  // jacket: white collar lining + diagonal pink/white stripes on the chest
  mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 28), mat(0xF4F4F4, { roughness: 0.5 }), sp, [0, 0.64, 0.0], [Math.PI / 2 - 0.2, 0, 0], [1.1, 1, 1]);
  const pink = mat(0xE8478F, { roughness: 0.5 }), white = mat(0xF6F6F6, { roughness: 0.5 });
  for (const sx of [1, -1]) {
    mesh(new THREE.BoxGeometry(0.1, 0.42, 0.02), pink, sp, [sx * 0.2, 0.42, 0.245], [-0.1, 0, sx * 0.55]);
    mesh(new THREE.BoxGeometry(0.04, 0.42, 0.022), white, sp, [sx * 0.12, 0.42, 0.25], [-0.1, 0, sx * 0.55]);
  }
  mesh(new THREE.BoxGeometry(0.025, 0.5, 0.02), mat(0x2a2a30), sp, [0, 0.38, 0.262]);
  // little yellow zipper pulls
  for (const sx of [1, -1]) mesh(sph(0.025, 10, 8), mat(0xF2C230), sp, [sx * 0.07, 0.5, 0.265]);
}
const IMP = 1.8, DUR = 3.2;
// Good Boy Judgment: paws together as the halo grows huge and spins -> happy pup spin -> halo flies over the target -> ring shockwave + golden beam slam at IMP
function finisherPose(t, L, { S, TAU }) {
  const pray = L([[0, 0], [0.25, 1], [0.78, 1], [0.9, 0]]);
  const spin = L([[0.82, 0], [1.42, 1]]);
  const hopU = Math.max(0, Math.min(1, (t - 0.82) / 0.6)), hop = Math.sin(Math.PI * hopU);
  const wings = L([[0.78, 0], [0.92, 1], [1.36, 1], [1.5, 0]]);
  const raise = L([[1.42, 0], [1.62, 1], [IMP + 0.45, 1], [IMP + 0.85, 0]]);
  const wag = t > IMP + 0.2 ? S(t * 18) * L([[IMP + 0.2, 0], [IMP + 0.4, 1], [DUR - 0.3, 1], [DUR, 0]]) : 0;
  const crouch = L([[0.7, 0], [0.82, 1], [0.9, 0], [1.38, 0], [1.44, 1], [1.56, 0]]);
  return {
    root: { p: [0, 0.14 + 0.9 * hop, 0], r: [0, TAU * 2 * spin, 0.06 * wag], s: [1 + 0.12 * crouch, 1 - 0.16 * crouch + 0.06 * hop, 1 + 0.12 * crouch] },
    hips: { r: [0, 0, 0.12 * wag] },
    spine: { r: [0.1 * pray - 0.2 * raise, 0, 0.06 * wag] },
    head: { r: [-0.3 * pray - 0.35 * raise + 0.1 * hop, 0.1 * wag, 0.15 * wag] }, jaw: { r: [0.2 * hop + 0.25 * raise, 0, 0] },
    armL: { r: [-1.5 * pray - 2.8 * raise, 0, -0.25 * pray + 1.4 * wings + 0.2 * raise] }, armR: { r: [-1.5 * pray - 2.8 * raise, 0, 0.25 * pray - 1.4 * wings - 0.2 * raise] },
    legL: { r: [-0.5 * hop, 0, 0.1 * wings] }, legR: { r: [0.3 * hop, 0, -0.1 * wings] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, S, C, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  let modelHalo = null; character.root.traverse((o) => { if (o.userData && o.userData.halo) modelHalo = o; });
  const goldM = new THREE.MeshPhysicalMaterial({ color: 0xF2B33A, emissive: 0xE08A10, emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.4, clearcoat: 1, transparent: true });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 14, 72), goldM); group.add(halo);
  const haloGlow = new THREE.Mesh(new THREE.TorusGeometry(1, 0.26, 10, 72), add(0xFFD34A, 0.35)); group.add(haloGlow);
  const stars = []; const starGeo = new THREE.OctahedronGeometry(0.1, 0); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(starGeo, add(i % 3 ? 0xFFE27A : 0xffffff)); m.userData = { a: (i / 18) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(m); stars.push(m); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 16, 40, 1, true), add(0xFFD34A, 0.6)); beam.geometry.translate(0, 8, 0); group.add(beam);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 16, 24, 1, true), add(0xFFE9A8, 0.85)); core.geometry.translate(0, 8, 0); group.add(core);
  const rings = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 72), add(i === 1 ? 0xffffff : 0xFFD34A, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const motes = []; for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(starGeo, add(0xFFE9A0, 1)); m.userData = { a: (i / 28) * TAU, s: 0.5 + ((i * 37) % 10) / 10, v: 0.5 + ((i * 11) % 7) / 7 }; group.add(m); motes.push(m); }
  const light = new THREE.PointLight(0xFFC84A, 0, 20, 1.3); group.add(light);
  const hp = new THREE.Vector3();
  function update(ft, ctx) {
    const on = ft >= 0 && ft < DUR; group.visible = on; if (modelHalo) modelHalo.visible = !(on && ft > 0.05 && ft < DUR - 0.3);
    if (!on) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    character.nodes.head.getWorldPosition(hp);
    // halo: grows over his head and spins (0-0.9), hovers while he spins, flies over the target (1.4-1.72), slams down at IMP
    const grow = ease(win(ft, 0.05, 0.85)), fly = ease(win(ft, 1.4, 1.72)), slam = win(ft, 1.68, IMP);
    const over = { x: b.x, y: b.y + (2.2 + 1.6 * grow) * sc, z: b.z }, aim = { x: tg.x, y: tg.y + 4.6, z: tg.z };
    let hx = over.x + (aim.x - over.x) * fly, hy = over.y + (aim.y - over.y) * fly + 1.2 * fly * (1 - fly), hz = over.z + (aim.z - over.z) * fly;
    if (slam > 0) hy = aim.y + (tg.y + 0.25 - aim.y) * Math.min(1, slam * slam);
    const r = 0.3 + 1.9 * grow + 0.4 * Math.max(0, Math.min(1, slam));
    const after = ft - IMP; halo.visible = haloGlow.visible = after < 0.35;
    if (halo.visible) { const flat = Math.min(1, Math.max(0, slam)); halo.position.set(hx, hy, hz); halo.rotation.set(Math.PI / 2 - 0.35 * (1 - flat), 0, ft * (3 + 8 * grow)); halo.scale.setScalar(r * (after > 0 ? 1 + after * 6 : 1));
      goldM.opacity = after > 0 ? 1 - after / 0.35 : 1; haloGlow.position.copy(halo.position); haloGlow.rotation.copy(halo.rotation); haloGlow.scale.copy(halo.scale); haloGlow.material.opacity = 0.18 + 0.08 * S(ft * 20); }
    // sparkles around the spinning pup
    stars.forEach((m) => { const d = m.userData; const u = win(ft, 0.75, 1.6); m.visible = u > 0 && u < 1; if (!m.visible) return; const a = d.a + ft * 6; m.position.set(b.x + C(a) * 1.2 * d.s, b.y + (0.6 + 1.8 * u * d.s) * sc, b.z + S(a) * 1.2 * d.s); m.scale.setScalar(1.2 * (1 - u)); m.rotation.y = ft * 8; });
    // golden beam + halo-ring shockwave at the target
    const bu = (ft - IMP + 0.05) / 0.85; beam.visible = core.visible = bu > 0 && bu < 1;
    if (beam.visible) { beam.position.set(tg.x, tg.y, tg.z); core.position.copy(beam.position); const sy = Math.min(1, bu * 6); beam.scale.set(1 + 0.6 * bu, sy, 1 + 0.6 * bu); core.scale.set(1, sy, 1); beam.material.opacity = 0.14 * (1 - bu); core.material.opacity = 0.12 * (1 - bu); } // v3.17: toned down so the frame no longer blows out to white
    rings.forEach((m, i) => { const u = (ft - IMP - i * 0.11) / 0.7; m.visible = u > 0 && u < 1; if (m.visible) { m.position.set(tg.x, tg.y + 0.06 + i * 0.02, tg.z); m.scale.setScalar(0.5 + 7.5 * (1 - (1 - u) ** 2)); m.material.opacity = 0.7 * (1 - u); } });
    motes.forEach((m) => { const d = m.userData; const u = (ft - IMP) / 1.0; m.visible = u > 0 && u < 1; if (!m.visible) return; const rr = 0.5 + 3.2 * ease(u * 1.3) * d.s; m.position.set(tg.x + C(d.a) * rr, tg.y + 0.4 + 4.5 * u * d.v, tg.z + S(d.a) * rr * 0.6); m.scale.setScalar(1.3 * (1 - u)); m.rotation.y = u * 10; });
    light.position.set(halo.visible ? hx : tg.x, (halo.visible ? hy : tg.y + 2), 1.5); light.intensity = ft < IMP ? 8 + 18 * grow : 48 * Math.max(0, 1 - after / 0.6);
    return { shake: after > 0 && after < 0.5 ? 0.45 * (1 - after / 0.5) : 0, flash: after > 0 && after < 0.22 ? 0.15 * (1 - after / 0.22) : 0 };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'vo', name: 'Vo', handle: '@vohvohh', seed: 91, finisherName: 'Good Boy Judgment', impact: IMP, duration: DUR, swagger: 1.0,
  colors: { skin: 0xE8B75E, hair: 0xE8B75E, brow: 0x8a5a20, top: 0x1FB8A6, pants: 0x1b8f84, shoe: 0xF2F2F2, sole: 0xE8478F, accent: 0xF2B33A, eye: 0x7A3E14, pupil: 0x140c08, mouth: 0x3a2018 },
  hair: 'none', topStyle: 'jacket',
  face: { bigEyes: true, lids: 0.0, noBrows: true, smile: 0.8, jaw: 1.0 },
  fxColor: 0xF2B33A, extras: voExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
