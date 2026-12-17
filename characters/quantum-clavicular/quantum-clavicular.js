// Quantum Clavicular: 100% original parody persona (no X handle, no real likeness, no logos): a quantum-computing
// know-it-all who claims to know Satoshi, with a looksmaxxing-parody look: exaggerated chiseled jaw and cheekbones,
// smug half-lidded mewing expression, sleek platinum side-swept hair, a sharp white futuristic lab coat over a black
// techwear turtleneck, glowing cyan/violet qubit accents and a small orbiting qubit halo.
// Special: Qubit Flick (throws a glowing qubit orb). Ultimate: Quantum Supremacy -> "DECOHERED!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function qcExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, hn = nodes.hair, sp = nodes.spine;
  const skin = K.M.skin;
  // exaggerated chiseled cheekbones + square jaw corners
  for (const sx of [1, -1]) {
    mesh(sph(0.13, 16, 12), skin, h, [sx * 0.36, 0.44, 0.3], [0, sx * 0.6, sx * 0.3], [1.0, 0.45, 0.6]);
    mesh(sph(0.1, 14, 10), skin, h, [sx * 0.27, 0.16, 0.32], [0, sx * 0.3, 0], [0.9, 0.7, 0.8]);
  }
  mesh(sph(0.14, 16, 12), skin, h, [0, 0.1, 0.36], [0, 0, 0], [1.5, 0.55, 0.8]); // squared chin
  // sleek platinum hair: smooth swept shell with a side part ridge
  const hair = mat(0xE6DCC0, { roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }), hairDk = mat(0xCFC2A0, { roughness: 0.4, clearcoat: 0.7 });
  mesh(new THREE.SphereGeometry(0.525, 44, 22, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, hn, [0, 0.03, -0.04], [-0.42, 0, 0], [1.0, 1.05, 1.0], 0.025);
  mesh(sph(0.3, 24, 16), hair, hn, [-0.08, 0.36, 0.08], [-0.35, 0.25, 0.18], [1.45, 0.5, 1.25]);
  mesh(sph(0.22, 20, 14), hairDk, hn, [0.2, 0.33, 0.22], [-0.4, -0.3, -0.3], [1.2, 0.35, 1.0]);
  for (const sx of [1, -1]) mesh(sph(0.12, 14, 10), hair, hn, [sx * 0.47, 0.06, -0.02], [0, 0, 0], [0.5, 1.1, 0.9]);
  // lab coat: tall collar, glowing cyan piping down the front, violet qubit dots
  const cyan = new THREE.MeshStandardMaterial({ color: 0x39E6FF, emissive: 0x18B8E0, emissiveIntensity: 1.2, roughness: 0.3 });
  const violet = new THREE.MeshStandardMaterial({ color: 0x9A6BFF, emissive: 0x6A3FE0, emissiveIntensity: 1.1, roughness: 0.3 });
  for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.09, 0.2, 0.04), mat(0xF4F6FA, { roughness: 0.5 }), sp, [sx * 0.13, 0.66, 0.12], [-0.3, 0, sx * 0.35]);
  mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.12, 20), mat(0x14141A, { roughness: 0.6 }), sp, [0, 0.68, 0.0]); // black turtleneck
  for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.018, 0.46, 0.012), cyan, sp, [sx * 0.2, 0.36, 0.262], [0, 0, sx * 0.08]);
  for (let i = 0; i < 3; i++) { const q = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), i === 1 ? violet : cyan); q.position.set(-0.2, 0.52 - i * 0.13, 0.27); sp.add(q); }
  // small holographic qubit hovering beside the head: sphere with orbit rings
  const holo = new THREE.Group(); holo.position.set(0.72, 0.95, 0.1); h.add(holo);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), cyan); holo.add(core);
  const ringM = new THREE.MeshBasicMaterial({ color: 0xB79BFF, transparent: true, opacity: 0.85 });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 32), ringM); r1.rotation.x = 1.1; holo.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 32), ringM); r2.rotation.set(1.1, 1.2, 0); holo.add(r2);
}
const IMP = 1.85, DUR = 3.3;
// Quantum Supremacy: slicks his hair back smugly -> holographic qubits orbit him as he poses -> snaps his fingers; a collapsing superposition burst hits the target at IMP
function finisherPose(t, L, { S }) {
  const slick = L([[0, 0], [0.3, 1], [0.62, 1], [0.75, 0]]);
  const pose = L([[0.72, 0], [1.05, 1], [1.38, 1], [1.5, 0]]);
  const snap = L([[1.46, 0], [1.62, 0.4], [IMP, 1], [IMP + 0.4, 1], [DUR - 0.25, 0.4], [DUR, 0]]);
  return {
    root: { p: [0, 0.14, 0], r: [0, 0.35 * pose - 0.3 * snap, 0], s: [1, 1, 1] },
    spine: { r: [-0.18 * slick - 0.22 * pose + 0.15 * snap, -0.3 * pose, 0] },
    head: { r: [-0.25 * slick - 0.12 * pose, 0.2 * pose - 0.15 * snap, 0.1 * slick] },
    jaw: { r: [0.05 * pose + 0.1 * snap, 0, 0] },
    armL: { r: [-2.2 * slick * (1 - pose) - 0.6 * pose - 0.4 * snap, 0, 0.3 * slick + 1.0 * pose] },
    armR: { r: [-2.2 * slick * (1 - pose) - 1.3 * pose - 1.6 * snap, 0, -0.3 * slick - 0.5 * pose - 0.2 * snap] },
    legL: { r: [-0.1 * pose, 0, 0.1 * pose] }, legR: { r: [0.1 * pose, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const cyan = new THREE.MeshStandardMaterial({ color: 0x39E6FF, emissive: 0x18B8E0, emissiveIntensity: 1.2, roughness: 0.3, transparent: true });
  const violet = new THREE.MeshStandardMaterial({ color: 0x9A6BFF, emissive: 0x6A3FE0, emissiveIntensity: 1.1, roughness: 0.3, transparent: true });
  const qubits = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), i % 2 ? violet : cyan); group.add(m); qubits.push(m); }
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.02, 6, 64), add(0x39E6FF, 0.7)); group.add(orbitRing);
  // superposition shells collapsing onto the target
  const shells = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), add(i === 1 ? 0xB79BFF : 0x39E6FF, 0.35)); group.add(m); return m; });
  const burst = []; const bg = new THREE.OctahedronGeometry(0.1, 0); for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(bg, add(i % 2 ? 0x9A6BFF : 0x39E6FF, 1)); m.userData = { a: (i / 18) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(m); burst.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0x9A6BFF, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0x6FD8FF, 0, 18, 1.4); group.add(light);
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    const after = ft - IMP;
    const ob = win(ft, 0.35, 1.5); orbitRing.visible = ob > 0 && ob < 1;
    if (orbitRing.visible) { orbitRing.position.set(b.x, b.y + 1.4 * sc, b.z); orbitRing.rotation.set(Math.PI / 2 - 0.3, 0, ft); orbitRing.scale.setScalar(sc * Math.sin(ob * Math.PI)); }
    qubits.forEach((m, i) => {
      const fly = ease(win(ft, 1.45, IMP)), fade = win(ft, IMP, IMP + 0.15);
      m.visible = ob > 0 && fade < 1;
      if (m.visible) { const a = ft * 3.5 + (i / 8) * TAU; const ox = b.x + Math.cos(a) * 1.25 * sc, oy = b.y + (1.4 + 0.25 * Math.sin(a * 2)) * sc, oz = Math.sin(a) * 1.25 * sc;
        m.position.set(ox + (tg.x - ox) * fly, oy + (tg.y + 1.1 * sc - oy) * fly, oz + (tg.z - oz) * fly); m.scale.setScalar(sc * Math.min(1, ob * 3) * (1 - fade)); }
    });
    shells.forEach((m, i) => { const u = win(ft, 1.3 + i * 0.08, IMP + 0.05); m.visible = u > 0 && after < 0.08; if (m.visible) { m.position.set(tg.x, tg.y + 1.1 * sc, tg.z); m.scale.setScalar(sc * (2.4 - 2.0 * ease(u)) * (1 + 0.15 * i)); m.material.opacity = 0.35 * Math.sin(Math.min(1, u) * Math.PI); } });
    burst.forEach((m) => { const u = after / 0.75; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.3 + 3.0 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (1.1 + 2.0 * u * (1 - u) * 2) * m.userData.s * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.rotation.y = u * 6; m.material.opacity = 1 - u; } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.4, 1.4) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.32 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'quantum-clavicular', name: 'Quantum Clavicular', handle: '', seed: 101, finisherName: 'Quantum Supremacy', impact: IMP, duration: DUR, swagger: 1.5,
  colors: { skin: 0xE8BE9C, hair: 0xE6DCC0, brow: 0xB8A67E, top: 0xEEF1F6, pants: 0x1E1F28, shoe: 0xF4F6FA, sole: 0x39E6FF, accent: 0x39E6FF, pupil: 0x2E6FA8, mouth: 0x8a4a4a },
  hair: 'none', topStyle: 'jacket',
  face: { lids: 0.72, lidTilt: -0.1, smile: 0, smirk: 0.35, jaw: 1.2, chin: true, nose: 0.95, browTilt: -0.18, browW: 1.0 },
  fxColor: 0x39E6FF, extras: qcExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
