// FrankDGods (@frankdegods): original vinyl-toy caricature. Bleached tight curls, mustache, sleepy smug lids, blue tee, stacked bead necklaces.
// Special: Floor Price Roll (rolls a loop of beads along the floor). Ultimate: Floor Sweep -> "SOLD OUT!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

const NECK = [0xF7F2EA, 0xFF7FB0, 0x4FD6C8];
const IMP = 1.7, DUR = 3.0;

// Floor Sweep: lean back smug -> grab + flick the necklaces (beads scatter) -> mustache twirl while beads sweep the floor -> point; SOLD OUT stamp slams at IMP
function finisherPose(t, L, { S }) {
  const smug = L([[0, 0], [0.3, 1], [0.5, 1], [0.62, 0.5], [0.95, 0.7], [IMP - 0.1, 0.9], [IMP, 0.4], [IMP + 0.35, 1], [DUR - 0.3, 0.8], [DUR, 0]]);
  const grab = L([[0.42, 0], [0.6, 1], [0.76, 1], [0.86, 0]]);
  const fling = L([[0.76, 0], [0.86, 1], [1.08, 0]]);
  const twirl = L([[0.88, 0], [1.1, 1], [IMP - 0.05, 1], [IMP + 0.05, 0.5], [IMP + 0.4, 1], [DUR - 0.25, 1], [DUR, 0]]);
  const point = L([[1.32, 0], [1.52, 1], [IMP + 0.12, 1.1], [IMP + 0.5, 0]]);
  const sway = S(t * 3.2), tw = S(t * 16) * twirl;
  return {
    root: { p: [0, 0.14 + 0.025 * Math.abs(S(t * 6)), 0], r: [0, 0.3 * smug - 0.25 * point, 0.04 * sway], s: [1 + 0.05 * fling, 1 - 0.05 * fling, 1 + 0.05 * fling] },
    hips: { r: [0, 0.1 * sway * smug, 0] },
    spine: { r: [-0.38 * smug + 0.25 * grab + 0.2 * fling + 0.15 * point, -0.25 * fling, 0.05 * sway] },
    neck: { r: [0, 0, 0] },
    head: { r: [-0.22 * smug + 0.12 * twirl, 0.15 * sway * smug - 0.2 * point, 0.18 * twirl] },
    jaw: { r: [0.1 * smug + 0.2 * point, 0, 0] },
    armL: { r: [0.25 * smug * (1 - twirl) - 2.55 * twirl, -0.5 * twirl, 0.95 * smug * (1 - twirl) + 0.15 * twirl + 0.12 * tw] },
    armR: { r: [0.25 * smug * (1 - grab - point) - 2.25 * grab - 0.8 * fling - 1.55 * point, 0, -0.95 * smug * (1 - grab - point) + 0.55 * grab - 1.7 * fling - 0.15 * point] },
    legL: { r: [-0.25 * smug, 0, 0.12 * smug] }, legR: { r: [0.18 * smug, 0, -0.08] },
  };
}

function finisherFX(scene, character, K) {
  const { add, flat, ease, win, canvasTex, S, C, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  // beads (from the necklaces)
  const beadGeo = new THREE.SphereGeometry(0.11, 12, 10);
  const beadMats = NECK.map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, emissive: c, emissiveIntensity: 0.15 }));
  const beads = []; for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(beadGeo, beadMats[i % 3]); m.castShadow = true; m.userData = { row: (i % 3) - 1, lag: (i / 36) * 0.22, a: (i * 2.399) % TAU, s: 0.7 + ((i * 53) % 10) / 20 }; group.add(m); beads.push(m); }
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.9), add(0xFF7FB0, 0.5)); trail.rotation.x = -Math.PI / 2; group.add(trail);
  // smug sparkles
  const sparkGeo = new THREE.OctahedronGeometry(0.09, 0); const sparks = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(sparkGeo, add(i % 2 ? 0xFFFFFF : 0xFF7FB0)); group.add(m); sparks.push(m); }
  // NFT frame + SOLD OUT stamp
  const stamp = new THREE.Group(); group.add(stamp);
  const art = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a1b4a'); gr.addColorStop(1, '#ff7fb0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x * 7 + y * 13) % 5 === 0) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x * 32, y * 32, 32, 32); }
    g.save(); g.translate(w / 2, h / 2); g.rotate(-0.22); g.strokeStyle = '#ff2448'; g.lineWidth = 18; g.strokeRect(-210, -78, 420, 156); g.lineWidth = 5; g.strokeRect(-190, -60, 380, 120);
    g.fillStyle = '#ff2448'; g.font = '900 92px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLD OUT', 0, 6); g.restore();
  });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: art, transparent: true, side: THREE.DoubleSide })); stamp.add(pic);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xF2C14E, metalness: 0.7, roughness: 0.25, clearcoat: 1, emissive: 0x6a4a00, emissiveIntensity: 0.4, transparent: true });
  for (const [x, y, w, h] of [[0, 1.2, 2.6, 0.2], [0, -1.2, 2.6, 0.2], [1.2, 0, 0.2, 2.6], [-1.2, 0, 0.2, 2.6]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.18), gold); b.position.set(x, y, 0); stamp.add(b); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 64), add(0xFF7FB0, 1)); ring.rotation.x = -Math.PI / 2; group.add(ring);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), add(0xFFFFFF, 1)); ring2.rotation.x = -Math.PI / 2; group.add(ring2);
  const light = new THREE.PointLight(0xFF7FB0, 0, 16, 1.4); group.add(light);
  const hp = new THREE.Vector3();
  function update(ft, ctx) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt;
    const chest = { x: b.x + F.fx * 0.25, y: b.y + 1.25 * F.scale, z: b.z + F.fz * 0.25 };
    // sparkles around the head while he leans back
    character.nodes.head.getWorldPosition(hp);
    sparks.forEach((m, i) => { const u = ft / 0.9; m.visible = u > 0 && u < 1; if (!m.visible) return; const a = i * 0.8 + ft * 5; m.position.set(hp.x + C(a) * 0.7, hp.y + 0.3 + 0.25 * S(ft * 7 + i), hp.z + S(a) * 0.5); m.scale.setScalar(0.6 + 0.6 * S(ft * 12 + i) ** 2); m.rotation.y = ft * 6; m.material.opacity = 1 - u; });
    // beads: burst off the chest (0.8-1.0), roll along the floor toward the target (1.0-IMP), scatter after the stamp
    const path = (u) => ({ x: b.x + (tg.x - b.x) * u, z: b.z + (tg.z - b.z) * u });
    const dist = Math.hypot(tg.x - b.x, tg.z - b.z) || 1, px = -(tg.z - b.z) / dist, pz = (tg.x - b.x) / dist;
    beads.forEach((m) => { const d = m.userData; const t0 = 0.82 + d.lag * 0.4;
      m.visible = ft > t0 && ft < DUR - 0.15; if (!m.visible) return;
      if (ft < 1.02 + d.lag) { const u = ease(win(ft, t0, 1.02 + d.lag)); const p = path(0.12 * u); const spread = 0.9 * u * d.row + 0.5 * C(d.a) * u;
        m.position.set(p.x + px * spread, b.y + 0.12 + (chest.y - b.y) * (1 - u) + 1.4 * u * (1 - u) * d.s, p.z + pz * spread); }
      else if (ft < IMP) { const u = win(ft, 1.02 + d.lag, IMP - 0.04 + d.lag * 0.15); const p = path(0.12 + 0.88 * Math.min(1, u * u * (1.5 - 0.5 * u)));
        const spread = 0.9 * d.row + 0.5 * C(d.a); m.position.set(p.x + px * spread * (1 - 0.6 * Math.min(1, u)), b.y + 0.12 + 0.06 * Math.abs(S(ft * 30 + d.a)), p.z + pz * spread); m.rotation.x += 0.5; }
      else { const u = (ft - IMP) / (DUR - IMP); const r0 = 0.6 + 4.5 * ease(u * 1.6) * d.s; m.position.set(tg.x + C(d.a) * r0, b.y + 0.12 + 1.6 * Math.max(0, S(Math.min(1, u * 2.2) * Math.PI)) * d.s, tg.z + S(d.a) * r0 * 0.6); }
      m.scale.setScalar(ft > DUR - 0.5 ? (DUR - ft) / 0.5 : 1); });
    // pink floor sweep trail behind the bead front
    const tu = win(ft, 1.02, IMP); trail.visible = tu > 0 && ft < IMP + 0.3;
    if (trail.visible) { const front = Math.min(1, tu); const p0 = path(0.1), p1 = path(0.12 + 0.88 * front); trail.position.set((p0.x + p1.x) / 2, b.y + 0.04, (p0.z + p1.z) / 2); trail.scale.set(Math.max(0.01, Math.hypot(p1.x - p0.x, p1.z - p0.z)), 2.2, 1); trail.rotation.z = -Math.atan2(tg.z - b.z, tg.x - b.x); trail.material.opacity = 0.45 * (ft > IMP ? 1 - (ft - IMP) / 0.3 : 1); }
    // stamp: drops from the sky, slams on the target at IMP, wobbles, fades
    const sDrop = win(ft, IMP - 0.22, IMP); stamp.visible = sDrop > 0 && ft < IMP + 1.1;
    if (stamp.visible) { const land = tg.y + 1.95; const y = sDrop < 1 ? land + 9 * (1 - sDrop) ** 2 : land; const after = ft - IMP;
      const sq = after > 0 ? 1 + 0.25 * Math.exp(-after * 9) * C(after * 40) : 1; stamp.position.set(tg.x, y, tg.z + 0.6); stamp.rotation.set(0, 0, -0.12 + (after > 0 ? 0.05 * Math.exp(-after * 6) * S(after * 30) : 0.35 * (1 - sDrop)));
      stamp.scale.set(0.82 * sq, 0.82 * (2 - sq), 1); const fade = after > 0.75 ? 1 - (after - 0.75) / 0.35 : 1; pic.material.opacity = fade; gold.opacity = fade; }
    // shock rings
    [ring, ring2].forEach((r, i) => { const u = (ft - IMP - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.06, tg.z); r.scale.setScalar(0.4 + 6 * (1 - (1 - u) ** 2)); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft > IMP ? 110 * Math.max(0, 1 - (ft - IMP) / 0.5) : 8 * ease(win(ft, 0.8, IMP));
    const after = ft - IMP;
    return { shake: after > 0 && after < 0.45 ? 0.4 * (1 - after / 0.45) : (ft > 1.0 && ft < IMP ? 0.04 : 0), flash: after > 0 && after < 0.2 ? 0.3 * (1 - after / 0.2) : 0 };
  }
  return { group, update };
}

const F = makeToyFighter({
  id: 'frankdgods', name: 'FrankDGods', handle: '@frankdegods', seed: 31, finisherName: 'Floor Sweep', impact: IMP, duration: DUR, swagger: 1.4,
  colors: { skin: 0xF2D2B8, hair: 0xF0E6A8, brow: 0x3A2414, top: 0x3550C8, pants: 0x22252E, shoe: 0xF4F4F4, sole: 0x22252E, accent: 0xFF7FB0, pupil: 0x2A1A10, mouth: 0x4A1A1A },
  hair: 'crop', topStyle: 'tee',
  face: { lids: 0.9, lidTilt: 0.08, mustache: 1.25, facialColor: 0x3A2414, smile: 0.75, jaw: 1.08, chin: true, look: [0.3, 0], browTilt: -0.08, browW: 1.1 },
  necklace: NECK,
  fxColor: 0xFF7FB0, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
