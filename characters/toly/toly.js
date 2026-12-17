// Toly (@toly): original vinyl-toy caricature inspired by the PFP vibe: black dad hat with BP26, yellow bandana mask over nose/mouth,
// messy dark hair with violet fringe, purple eyes, black techwear jacket with an open collar. No logos, no "S" mark, no text.
// Special: Tx Burst (three tiny transaction blocks). Ultimate: Proof of History -> "FINALIZED!" (purple/teal, no logos).
import * as THREE from 'three';
import { makeToyFighter, canvasTex } from '../common/toy.js';

function tolyExtras(K) {
  const { mat, mesh, nodes, R } = K, h = nodes.head;
  const hair = mat(0x17141f, { roughness: 0.55, clearcoat: 0.3 }), violet = mat(0x5b3a86, { roughness: 0.55, clearcoat: 0.3 });
  const yellow = mat(0xF7C62A, { roughness: 0.6, clearcoat: 0.2 }), yellowDk = mat(0xD39A14, { roughness: 0.65 });
  const hat = mat(0x141418, { roughness: 0.6, clearcoat: 0.25 });
  const hn = nodes.hair;
  // messy hair: back + side tufts under the hat brim, violet fringe spikes on the forehead
  mesh(new THREE.SphereGeometry(0.515, 36, 16, Math.PI * 1.12, Math.PI * 0.76, 0, Math.PI * 0.72), hair, hn, [0, 0.0, -0.04], [0, 0, 0], [1.02, 1.06, 1.0], 0.025);
  for (const [x, m, l] of [[-0.3, violet, 0.3], [-0.16, hair, 0.26], [-0.02, violet, 0.32], [0.12, hair, 0.24], [0.26, violet, 0.3]]) mesh(new THREE.ConeGeometry(0.065, l * 0.55, 7), m, hn, [x * 0.95, 0.19 - l * 0.22, 0.455], [2.85, 0, -x * 1.6], [1, 1, 0.55]); // fringe tucked under the brim
  for (const sx of [1, -1]) { mesh(new THREE.SphereGeometry(0.13, 14, 10), hair, hn, [sx * 0.5, 0.05, -0.08], [0, 0, 0], [0.7, 1.4, 1]); mesh(new THREE.ConeGeometry(0.08, 0.3, 7), hair, hn, [sx * 0.52, -0.14, 0.02], [0, 0, sx * 0.35]); }
  // black dad hat / sports cap: rounded crown, thick curved front brim worn forward (eyes visible, brows tucked under), big "BP26" on the left side panel
  const hg = new THREE.Group(); hg.rotation.set(-0.12, 0, 0.04); hg.position.set(0, 0.1, -0.04); h.add(hg);
  // crown dips just past its equator so it hugs the forehead down to the brim (no skin gap above the brim)
  mesh(new THREE.SphereGeometry(0.55, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.57), hat, hg, [0, 0.62, 0.03], [0, 0, 0], [1.02, 0.82, 1.06], 0.025); // sweatband rim so the crown reads as a cap edge
  mesh(new THREE.SphereGeometry(0.045, 12, 8), hat, hg, [0, 1.07, 0.03]);
  // brim: extruded half-ellipse with real thickness + bevel, bent across (dad-hat arch) and drooping toward the tip
  const shp = new THREE.Shape(); shp.moveTo(-0.5, 0);
  for (let i = 0; i <= 32; i++) { const a2 = Math.PI - (i / 32) * Math.PI; shp.lineTo(Math.cos(a2) * 0.5, Math.sin(a2) * 0.52); }
  shp.lineTo(-0.5, 0);
  const bg = new THREE.ExtrudeGeometry(shp, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3, curveSegments: 32 });
  bg.rotateX(Math.PI / 2); // shape Y -> +Z (forward), extrude depth -> -Y
  { const pos = bg.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
      const xn = x / 0.5, zn = Math.max(0, z / 0.52); pos.setY(i, y - 0.13 * xn * xn - 0.1 * zn * zn - 0.05 * xn * xn * zn); } bg.computeVertexNormals(); }
  mesh(bg, hat, hg, [0, 0.68, 0.3], [0.1, 0, 0], [1.04, 1, 1.15], 0.03);
  // panel seams + button stitch line
  for (let i = 0; i < 6; i++) { const a2 = (i / 6) * Math.PI * 2; mesh(new THREE.TorusGeometry(0.552, 0.006, 6, 30, Math.PI * 0.5), mat(0x2a2a34), hg, [0, 0.62, 0.03], [0, a2, 0], [1.02, 0.82, 1.06]); }
  // "BP26" decal conforming to the crown's left side panel (+X), large enough to read in the hero
  const txt = canvasTex(512, 192, (g) => { g.clearRect(0, 0, 512, 192); g.fillStyle = '#e4e8f2'; g.font = 'italic 900 150px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BP26', 256, 104); });
  const dg = new THREE.PlaneGeometry(0.5, 0.19, 24, 8);
  { const pos = dg.attributes.position, cy = 0.62, ry = 0.55 * 0.82, rr = 0.55;
    for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), py = pos.getY(i); const y = 0.76 + py, z = 0.25 - px;
      const k = 1 - ((y - cy) / ry) ** 2 - ((z - 0.03) / (rr * 1.06)) ** 2; const x = rr * 1.02 * Math.sqrt(Math.max(0.02, k)) + 0.006; pos.setXYZ(i, x, y, z); } dg.computeVertexNormals(); }
  const side = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: txt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); side.renderOrder = 2; hg.add(side);
  // yellow bandana mask: wrapped fabric covering nose/mouth, pointed drape down the neck
  mesh(new THREE.SphereGeometry(0.53, 40, 16, Math.PI * 0.5 - 1.35, 2.7, Math.PI * 0.55, Math.PI * 0.3), yellow, h, [0, 0.5, 0.01], [0, 0, 0], [1.0, 1.06, 0.98], 0.03);
  mesh(new THREE.SphereGeometry(0.37, 32, 14, Math.PI * 0.5 - 1.3, 2.6, Math.PI * 0.38, Math.PI * 0.5), yellow, h, [0, 0.27, 0.13], [0.2, 0, 0], [1.05, 0.82, 1.02]);
  mesh(new THREE.SphereGeometry(0.2, 20, 12), yellow, h, [0, 0.06, 0.3], [0.3, 0, 0], [1.5, 0.6, 0.9]);
  mesh(new THREE.ConeGeometry(0.26, 0.62, 4), yellow, h, [0, -0.25, 0.2], [Math.PI, Math.PI / 4, 0], [1, 1, 0.7], 0.04);
  // fold creases
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.535, 0.012, 6, 40, 2.4), yellowDk, h, [0, 0.42 - i * 0.1, 0.02], [Math.PI / 2 + 0.18 + i * 0.04, 0, -Math.PI / 2 - 1.2], [1, 0.98, 1]);
  // bandana knot + tail at the back
  mesh(new THREE.SphereGeometry(0.08, 12, 10), yellow, h, [0, 0.3, -0.5], [0, 0, 0], [1, 0.8, 1]);
  mesh(new THREE.ConeGeometry(0.06, 0.3, 5), yellow, h, [0.06, 0.14, -0.54], [Math.PI, 0, 0.3]);
  // jacket collar flares + harness strap
  const jm = mat(0x1b1b22, { roughness: 0.55, clearcoat: 0.3 });
  for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.2, 0.34, 0.05), jm, nodes.spine, [sx * 0.24, 0.62, 0.14], [-0.35, sx * 0.4, sx * 0.35], [1, 1, 1], 0.05);
  const strap = mat(0x2d2a40, { roughness: 0.4, metalness: 0.2 });
  mesh(new THREE.BoxGeometry(0.07, 0.62, 0.03), strap, nodes.spine, [0.12, 0.36, 0.25], [-0.08, 0, 0.45]);
  mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), mat(0x9a5cff, { emissive: 0x6a3cff, emissiveIntensity: 0.6 }), nodes.spine, [0.2, 0.5, 0.27], [-0.08, 0, 0.45]);
  mesh(new THREE.BoxGeometry(0.1, 0.08, 0.02), mat(0x3bd6ff, { emissive: 0x1aa0ff, emissiveIntensity: 0.6 }), nodes.spine, [-0.02, 0.14, 0.25], [-0.08, 0, 0.45]);
}
const IMP = 1.9, DUR = 3.2;
// Proof of History: levitate in a spiral of hash-timestamp ticks -> snap -> high-throughput barrage of tiny tx blocks -> FINALIZED at IMP
function finisherPose(t, L, { S }) {
  const float = L([[0, 0], [0.5, 1], [1.3, 1], [1.5, 0.75], [IMP, 0.85], [IMP + 0.5, 0.3], [DUR, 0]]);
  const open = L([[0, 0], [0.4, 1], [1.12, 1], [1.28, 0], [IMP + 0.4, 0], [IMP + 0.7, 0.6], [DUR - 0.2, 0.4], [DUR, 0]]);
  const snap = L([[1.12, 0], [1.32, 1], [1.42, 0.85], [1.48, 1.1], [IMP, 1], [IMP + 0.35, 0.5], [DUR - 0.3, 0]]);
  const nod = L([[IMP + 0.2, 0], [IMP + 0.4, 1], [IMP + 0.7, 0]]);
  const hover = S(t * 4) * float;
  return {
    root: { p: [0, 0.14 + 0.55 * float + 0.05 * hover, 0], r: [0, -0.25 * snap, 0.03 * hover] },
    hips: { r: [0, 0, 0] },
    spine: { r: [-0.12 * open + 0.15 * snap, -0.1 * snap, 0] },
    head: { r: [-0.25 * open + 0.1 * snap + 0.3 * nod, 0.15 * snap, 0] },
    jaw: { r: [0, 0, 0] }, hair: { r: [0.05 * hover, 0, 0] },
    armL: { r: [-0.5 * open, 0, 0.95 * open + 0.3 * snap] }, armR: { r: [-0.5 * open * (1 - snap) - 1.75 * snap, 0, -0.95 * open * (1 - snap) + 0.12 * snap] },
    legL: { r: [0.25 * float + 0.05 * hover, 0, 0.06] }, legR: { r: [-0.1 * float, 0, -0.06] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, canvasTex, S, C, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const PUR = new THREE.Color(0x9a5cff), TEAL = new THREE.Color(0x3fe8d0);
  const HEX = ['0x3f9a', 'slot 42', '0xbe7c', 'tick 64', '0x51d0', 'hash', '0xa77e', '400ms'];
  const texs = HEX.map((s) => canvasTex(256, 80, (g) => { g.clearRect(0, 0, 256, 80); g.fillStyle = 'rgba(16,8,36,0.78)'; g.fillRect(4, 8, 248, 64); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(4, 8, 248, 64); g.fillStyle = '#fff'; g.font = '700 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 42); }));
  const ticks = []; for (let i = 0; i < 44; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.145), new THREE.MeshBasicMaterial({ map: texs[i % texs.length], transparent: true, depthWrite: false, side: THREE.DoubleSide, color: PUR.clone().lerp(TEAL, i / 43).lerp(new THREE.Color(0xffffff), 0.25) })); group.add(m); ticks.push(m); }
  const clock = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.025, 8, 96), add(0x9a5cff, 0.9)); group.add(clock);
  const clock2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.018, 8, 96), add(0x3fe8d0, 0.9)); group.add(clock2);
  const marks = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.22), add(0xffffff, 0.9)); group.add(m); marks.push(m); }
  const snapFlash = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), add(0xffffff, 1)); group.add(snapFlash);
  const snapRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), add(0x3fe8d0, 1)); group.add(snapRing);
  const boxGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2), edgeGeo = new THREE.EdgesGeometry(boxGeo);
  const blocks = []; for (let i = 0; i < 46; i++) { const c = PUR.clone().lerp(TEAL, (i % 7) / 6); const m = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true })); m.add(new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })));
    m.userData = { t0: 1.46 + i * 0.0095, oy: ((i * 37) % 11) / 11 - 0.5, oz: ((i * 17) % 7) / 7 - 0.5, arc: 0.2 + ((i * 29) % 5) / 8, spin: (i % 2 ? 1 : -1) * (6 + (i % 5)) }; group.add(m); blocks.push(m); }
  const pops = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(boxGeo, add(i % 2 ? 0x9a5cff : 0x3fe8d0, 1)); m.userData = { a: (i / 26) * TAU, s: 0.6 + ((i * 41) % 10) / 12, v: 0.5 + ((i * 13) % 7) / 7 }; group.add(m); pops.push(m); }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 12, 32, 1, true), add(0x3fe8d0, 0.6)); beam.geometry.translate(0, 6, 0); group.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 64), add(0x9a5cff, 1)); ring.rotation.x = -Math.PI / 2; group.add(ring);
  const light = new THREE.PointLight(0x9a5cff, 0, 18, 1.4); group.add(light);
  const hand = new THREE.Vector3();
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    const cy = b.y + (0.9 + 0.5 * ease(win(ft, 0, 0.5))) * sc;
    // hash-timestamp ticks: a rising spiral stream around him (one tick appears every ~20ms)
    ticks.forEach((m, i) => { const t0 = 0.05 + i * 0.022, u = ft - t0; m.visible = u > 0 && ft < 1.62; if (!m.visible) return;
      const a = i * 0.62 + u * 2.6, r = 1.15 + 0.25 * S(i), y = cy - 0.9 + ((i / 44) * 2.3 + u * 0.35) % 2.6;
      const collapse = ease(win(ft, 1.3, 1.6)); m.position.set(b.x + C(a) * r * (1 - collapse * 0.8), y + (cy + 0.4 - y) * collapse, b.z + S(a) * r * (1 - collapse * 0.8));
      m.rotation.set(0, -a + Math.PI / 2, 0); m.material.opacity = Math.min(1, u * 6) * (1 - collapse); m.scale.setScalar(Math.min(1, u * 5)); });
    const cu = ease(win(ft, 0.15, 0.6)) * (1 - ease(win(ft, 1.3, 1.55)));
    clock.visible = clock2.visible = cu > 0.01; marks.forEach((m) => (m.visible = clock.visible));
    if (clock.visible) { clock.position.set(b.x, cy, b.z); clock.rotation.set(Math.PI / 2 + 0.25 * S(ft), 0, ft * 2); clock.scale.setScalar(cu); clock.material.opacity = 0.9 * cu;
      clock2.position.set(b.x, cy + 0.9, b.z); clock2.rotation.set(Math.PI / 2 - 0.2, 0, -ft * 3); clock2.scale.setScalar(cu); clock2.material.opacity = 0.9 * cu;
      marks.forEach((m, i) => { const a = (i / 12) * TAU + ft * 2; m.position.set(b.x + C(a) * 1.35 * cu, cy, b.z + S(a) * 1.35 * cu); m.rotation.y = -a; }); }
    character.nodes.handR.getWorldPosition(hand);
    const su = (ft - 1.44) / 0.25; snapFlash.visible = snapRing.visible = su > 0 && su < 1;
    if (snapFlash.visible) { snapFlash.position.copy(hand); snapFlash.scale.setScalar(0.4 + 1.6 * su); snapFlash.material.opacity = 1 - su; snapRing.position.copy(hand); snapRing.scale.setScalar(0.2 + 1.4 * su); snapRing.material.opacity = 1 - su; snapRing.rotation.y = F.fx > 0 ? Math.PI / 2 : -Math.PI / 2; }
    // barrage: each block flies hand -> target in 0.26s on a slight arc, pops on arrival
    blocks.forEach((m) => { const d = m.userData, u = (ft - d.t0) / 0.26; m.visible = u > 0 && u < 1; if (!m.visible) return;
      const ex = tg.x, ey = tg.y + 1.2 + d.oy * 0.9, ez = tg.z + d.oz * 0.9;
      m.position.set(hand.x + (ex - hand.x) * u, hand.y + (ey - hand.y) * u + d.arc * 4 * u * (1 - u), hand.z + (ez - hand.z) * u); m.rotation.set(ft * d.spin, ft * d.spin * 0.7, 0); m.scale.setScalar(u > 0.85 ? 1 + (u - 0.85) * 6 : 1); m.material.opacity = u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1; });
    // FINALIZED burst at the target
    const au = (ft - IMP) / 0.9;
    pops.forEach((m) => { const d = m.userData; m.visible = au > 0 && au < 1; if (!m.visible) return; const r = 0.4 + 4.5 * ease(au * 1.4) * d.s; m.position.set(tg.x + C(d.a) * r, tg.y + 1.2 + S(d.a) * r * 0.7 + 1.5 * au * d.v, tg.z + 0.3); m.rotation.set(au * 8, au * 6, 0); m.scale.setScalar(1.4 * (1 - au)); m.material.opacity = 1 - au; });
    const bu = (ft - IMP + 0.04) / 0.7; beam.visible = bu > 0 && bu < 1; if (beam.visible) { beam.position.set(tg.x, tg.y, tg.z); beam.scale.set(1 + bu, Math.min(1, bu * 5), 1 + bu); beam.material.opacity = 0.13 * (1 - bu); } // v3.17: toned down (no white blowout)
    const ru = (ft - IMP) / 0.6; ring.visible = ru > 0 && ru < 1; if (ring.visible) { ring.position.set(tg.x, tg.y + 0.06, tg.z); ring.scale.setScalar(0.4 + 6 * (1 - (1 - ru) ** 2)); ring.material.opacity = 0.75 * (1 - ru); }
    const hitting = ft > 1.7 && ft < IMP;
    light.position.set(hitting || ft > IMP ? tg.x : b.x, (hitting || ft > IMP ? tg.y : b.y) + 2, 1); light.color.copy(ft > IMP ? TEAL : PUR);
    light.intensity = ft < 1.45 ? 16 * cu : ft < IMP ? 24 : 45 * Math.max(0, 1 - (ft - IMP) / 0.5);
    const after = ft - IMP;
    return { shake: after > 0 && after < 0.45 ? 0.4 * (1 - after / 0.45) : (ft > 1.6 && ft < IMP ? 0.08 : 0), flash: after > 0 && after < 0.2 ? 0.15 * (1 - after / 0.2) : (su > 0 && su < 0.3 ? 0.12 : 0) };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'toly', name: 'Toly', handle: '@toly', seed: 52, finisherName: 'Proof of History', impact: IMP, duration: DUR, swagger: 1.1,
  colors: { skin: 0xE3B48E, hair: 0x17141f, brow: 0x14101a, top: 0x1b1b22, pants: 0x16161c, shoe: 0x23232c, sole: 0x0d0d12, accent: 0xF7C62A, pupil: 0x6a3ad0, mouth: 0x4A1A1A },
  hair: 'none', topStyle: 'jacket', face: { lids: 0.42, lidTilt: 0.12, browTilt: 0.15, browW: 1.15, browY: 0.11, browIn: 0.02, look: [0, -0.2] },
  fxColor: 0x9a5cff, extras: tolyExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
