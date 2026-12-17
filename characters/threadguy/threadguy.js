// Threadguy (@notthreadguy): original vinyl-toy caricature inspired by the PFP vibe: tousled, voluminous light-brown hair,
// a brown mustache, light stubble, a grey suit jacket over a white shirt with a dark tie.
// Special: Hot Take (throws a crumpled paper ball). Ultimate: Thread Drop -> "RATIOED!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function threadguyExtras(K) {
  const { mat, mesh, nodes, sph, R } = K, h = nodes.head, hn = nodes.hair;
  const hair = mat(0x8A6A45, { roughness: 0.62, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const hairHi = mat(0xA3815A, { roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  // extra tousled volume on top of the wavy hair: a few soft lifted tufts (kept behind the hairline)
  for (const [x, y, z, r, rz, m] of [[-0.12, 0.56, -0.02, 0.17, 0.3, hairHi], [0.14, 0.58, -0.08, 0.16, -0.25, hair], [-0.02, 0.5, -0.3, 0.18, 0, hairHi], [0.3, 0.5, -0.18, 0.15, -0.4, hair]])
    mesh(sph(r, 18, 12), m, hn, [x, y, z], [0, 0, rz], [1.2, 0.85, 1.1]);
  // light stubble along the jaw is set via face.stubble in the spec
  // suit: small pocket square accent on the left breast
  mesh(new THREE.BoxGeometry(0.06, 0.035, 0.012), mat(0xE8E4DC, { roughness: 0.6 }), nodes.spine, [0.19, 0.46, 0.27], [0, 0, 0.1]);
}
const IMP = 1.75, DUR = 3.1;
// Thread Drop: adjusts his tie and leans in -> types furiously in the air -> points forward as a wall of reply posts slams the target at IMP
function finisherPose(t, L, { S }) {
  const tie = L([[0, 0], [0.25, 1], [0.5, 1], [0.62, 0]]);
  const type = L([[0.6, 0], [0.75, 1], [1.25, 1], [1.38, 0]]);
  const point = L([[1.34, 0], [1.55, 1], [IMP + 0.1, 1.1], [IMP + 0.5, 0.6], [DUR - 0.2, 0.3], [DUR, 0]]);
  const lean = L([[0, 0], [0.3, 0.6], [1.3, 0.6], [1.55, 1], [IMP + 0.3, 1], [DUR - 0.3, 0.4], [DUR, 0]]);
  const tap = type * S(t * 26);
  return {
    root: { p: [0, 0.14, 0], r: [0, 0.25 * lean - 0.3 * point, 0], s: [1, 1, 1] },
    spine: { r: [-0.12 * tie + 0.12 * type + 0.28 * point, -0.2 * point, 0] },
    head: { r: [0.22 * tie + 0.1 * type - 0.08 * point, -0.15 * point, 0.06 * tie] },
    jaw: { r: [0.15 * type + 0.25 * point, 0, 0] },
    armL: { r: [-1.9 * tie * (1 - type) - 1.25 * type - 0.3 * point, 0, 0.5 * tie + 0.55 * type] },
    armR: { r: [-1.9 * tie * (1 - type) - 1.25 * type - 1.55 * point + 0.12 * tap, 0, -0.5 * tie - 0.55 * type - 0.12 * tap - 0.1 * point] },
    legL: { r: [-0.15 * lean, 0, 0.08] }, legR: { r: [0.12 * lean, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, canvasTex, S, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  // floating reply-post cards stacking into a thread
  const cardTex = (n) => canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#f4f1ea'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 18); g.fill(); g.strokeStyle = '#2b2620'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#8A6A45'; g.beginPath(); g.arc(38, 40, 20, 0, TAU); g.fill();
    g.fillStyle = '#b9b2a6'; g.fillRect(70, 28, 140, 12); g.fillRect(70, 50, 100, 12);
    g.fillStyle = '#5a5248'; g.fillRect(26, 82, 200 - n * 14, 12); g.fillRect(26, 102, 150 - n * 10, 10);
  });
  const cards = [];
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.65), new THREE.MeshBasicMaterial({ map: cardTex(i), transparent: true, side: THREE.DoubleSide })); group.add(m); cards.push(m); }
  const link = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 6), add(0xC9A36A, 0.8)); group.add(link);
  // impact: ratio burst (down-vote arrows raining) + ring
  const arrowGeo = new THREE.ConeGeometry(0.16, 0.4, 4);
  const arrows = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(arrowGeo, add(i % 2 ? 0xE0483C : 0xC9A36A, 1)); m.rotation.x = Math.PI; m.userData = { a: (i / 14) * TAU, s: 0.6 + ((i * 31) % 9) / 10 }; group.add(m); arrows.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0xE0483C, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0xE8B070, 0, 18, 1.4); group.add(light);
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale, dir = Math.sign(tg.x - b.x) || F.fx || 1;
    const after = ft - IMP;
    cards.forEach((m, i) => {
      const u = ease(win(ft, 0.55 + i * 0.09, 0.8 + i * 0.09)), fly = ease(win(ft, 1.38 + i * 0.02, IMP));
      const sx = b.x + dir * (0.9 + (i % 2) * 0.25) * sc, sy = b.y + (2.6 - i * 0.22) * sc;
      const stack = { x: tg.x - dir * 0.2 * i * 0.0, y: tg.y + (1.2 + (3 - i) * 0.05) * sc };
      m.visible = u > 0 && ft < IMP + 0.12;
      m.position.set(sx + (tg.x - sx) * fly, sy + (stack.y - sy) * fly, b.z + 0.6 + i * 0.03);
      m.scale.setScalar(sc * u * (1 + 0.6 * fly)); m.rotation.y = (1 - fly) * 0.3 * dir; m.material.opacity = 1 - win(ft, IMP, IMP + 0.12);
    });
    link.visible = false;
    arrows.forEach((m) => { const u = after / 0.7; m.visible = u > 0 && u < 1; if (m.visible) { const d = (0.4 + 2.6 * u) * m.userData.s * sc; m.position.set(tg.x + Math.cos(m.userData.a) * d, tg.y + (2.2 - 2.6 * u * u) * m.userData.s * sc + 0.6 * sc, tg.z + Math.sin(m.userData.a) * d * 0.5); m.material.opacity = 1 - u; } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 10 * win(ft, 0.5, 1.3) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.32 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'threadguy', name: 'Threadguy', handle: '@notthreadguy', seed: 63, finisherName: 'Thread Drop', impact: IMP, duration: DUR, swagger: 1.0,
  colors: { skin: 0xEBC4A4, hair: 0x8A6A45, brow: 0x5E452C, top: 0x6E727C, pants: 0x5C606A, shoe: 0x2A2420, sole: 0x1a1714, accent: 0xC9A36A, pupil: 0x3a4a3a, mouth: 0x6a2a2a },
  hair: 'wavy', topStyle: 'suit', shirt: 0xF4F2EC, tie: 0x2A2624,
  face: { lids: 0.5, lidTilt: 0.04, mustache: 1.2, facialColor: 0x6B4E32, stubble: true, smile: 0, smirk: 0.1, jaw: 1.04, nose: 1.05, browW: 1.05 },
  fxColor: 0xC9A36A, extras: threadguyExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
