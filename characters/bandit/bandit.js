// Bandit (@banditxbt): original vinyl-toy caricature inspired by the PFP vibe: a pale anime-style chibi with big glossy
// black eyes, soft light-brown hair with a jagged fringe, chunky black over-ear headphones with silver rings and a blue
// accent, a white shirt with a small tie under a cream sweater vest with a maroon V-neck trim, and a tiny lapel pin.
// Special: Vibe Check (throws a glowing music note). Ultimate: Inner Monologue -> "TRANSCENDED!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function banditExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, hn = nodes.hair, sp = nodes.spine;
  const hair = mat(0xA8745A, { roughness: 0.6, clearcoat: 0.25 }), hairHi = mat(0xB9856A, { roughness: 0.6, clearcoat: 0.25 });
  // soft hair cap covering the crown and back, with a jagged fringe of pointed bangs hanging over the forehead
  // v3.16.0: hair cap + a jagged fringe that follows the cap surface (each strand lies along a meridian, tip pointing down),
  // so the bangs read as one clean, connected hairline instead of floating shards; thin arched brows sit just under the tips
  const capRot = -0.68, capC = [0, 0.03, -0.05];
  mesh(new THREE.SphereGeometry(0.53, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, hn, capC, [capRot, 0, 0], [1.0, 1.04, 1.0], 0.025);
  const capF = new THREE.Group(); capF.position.set(...capC); capF.rotation.x = capRot; capF.scale.set(1.0, 1.04, 1.0); hn.add(capF);
  for (let i = 0; i < 13; i++) { const az = -1.2 + i * 0.2, L = 0.17 + 0.05 * ((i * 5) % 3) / 2;
    const st = new THREE.Group(); st.rotation.set(0, az, 0, 'YXZ'); capF.add(st);
    const el = new THREE.Group(); el.rotation.x = -(0.07 - 0.008 * ((i * 3) % 4)); st.add(el); // local +Z -> surface point at that elevation
    mesh(new THREE.ConeGeometry(0.068, L, 8), i % 2 ? hairHi : hair, el, [0, 0, 0.528], [0, 0, Math.PI], [1, 1, 0.42], 0.03);
  }
  const browM = mat(0x5A4036, { roughness: 0.6 });
  for (const sx of [1, -1]) K.tube([[sx * 0.1, 0.8, 0.397], [sx * 0.18, 0.818, 0.372], [sx * 0.27, 0.806, 0.325], [sx * 0.33, 0.775, 0.28]], 0.012, browM, h, 16);
  for (const sx of [1, -1]) mesh(sph(0.14, 16, 12), hair, hn, [sx * 0.47, 0.02, 0.02], [0, 0, 0], [0.6, 1.3, 1.0]); // side locks by the ears
  // chunky over-ear headphones: band over the top with a pale stripe, round cups with silver rings and a blue accent
  const blk = mat(0x1A1A20, { roughness: 0.4, clearcoat: 0.5 }), silver = mat(0xC9CED6, { roughness: 0.25, metalness: 0.6 }), blue = mat(0x3E6FD8, { roughness: 0.35 });
  mesh(new THREE.TorusGeometry(0.56, 0.045, 10, 40, Math.PI), blk, h, [0, 0.52, -0.02], [0, 0, 0], [1, 1.02, 1], 0.03);
  mesh(new THREE.TorusGeometry(0.565, 0.02, 8, 40, Math.PI * 0.42), mat(0xE8E4DC, { roughness: 0.5 }), h, [0, 0.52, -0.02], [0, 0, Math.PI * 0.42], [1, 1.02, 1]);
  for (const sx of [1, -1]) {
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 28), blk, h, [sx * 0.55, 0.46, 0.0], [0, 0, Math.PI / 2], [1, 1, 1], 0.04);
    mesh(new THREE.TorusGeometry(0.11, 0.025, 10, 28), silver, h, [sx * 0.605, 0.46, 0.0], [0, Math.PI / 2, 0]);
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 20), silver, h, [sx * 0.61, 0.46, 0.0], [0, 0, Math.PI / 2]);
    mesh(new THREE.BoxGeometry(0.02, 0.05, 0.06), blue, h, [sx * 0.6, 0.6, 0.02]);
  }
  // headphone cable dropping from the left cup
  // tiny lapel pin on the vest
  mesh(sph(0.028, 12, 8), mat(0x2A2A30, { roughness: 0.4 }), sp, [0.17, 0.3, 0.27], [0, 0, 0], [1, 1, 0.5]);
  mesh(sph(0.014, 10, 8), mat(0xD8C27A, { roughness: 0.3, metalness: 0.5 }), sp, [0.17, 0.3, 0.285], [0, 0, 0], [1, 1, 0.4]);
}
const IMP = 1.8, DUR = 3.2;
// Inner Monologue: closes his eyes and cups the headphones -> thought bubbles spiral up -> opens his eyes as a burst of glowing ideas (stars and notes) pops on the target at IMP
function finisherPose(t, L, { S }) {
  const listen = L([[0, 0], [0.3, 1], [1.25, 1], [1.4, 0]]);
  const open = L([[1.38, 0], [1.58, 1], [IMP + 0.1, 1.1], [IMP + 0.5, 0.5], [DUR - 0.25, 0.2], [DUR, 0]]);
  const bob = listen * S(t * 6);
  return {
    root: { p: [0, 0.14 + 0.02 * Math.abs(bob), 0], r: [0, 0.1 * listen - 0.2 * open, 0.04 * bob], s: [1, 1, 1] },
    spine: { r: [0.08 * listen - 0.1 * open, 0, 0] },
    head: { r: [0.12 * listen - 0.2 * open, 0.1 * bob, 0.08 * bob] },
    jaw: { r: [0.05 * listen + 0.2 * open, 0, 0] },
    armL: { r: [-2.3 * listen - 2.2 * open, 0, 0.9 * listen + 1.2 * open] },
    armR: { r: [-2.3 * listen - 1.4 * open, 0, -0.9 * listen - 0.5 * open] },
    legL: { r: [0, 0, 0.06] }, legR: { r: [0, 0, -0.06] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const bubM = new THREE.MeshPhysicalMaterial({ color: 0xF2EEFF, roughness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 });
  const bubbles = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 + i * 0.035, 16, 12), bubM); group.add(m); bubbles.push(m); }
  const starGeo = new THREE.OctahedronGeometry(0.13, 0);
  const stars = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(starGeo, add([0xC9A6FF, 0x8FD8FF, 0xFFE08A][i % 3], 1)); m.userData = { a: (i / 16) * TAU, s: 0.6 + ((i * 29) % 9) / 10 }; group.add(m); stars.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0xC9A6FF, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0xC9A6FF, 0, 18, 1.4); group.add(light);
  const hp = new THREE.Vector3();
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    const after = ft - IMP;
    character.nodes.head.getWorldPosition(hp);
    bubbles.forEach((m, i) => { const u = win(ft, 0.3 + i * 0.1, 1.45); m.visible = u > 0 && u < 1; if (m.visible) { const a = u * 5 + i; m.position.set(hp.x + Math.cos(a) * 0.25 * sc, hp.y + (0.55 + u * 1.6) * sc, hp.z + Math.sin(a) * 0.2 * sc); m.scale.setScalar(sc * Math.sin(u * Math.PI)); } });
    stars.forEach((m) => { const u = after / 0.75; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.3 + 3.0 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (1.2 + 2.2 * u * (1 - u) * 2) * m.userData.s * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.rotation.z = u * 6; m.material.opacity = 1 - u; } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.4, 1.4) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.3 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'bandit', name: 'Bandit', handle: '@banditxbt', seed: 19, finisherName: 'Inner Monologue', impact: IMP, duration: DUR, swagger: 0.8,
  colors: { skin: 0xF1EBDD, hair: 0xA8745A, brow: 0x3A2E2A, top: 0xEDE6D2, pants: 0x3A3D4A, shoe: 0x2A2622, sole: 0xE8E4DC, accent: 0xC9A6FF, pupil: 0x0c0c10, mouth: 0x8a4a4a },
  hair: 'none', topStyle: 'vest', shirt: 0xF8F8F6, tie: 0x6A5A8A, trim: 0x6E1F2E,
  face: { bigEyes: true, lids: 0.0, smile: 0.45, noBrows: true },
  fxColor: 0xC9A6FF, extras: banditExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
