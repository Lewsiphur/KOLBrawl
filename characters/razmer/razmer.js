// Razmer (@rasmr_eth): original vinyl-toy caricature inspired by the PFP vibe: short dark tousled hair, thick dark brows,
// light stubble, a charcoal henley with a buttoned placket, a silver chain bracelet, holding a glass of red wine.
// Special: Cork Pop (fires a flying cork). Ultimate: Vintage Reserve -> "CHEERS!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function razmerExtras(K) {
  const { mat, mesh, nodes, sph } = K, hn = nodes.hair;
  const hair = mat(0x1d1714, { roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.5 });
  const hairHi = mat(0x2c231e, { roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.5 });
  // short tousled dark hair: soft lifted tufts on top, kept behind the hairline
  for (const [x, y, z, r, rz, m] of [[-0.14, 0.5, 0.1, 0.15, 0.3, hairHi], [0.1, 0.52, 0.06, 0.15, -0.2, hair], [0.28, 0.44, -0.02, 0.13, -0.4, hairHi], [-0.32, 0.42, -0.02, 0.13, 0.4, hair]])
    mesh(sph(r, 16, 12), m, hn, [x, y, z], [0, 0, rz], [1.2, 0.8, 1.0]);
  // silver chain bracelet on the left wrist (armL)
  const silver = mat(0xC8CCD4, { roughness: 0.25, metalness: 0.8, clearcoat: 0.6 });
  mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 24), silver, nodes.armL, [0, -0.37, 0.01], [Math.PI / 2, 0, 0]);
  // v3.16.0: wine glass gripped by the stem inside the right fist (stem runs through the fist, bowl sits just above the knuckles)
  const glass = new THREE.Group(); glass.name = 'wineGlass'; glass.position.set(0, -0.15, 0.06); glass.rotation.set(-0.05, 0, 0.32); nodes.handR.add(glass);
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xE8F0F4, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.38, clearcoat: 1, side: THREE.DoubleSide });
  const wine = mat(0x5A0E1C, { roughness: 0.15, clearcoat: 1 });
  const stemM = new THREE.MeshPhysicalMaterial({ color: 0xE8F0F4, roughness: 0.05, transparent: true, opacity: 0.55, clearcoat: 1 });
  mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.018, 24), stemM, glass, [0, 0.0, 0]);
  mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.2, 10), stemM, glass, [0, 0.1, 0]);
  mesh(new THREE.SphereGeometry(0.15, 28, 18, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), clear, glass, [0, 0.33, 0], [0, 0, 0], [1, 1.15, 1]);
  mesh(new THREE.SphereGeometry(0.135, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), wine, glass, [0, 0.36, 0], [0, 0, 0], [1, 0.9, 1]);
  mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.005, 24), wine, glass, [0, 0.362, 0]);
  // fingers curled around the stem + thumb on top, so the grip reads clearly
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.03, 0.022, 8, 16, Math.PI * 1.25), K.M.skin, glass, [0, 0.075 + i * 0.04, 0], [Math.PI / 2, 0, -Math.PI * 0.12]);
  mesh(K.cap(0.022, 0.05, 6, 10), K.M.skin, glass, [0.03, 0.17, 0.025], [0.2, 0, -0.6]);
}
const IMP = 1.75, DUR = 3.1;
// Vintage Reserve: swirls the glass and sniffs -> raises it in a toast -> tips it as a giant wave of red wine crashes onto the target at IMP
function finisherPose(t, L, { S }) {
  const swirl = L([[0, 0], [0.2, 1], [0.75, 1], [0.88, 0]]);
  const toast = L([[0.85, 0], [1.1, 1], [1.35, 1], [1.48, 0]]);
  const pour = L([[1.45, 0], [1.65, 1], [IMP + 0.1, 1], [IMP + 0.5, 0.5], [DUR - 0.25, 0.3], [DUR, 0]]);
  const sw = swirl * S(t * 12);
  return {
    root: { p: [0, 0.14, 0], r: [0, -0.2 * swirl + 0.3 * pour, 0.04 * sw], s: [1, 1, 1] },
    spine: { r: [-0.1 * swirl - 0.12 * toast + 0.25 * pour, 0.15 * swirl - 0.2 * pour, 0] },
    head: { r: [0.18 * swirl - 0.25 * toast + 0.05 * pour, -0.2 * swirl, 0.08 * sw] },
    jaw: { r: [0.1 * toast + 0.2 * pour, 0, 0] },
    armL: { r: [-0.3 * toast, 0, 0.3 + 0.3 * toast] },
    armR: { r: [-1.3 * swirl - 2.4 * toast - 1.7 * pour, 0.3 * sw, -0.3 * swirl - 0.2 * toast - 0.5 * pour] },
    legL: { r: [-0.1 * pour, 0, 0.08] }, legR: { r: [0.1 * pour, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const wineM = new THREE.MeshPhysicalMaterial({ color: 0x6E1024, roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.9 });
  // swirl ring around the glass during the windup
  const swirlRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 8, 48), add(0xB3233C, 0.7)); group.add(swirlRing);
  // giant wine wave: a curling arc of wine travelling to the target
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.42, 14, 48, Math.PI * 1.05), wineM); group.add(wave);
  const crest = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.16, 10, 48, Math.PI * 1.05), add(0xC8405A, 0.5)); group.add(crest);
  const drops = []; const dropGeo = new THREE.SphereGeometry(0.11, 10, 8);
  for (let i = 0; i < 22; i++) { const m = new THREE.Mesh(dropGeo, wineM); m.userData = { a: (i / 22) * TAU, s: 0.6 + ((i * 29) % 9) / 10, v: 0.6 + ((i * 13) % 7) / 7 }; group.add(m); drops.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xE8A0B0 : 0x8E1830, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0xC0304A, 0, 18, 1.4); group.add(light);
  const hp = new THREE.Vector3();
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale, dir = Math.sign(tg.x - b.x) || F.fx || 1;
    const after = ft - IMP;
    character.nodes.handR.getWorldPosition(hp);
    const sw = win(ft, 0.1, 0.85); swirlRing.visible = sw > 0 && sw < 1;
    if (swirlRing.visible) { swirlRing.position.set(hp.x, hp.y + 0.35 * sc, hp.z); swirlRing.rotation.set(Math.PI / 2, 0, ft * 10); swirlRing.scale.setScalar(sc * (0.6 + 0.4 * Math.sin(sw * Math.PI))); swirlRing.material.opacity = 0.7 * Math.sin(sw * Math.PI); }
    // wave grows from above the glass (1.35-1.6), arcs over and crashes on the target at IMP
    const grow = ease(win(ft, 1.35, 1.6)), fly = ease(win(ft, 1.5, IMP)), fade = win(ft, IMP + 0.05, IMP + 0.45);
    const wv = grow > 0 && fade < 1; wave.visible = crest.visible = wv;
    if (wv) {
      const x0 = hp.x, y0 = hp.y + 0.6 * sc;
      const x = x0 + (tg.x - x0) * fly, y = y0 + (tg.y + 1.2 * sc - y0) * fly + 2.2 * sc * fly * (1 - fly);
      for (const m of [wave, crest]) { m.position.set(x, y, tg.z * fly + hp.z * (1 - fly)); m.scale.setScalar(sc * grow * (1 - 0.5 * fade)); m.rotation.set(0, dir > 0 ? 0 : Math.PI, dir * (0.6 - 2.2 * fly)); }
      wave.material.opacity = 0.9 * (1 - fade); crest.material.opacity = 0.5 * (1 - fade);
    }
    drops.forEach((m) => { const u = after / 0.8; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.3 + 2.8 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (2.4 * u * (1 - u) * 2.2 * m.userData.v + 0.2) * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.scale.setScalar(sc * (1 - 0.5 * u)); } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.2, 1.3) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.32 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'razmer', name: 'Razmer', handle: '@rasmr_eth', seed: 47, finisherName: 'Vintage Reserve', impact: IMP, duration: DUR, swagger: 1.0,
  colors: { skin: 0xDDAE8C, hair: 0x1d1714, brow: 0x1a1410, top: 0x3E4146, pants: 0x23252B, shoe: 0xF0F0F0, sole: 0xCFCFD6, accent: 0x8E1830, pupil: 0x3a2618, mouth: 0x6a2a2a },
  hair: 'crop', topStyle: 'henley',
  face: { lids: 0.3, stubble: true, smile: 0, smirk: 0.15, jaw: 1.08, nose: 1.1, browW: 1.3, browTilt: -0.05 },
  fxColor: 0x8E1830, extras: razmerExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
