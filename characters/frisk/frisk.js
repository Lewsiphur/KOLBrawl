// Frisk — original ghost-themed vinyl-toy fighter for KOL Brawl (inspired by @friskk's PFP vibe).
// Procedural primitives + Object3D pivot rig, faces +Z. Ghost glow is teal/purple.
import * as THREE from 'three';
import { finishRoot } from '../common/finish.js';

export const CHARACTER = {
  id: 'frisk',
  name: 'Frisk',
  handle: '@friskk',
  finisher: 'Rug Phase',
  title: 'PHASED OUT!',
  trails: true,
};
export const FINISHER_IMPACT = 1.5;
export const ERUPT = new THREE.Vector3(0, 0, 1.8);

const COLORS = {
  skin: 0xE0A26E, hair: 0x181a24, slate: 0x66768c, knit: 0x17171d, pants: 0x2a2f3d, shoe: 0x1d1d24, sole: 0xF2F2F2,
  eye: 0xFFFFFF, pupil: 0x4a2c1a, brow: 0x0e0e10, mouth: 0x4a1018, tongue: 0xE46A7A, tooth: 0xFFFFFF, gauge: 0x0b0b0d, accent: 0xC0303A,
};
const GLOW_EMISSIVE = new THREE.Color(0x1fe0cc);
const GLOW_HALO = new THREE.Color(0x8a5cff);
const BLACK = new THREE.Color(0x000000);

const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; let u = (t - t0) / (t1 - t0); u = u * u * (3 - 2 * u); return v0 + (v1 - v0) * u;
  }
  return keys[keys.length - 1][1];
};

export function buildFrisk() {
  const mats = [];
  const mat = (color, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.25, ...o }); mats.push(m); return m; };
  const M = {
    skin: mat(COLORS.skin, { roughness: 0.5, clearcoat: 0.45 }), hair: mat(0x0e0e13, { roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.45, metalness: 0 }), slate: mat(0x5c6676, { roughness: 0.6, clearcoat: 0.25, metalness: 0 }),
    knit: mat(COLORS.knit, { roughness: 0.75, clearcoat: 0.15 }), pants: mat(COLORS.pants, { roughness: 0.6, clearcoat: 0.3 }), shoe: mat(COLORS.shoe), sole: mat(COLORS.sole),
    eye: mat(COLORS.eye, { roughness: 0.2, clearcoat: 1 }), pupil: mat(COLORS.pupil, { roughness: 0.15, clearcoat: 1 }), brow: mat(COLORS.brow, { roughness: 0.5 }),
    mouth: mat(COLORS.mouth, { roughness: 0.6 }), tongue: mat(COLORS.tongue), tooth: mat(COLORS.tooth, { roughness: 0.2 }), gauge: mat(COLORS.gauge, { roughness: 0.15, clearcoat: 1, metalness: 0.3 }),
    accent: mat(COLORS.accent), lid: mat(0xC98858, { roughness: 0.5, clearcoat: 0.45 }),
  };
  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide, transparent: true });
  const nodes = {}; const outlines = [];
  const node = (name, parent, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const g = new THREE.Group(); g.name = name; g.position.set(...pos); g.rotation.set(...rot); if (parent) parent.add(g); nodes[name] = g; return g;
  };
  const mesh = (geo, m, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], outline = 0) => {
    const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scl);
    o.castShadow = true; o.receiveShadow = true; parent.add(o);
    if (outline) { const ol = new THREE.Mesh(geo, outlineMat); ol.scale.setScalar(1 + outline); ol.userData.outline = true; ol.castShadow = false; o.add(ol); outlines.push(ol); }
    return o;
  };
  const sph = (r, w = 36, h = 24) => new THREE.SphereGeometry(r, w, h);

  const root = node('root', null);
  root.userData = { character: 'Frisk', handle: '@friskk', game: 'KOL Brawl', finisher: 'Rug Phase' };
  const hips = node('hips', root, [0, 0.55, 0]);
  mesh(sph(0.26), M.pants, hips, [0, 0.04, 0], [0, 0, 0], [1.15, 0.8, 0.95], 0.05);
  // legs
  const legGeo = new THREE.CapsuleGeometry(0.12, 0.2, 8, 18), shoeGeo = sph(0.16, 28, 18);
  for (const [n, sx] of [['legL', 1], ['legR', -1]]) {
    const leg = node(n, hips, [sx * 0.15, 0, 0]);
    mesh(legGeo, M.pants, leg, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], 0.06);
    mesh(shoeGeo, M.shoe, leg, [0, -0.43, 0.06], [0, 0, 0], [1, 0.62, 1.45], 0.05);
    mesh(shoeGeo, M.sole, leg, [0, -0.5, 0.06], [0, 0, 0], [1.05, 0.25, 1.5]);
    mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), M.accent, leg, [sx * 0.15, -0.42, 0.04], [0, Math.PI / 2, 0]);
  }
  // torso: black turtleneck
  const spine = node('spine', hips, [0, 0.05, 0]);
  mesh(new THREE.CapsuleGeometry(0.3, 0.22, 10, 28), M.knit, spine, [0, 0.33, 0], [0, 0, 0], [1.1, 1, 0.85], 0.04);
  mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.2, 28), M.knit, spine, [0, 0.72, 0], [0, 0, 0], [1, 1, 1], 0.06);
  mesh(new THREE.TorusGeometry(0.19, 0.06, 12, 32), M.knit, spine, [0, 0.64, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
  // tiny ghost emblem
  mesh(sph(0.055, 16, 12), M.accent, spine, [0.14, 0.45, 0.25], [0, 0.4, 0], [1, 1.2, 0.35]);
  // arms
  const sleeveGeo = new THREE.CapsuleGeometry(0.085, 0.28, 8, 16), handGeo = sph(0.095, 20, 16);
  for (const [n, sx] of [['armL', 1], ['armR', -1]]) {
    const arm = node(n, spine, [sx * 0.33, 0.55, 0], [0, 0, sx * 0.32]);
    mesh(sleeveGeo, M.knit, arm, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], 0.06);
    mesh(handGeo, M.skin, arm, [0, -0.44, 0.02], [0, 0, 0], [1, 1.05, 1], 0.06);
    mesh(sph(0.04, 12, 10), M.skin, arm, [-sx * 0.07, -0.4, 0.06]);
  }
  // neck + big head
  const neck = node('neck', spine, [0, 0.74, 0]);
  mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.16, 18), M.skin, neck, [0, 0.07, 0]);
  const head = node('head', neck, [0, 0.12, 0]);
  mesh(sph(0.5, 44, 32), M.skin, head, [0, 0.5, 0], [0, 0, 0], [1.0, 1.06, 0.95], 0.035);
  mesh(sph(0.34), M.skin, head, [0, 0.27, 0.13], [0.2, 0, 0], [1.05, 0.8, 1.0]);
  // ears: rounder, defined; big black gauge plug in the lobe (visible side = +X)
  for (const sx of [1, -1]) {
    const big = sx > 0;
    mesh(sph(0.13, 24, 18), M.skin, head, [sx * 0.5, 0.46, -0.01], [0, 0, 0], [0.42, 1.05, 0.82], 0.06);
    mesh(new THREE.TorusGeometry(0.07, 0.022, 10, 24), M.lid, head, [sx * 0.535, 0.49, 0.0], [0, Math.PI / 2, 0], [1, 1, 1]);
    mesh(new THREE.CylinderGeometry(big ? 0.068 : 0.045, big ? 0.068 : 0.045, 0.035, 24), M.gauge, head, [sx * 0.55, 0.37, 0.04], [0, 0, Math.PI / 2]);
    mesh(new THREE.CylinderGeometry(big ? 0.036 : 0.024, big ? 0.036 : 0.024, 0.04, 18), M.brow, head, [sx * 0.553, 0.37, 0.04], [0, 0, Math.PI / 2]);
  }
  // eyes: big white sclera ovals, pupils hard to his left (+X) and low, heavy flat upper lids
  const eyeGeo = sph(0.15, 32, 22);
  for (const sx of [1, -1]) {
    const eye = node(sx > 0 ? 'eyeL' : 'eyeR', head, [sx * 0.175, 0.55, 0.395], [0, sx * 0.3, 0]);
    eye.scale.set(1.12, 1.0, 0.5);
    mesh(eyeGeo, M.eye, eye, [0, 0, 0], [0, 0, 0], [1, 1, 1]);
    mesh(sph(0.066, 20, 14), M.pupil, eye, [0.088, -0.04, 0.112], [0, 0, 0], [1, 1.05, 0.45]);
    mesh(sph(0.03, 12, 10), M.brow, eye, [0.094, -0.04, 0.134], [0, 0, 0], [1, 1, 0.3]);
    // flat heavy lid: skin slab covering the top of the eye, cutting across the pupil top
    // heavy flat upper lid: skin shell whose lower rim is a flat line cutting across the top of the pupil
    const tilt = sx > 0 ? -0.04 : 0.06;
    mesh(new THREE.SphereGeometry(0.157, 32, 12, 0, TAU, 0, Math.PI * 0.43), M.skin, eye, [0, 0.0, 0], [0, 0, tilt], [1.0, 1.0, 1.0]);
    // black lash line along the lid edge
    mesh(new THREE.TorusGeometry(0.156, 0.013, 6, 40, TAU), M.brow, eye, [0, 0, 0], [Math.PI / 2, 0, tilt], [1.0, 1.0, 0.62]).position.y = 0.157 * Math.cos(Math.PI * 0.4);
    // black outline ring around the visible lower eye
    mesh(new THREE.TorusGeometry(0.15, 0.011, 6, 36, Math.PI * 1.05), M.brow, eye, [0, 0, 0.02], [0, 0, Math.PI * 0.98], [1.12, 1.0, 1]);
  }
  // brows: +X (his left) thick, flat, slightly furrowed; -X angled
  const browGeo = new THREE.CapsuleGeometry(0.046, 0.22, 6, 14);
  mesh(browGeo, M.brow, head, [0.2, 0.735, 0.44], [0.2, 0.3, Math.PI / 2 + 0.06], [1, 1, 0.75]);
  mesh(sph(0.05, 12, 10), M.brow, head, [0.08, 0.72, 0.47], [0, 0, 0], [1, 0.8, 0.7]);
  mesh(browGeo, M.brow, head, [-0.19, 0.745, 0.43], [0.2, -0.3, Math.PI / 2 - 0.3], [1, 1, 0.75]);
  // small defined nose
  mesh(sph(0.05, 16, 12), M.skin, head, [0.035, 0.43, 0.5], [0.35, 0, 0], [0.9, 1.35, 1.15]);
  mesh(sph(0.04, 14, 10), M.skin, head, [0.03, 0.395, 0.525], [0, 0, 0], [1.2, 0.8, 1]);
  // small, slightly open, unimpressed mouth with one tooth, set to the side
  const jaw = node('jaw', head, [0.1, 0.27, 0.425], [0, 0.2, -0.08]);
  mesh(sph(0.07, 22, 16), M.mouth, jaw, [0, 0, 0], [0, 0, 0], [1.3, 0.72, 0.45], 0.08);
  mesh(new THREE.BoxGeometry(0.04, 0.03, 0.02), M.tooth, jaw, [-0.02, 0.028, 0.026]);
  mesh(sph(0.035, 14, 10), M.tongue, jaw, [0.01, -0.028, 0.02], [0, 0, 0], [1.3, 0.55, 0.5]);
  // hair: matte black cap + flowing swept locks with a few slate streaks
  const hair = node('hair', head, [0, 0.5, 0]);
  mesh(new THREE.SphereGeometry(0.54, 40, 22, 0, TAU, 0, Math.PI * 0.5), M.hair, hair, [0, 0.02, -0.04], [-0.5, 0, 0.12], [1.02, 1.06, 1.04], 0.025);
  const lock = (pts, r0, m, flat = 0.5) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const seg = 28, rad = 10;
    const frames = curve.computeFrenetFrames(seg, false);
    const pos = [], idx = [];
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, c = curve.getPointAt(t);
      const r = r0 * (t < 0.12 ? 0.75 + 0.25 * (t / 0.12) : 1) * Math.pow(1 - t, 0.8) + 0.004;
      for (let j = 0; j < rad; j++) {
        const an = (j / rad) * TAU, x = Math.cos(an) * r, y = Math.sin(an) * r * flat;
        const N = frames.normals[i], B = frames.binormals[i];
        pos.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y);
      }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
      const k = (j + 1) % rad, a0 = i * rad + j, a1 = i * rad + k, b0 = (i + 1) * rad + j, b1 = (i + 1) * rad + k;
      idx.push(a0, b0, a1, a1, b0, b1);
    }
    const tip = curve.getPointAt(1); const ti = pos.length / 3; pos.push(tip.x, tip.y, tip.z);
    for (let j = 0; j < rad; j++) idx.push(seg * rad + j, ti, seg * rad + (j + 1) % rad);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return mesh(g, m, hair, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0);
  };
  // big forehead swoop / bang: rises from the crown, sweeps across to his right (-X) and down toward the brow
  lock([[0.08, 0.5, 0.05], [-0.02, 0.62, 0.3], [-0.25, 0.58, 0.46], [-0.48, 0.42, 0.4], [-0.6, 0.26, 0.22]], 0.17, M.hair, 0.45);
  lock([[0.2, 0.5, 0.08], [0.12, 0.64, 0.32], [-0.12, 0.66, 0.46], [-0.38, 0.56, 0.46], [-0.56, 0.4, 0.34]], 0.15, M.slate, 0.45);
  lock([[0.3, 0.48, 0.1], [0.36, 0.58, 0.32], [0.18, 0.66, 0.44], [0.0, 0.6, 0.5]], 0.13, M.hair, 0.45);
  // long pointed locks sweeping back and out to his left (+X) and up
  lock([[0.05, 0.52, 0.0], [0.3, 0.72, -0.1], [0.58, 0.86, -0.28], [0.86, 0.9, -0.46]], 0.15, M.hair);
  lock([[0.1, 0.5, -0.08], [0.36, 0.64, -0.25], [0.66, 0.72, -0.42], [0.95, 0.7, -0.56]], 0.14, M.slate);
  lock([[0.15, 0.46, -0.15], [0.4, 0.52, -0.36], [0.7, 0.52, -0.52], [0.96, 0.44, -0.62]], 0.14, M.hair);
  lock([[-0.02, 0.54, -0.05], [0.12, 0.8, -0.18], [0.34, 0.98, -0.34], [0.58, 1.06, -0.5]], 0.14, M.hair);
  lock([[-0.15, 0.52, -0.05], [-0.1, 0.78, -0.22], [0.06, 0.94, -0.4], [0.26, 1.0, -0.56]], 0.14, M.slate);
  // top / back flowing locks swept back
  lock([[-0.25, 0.48, -0.05], [-0.3, 0.7, -0.25], [-0.22, 0.84, -0.48], [-0.05, 0.86, -0.68]], 0.15, M.hair);
  lock([[-0.38, 0.4, -0.1], [-0.52, 0.58, -0.3], [-0.5, 0.66, -0.52], [-0.36, 0.62, -0.72]], 0.14, M.hair);
  lock([[0.0, 0.5, -0.2], [0.05, 0.66, -0.45], [0.16, 0.7, -0.66], [0.3, 0.64, -0.86]], 0.16, M.hair);
  // lower back layer (fills the gap) + nape flicks
  for (let i = 0; i < 7; i++) {
    const x = -0.42 + i * 0.14;
    lock([[x * 0.8, 0.16, -0.3], [x * 1.1, 0.2, -0.55], [x * 1.35 + 0.1, 0.2, -0.74], [x * 1.55 + 0.2, 0.14 + 0.05 * (i % 2), -0.9]], 0.14, i === 4 ? M.slate : M.hair, 0.6);
  }
  lock([[-0.46, 0.2, -0.18], [-0.66, 0.3, -0.36], [-0.78, 0.34, -0.56], [-0.82, 0.3, -0.74]], 0.12, M.hair, 0.6);
  lock([[0.44, 0.24, -0.2], [0.64, 0.34, -0.36], [0.82, 0.38, -0.52], [0.94, 0.36, -0.68]], 0.13, M.hair, 0.6);
  lock([[-0.2, -0.02, -0.42], [-0.26, -0.02, -0.62], [-0.3, -0.04, -0.78]], 0.12, M.hair, 0.6);
  lock([[0.2, -0.02, -0.42], [0.3, 0.0, -0.62], [0.42, 0.0, -0.78]], 0.12, M.hair, 0.6);

  const rest = {};
  root.traverse((o) => { if (nodes[o.name] === o) rest[o.name] = { rot: o.rotation.clone(), pos: o.position.clone(), scl: o.scale.clone() }; });
  let ghostState = '';
  function setGhost(alpha, glow) {
    const key = alpha.toFixed(3) + '|' + glow.toFixed(3); if (key === ghostState) return; ghostState = key;
    const tr = alpha < 0.999;
    for (const m of mats) {
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      m.opacity = alpha; m.depthWrite = alpha > 0.45;
      m.emissive.copy(GLOW_EMISSIVE).multiplyScalar(0.6 * Math.max(0, (glow - 0.25) / 0.75));
    }
    outlineMat.color.copy(BLACK).lerp(GLOW_HALO, Math.min(1, glow * 1.3));
    outlineMat.opacity = Math.min(1, alpha + 0.25 * glow);
  }
  finishRoot(root); // v3.16.0 shared vinyl finish
  const ch = { root, nodes, rest, outlines, setGhost };
  ch.clips = buildClips(nodes, rest);
  return ch;
}
export const build = buildFrisk;

// Hide outline shells + reset glow so the GLB is clean (BackSide hulls don't translate to glTF).
export function prepareExport(ch) {
  ch.setGhost(1, 0);
  const parents = ch.outlines.map((o) => o.parent); ch.outlines.forEach((o) => o.parent.remove(o));
  return () => ch.outlines.forEach((o, i) => parents[i].add(o));
}

const jumpAir = (t) => lerpKeys([[0, 0], [0.25, 0], [0.45, 1], [0.85, 1], [1.0, 0], [1.3, 0]], t);
export function fxState(name, lt) {
  if (name === 'jump') { const a = jumpAir(lt); return { alpha: 1 - 0.68 * a, glow: 0.12 + 0.85 * a }; }
  if (name === 'finisher') return {
    alpha: lerpKeys([[0, 1], [0.45, 0.55], [1.6, 0.55], [1.85, 0.8], [2.4, 0.8], [3.05, 1], [3.2, 1]], lt),
    glow: lerpKeys([[0, 0.12], [0.45, 1], [2.4, 1], [3.05, 0.12], [3.2, 0.12]], lt),
  };
  if (name === 'run') return { alpha: 1, glow: 0.15 };
  return { alpha: 1, glow: 0.1 + 0.06 * S((TAU * lt) / 2) };
}

const POSES = {
  idle: { duration: 2.0, fn(t) { const w = (TAU * t) / 2;
    return {
      root: { p: [0, 0.14 + 0.06 * S(w), 0], r: [0, 0, 0.03 * S(w)] },
      spine: { r: [-0.06 + 0.02 * S(w + 1), 0, 0] }, head: { r: [0.04 * S(w + 1), 0.12 * S(w), 0.03 * S(w)] },
      hair: { r: [0.05 * S(w + 0.7), 0, 0] }, jaw: { r: [0.05 * S(w), 0, 0] },
      armL: { r: [0.1 * S(w + 1), 0, 0.08 * S(w)] }, armR: { r: [0.1 * S(w + 1.4), 0, -0.08 * S(w)] },
      legL: { r: [0.16 * S(w + 0.5), 0, 0.04] }, legR: { r: [-0.12 * S(w + 0.2), 0, -0.04] },
    }; } },
  run: { duration: 0.6, fn(t) { const w = (TAU * t) / 0.6;
    return {
      root: { p: [0, 0.06 + 0.06 * Math.abs(S(w)), 0] },
      hips: { r: [0, 0.14 * S(w), 0] }, spine: { r: [-0.12, -0.2 * S(w), 0.03 * S(w)] },
      head: { r: [-0.12 + 0.04 * S(2 * w), 0.16 * S(w), 0] }, hair: { r: [-0.08 + 0.08 * S(2 * w + 1), 0, 0] },
      armL: { r: [-0.85 * S(w), 0, 0.25] }, armR: { r: [0.85 * S(w), 0, -0.25] },
      legL: { r: [0.85 * S(w), 0, 0], p: [0, 0.06 * Math.max(0, C(w)), 0] }, legR: { r: [-0.85 * S(w), 0, 0], p: [0, 0.06 * Math.max(0, -C(w)), 0] },
    }; } },
  jump: { duration: 1.3, fn(t) {
    const k = lerpKeys([[0, 0], [0.18, 1], [0.27, -0.8], [0.5, 0], [0.96, 0], [1.04, 1], [1.3, 0]], t); const air = jumpAir(t);
    let y = 0; if (t > 0.25 && t < 1.0) { const u = (t - 0.25) / 0.75; y = 6 * u * (1 - u); }
    return {
      root: { p: [0, y + 0.1, 0], s: [1 + 0.14 * k, 1 - 0.2 * k, 1 + 0.14 * k], r: [0, TAU * lerpKeys([[0, 0], [0.35, 0], [0.85, 1], [1.3, 1]], t), 0] },
      hips: { p: [0, -0.06 * Math.max(0, k), 0] }, spine: { r: [0.15 * k - 0.15 * air, 0, 0] }, head: { r: [0.15 * k - 0.2 * air, 0, 0] },
      hair: { r: [-0.25 * k + 0.2 * air, 0, 0] },
      legL: { r: [-0.7 * air + 0.3 * Math.max(0, k), 0, 0] }, legR: { r: [-0.3 * air + 0.3 * Math.max(0, k), 0, 0] },
      armL: { r: [-0.3 * air, 0, 1.5 * air] }, armR: { r: [-0.3 * air, 0, -1.5 * air] },
    }; } },
  finisher: { duration: 3.2, fn(t) {
    const L = (keys) => lerpKeys(keys, t);
    const arms = L([[0, 0], [0.4, 1.2], [0.6, 2.8], [1.45, 2.8], [1.6, 2.5], [1.95, 2.5], [2.3, 0.9], [2.6, 0.9], [3.2, 0]]);
    const k = L([[0, 0], [0.4, 0.6], [0.55, -0.5], [0.7, 0], [1.5, 0], [1.6, -0.6], [1.85, 0], [3.2, 0]]);
    let rx = L([[0, 0], [0.5, -0.2], [0.95, 2.7], [1.0, 3.14], [1.45, 3.14]]); if (t > 1.45) rx = 0;
    const spin = t < 1.45 ? 0 : TAU * L([[1.45, 0], [1.95, 1]]);
    return {
      root: { p: [0, L([[0, 0.14], [0.45, 0.25], [0.55, 0.5], [1.0, -3.4], [1.45, -3.4], [1.75, 1.8], [2.5, 1.2], [3.0, 0.3], [3.2, 0.14]]), L([[0, 0], [1.05, 0], [1.4, ERUPT.z], [2.5, ERUPT.z], [3.1, 0], [3.2, 0]])],
              r: [rx, spin, 0], s: [1 + 0.12 * k, 1 - 0.18 * k, 1 + 0.12 * k] },
      spine: { r: [L([[0, 0], [0.4, -0.25], [0.6, 0.25], [1.45, 0.2], [1.6, -0.3], [2.3, -0.1], [3.2, 0]]), 0, 0] },
      head: { r: [L([[0, 0], [0.4, -0.15], [1.45, 0], [1.6, -0.4], [2.3, 0.12], [3.2, 0]]), L([[0, 0], [2.2, 0], [2.5, 0.35], [2.9, 0.35], [3.2, 0]]), 0] },
      hair: { r: [L([[0, 0], [0.55, 0.3], [1.0, 0.3], [1.5, 0], [1.62, 0.4], [2.2, 0], [3.2, 0]]), 0, 0] },
      jaw: { r: [0.1 * Math.min(1, Math.max(0, t - 1.5) * 5), 0, 0] },
      armL: { r: [-0.25 * Math.min(1, arms), 0, arms] }, armR: { r: [-0.25 * Math.min(1, arms), 0, -arms] },
      legL: { r: [L([[0, 0], [0.5, 0.2], [1.5, 0], [1.65, -0.5], [2.3, -0.2], [3.2, 0]]), 0, 0.08] }, legR: { r: [L([[0, 0], [0.5, 0.2], [1.5, 0], [1.65, -0.25], [2.3, 0.1], [3.2, 0]]), 0, -0.08] },
    }; } },
};
const ANIM_NODES = ['root', 'hips', 'spine', 'neck', 'head', 'jaw', 'hair', 'armL', 'armR', 'legL', 'legR'];
function buildClips(nodes, rest) {
  const clips = {}; const fps = 30;
  const q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [name, def] of Object.entries(POSES)) {
    const n = Math.round(def.duration * fps); const times = []; const rot = {}, pos = {}, scl = {};
    for (const nn of ANIM_NODES) { rot[nn] = []; pos[nn] = []; scl[nn] = []; }
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * def.duration; times.push(t); const pose = def.fn(t);
      for (const nn of ANIM_NODES) {
        const r0 = rest[nn], d = pose[nn] || {}; const dr = d.r || [0, 0, 0], dp = d.p || [0, 0, 0], ds = d.s || [1, 1, 1];
        e.set(r0.rot.x + dr[0], r0.rot.y + dr[1], r0.rot.z + dr[2]); q.setFromEuler(e); rot[nn].push(q.x, q.y, q.z, q.w);
        pos[nn].push(r0.pos.x + dp[0], r0.pos.y + dp[1], r0.pos.z + dp[2]); scl[nn].push(r0.scl.x * ds[0], r0.scl.y * ds[1], r0.scl.z * ds[2]);
      }
    }
    const tracks = [];
    for (const nn of ANIM_NODES) {
      tracks.push(new THREE.QuaternionKeyframeTrack(nn + '.quaternion', times, rot[nn]));
      if (['root', 'hips', 'legL', 'legR'].includes(nn)) tracks.push(new THREE.VectorKeyframeTrack(nn + '.position', times, pos[nn]));
      if (nn === 'root') tracks.push(new THREE.VectorKeyframeTrack(nn + '.scale', times, scl[nn]));
    }
    clips[name] = new THREE.AnimationClip(name, def.duration, tracks);
  }
  return clips;
}

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ---------- finisher VFX: Rug Phase ----------
export function createFinisherFX(scene, character) {
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const add = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const flat = (m) => { m.rotation.x = -Math.PI / 2; return m; };
  const portalA = new THREE.Group(), portalB = new THREE.Group();
  for (const p of [portalA, portalB]) {
    p.add(flat(new THREE.Mesh(new THREE.CircleGeometry(1, 48), add(0x2a0f5a))));
    p.add(flat(new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 48), add(0x9b6bff))));
    p.add(flat(new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 48), add(0x2ff0d8))));
    p.position.y = 0.03; group.add(p);
  }
  portalB.position.set(ERUPT.x, 0.035, ERUPT.z);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 7, 32, 1, true), add(0x2ff0d8)); beam.position.set(ERUPT.x, 3.5, ERUPT.z);
  const beam2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 7, 24, 1, true), add(0xc9b5ff)); beam2.position.copy(beam.position);
  const ring1 = flat(new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 12, 96), add(0x2ff0d8)));
  const ring2 = flat(new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 12, 96), add(0x9b6bff)));
  const burst = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), add(0x9ffff0));
  group.add(beam, beam2, ring1, ring2, burst);
  const light = new THREE.PointLight(0x40ffe0, 0, 14, 1.4); group.add(light);
  // ghostly trading cards
  const cardTex = canvasTex(256, 358, (g, w, h) => {
    rr(g, 0, 0, w, h, 22); g.fillStyle = '#e8c45a'; g.fill();
    rr(g, 10, 10, w - 20, h - 20, 16); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1fe0cc'); gr.addColorStop(0.5, '#6b3cff'); gr.addColorStop(1, '#ff5fd2'); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(w / 2, 150, 62, Math.PI, 0); g.lineTo(w / 2 + 62, 230);
    for (let i = 0; i < 4; i++) { const x0 = w / 2 + 62 - i * 31; g.quadraticCurveTo(x0 - 8, 252, x0 - 15.5, 230); g.quadraticCurveTo(x0 - 23, 208, x0 - 31, 230); }
    g.closePath(); g.fill();
    g.fillStyle = '#1a0f2e'; g.beginPath(); g.ellipse(w / 2 - 22, 150, 10, 16, 0, 0, TAU); g.ellipse(w / 2 + 22, 150, 10, 16, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a0f2e'; g.font = '900 30px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('RUG PHASE', w / 2, 52); g.font = '900 26px Arial Black, Arial'; g.fillText('1 / 1', w / 2, 320);
  });
  const cardGeo = new THREE.PlaneGeometry(0.5, 0.7);
  const tints = [0xffffff, 0xb8fff4, 0xd9c8ff];
  const cards = [];
  for (let i = 0; i < 20; i++) {
    const m = new THREE.MeshStandardMaterial({ map: cardTex, emissiveMap: cardTex, emissive: 0xffffff, emissiveIntensity: 0.55, color: tints[i % 3], side: THREE.DoubleSide, transparent: true, roughness: 0.3, metalness: 0.2 });
    const c = new THREE.Mesh(cardGeo, m); c.castShadow = true;
    const a = (i / 20) * TAU + 0.3; const up = 0.55 + 0.4 * ((i * 7) % 5) / 5;
    c.userData = { dir: new THREE.Vector3(Math.sin(a) * (1 - up * 0.5), up, Math.cos(a) * (1 - up * 0.5)).normalize(), spin: 3 + (i % 5), speed: 6 + (i % 4), delay: (i % 5) * 0.025 };
    group.add(c); cards.push(c);
  }
  // ecto wisps
  const wispGeo = new THREE.SphereGeometry(0.07, 10, 8); const wisps = [];
  for (let i = 0; i < 26; i++) { const w = new THREE.Mesh(wispGeo, add(i % 2 ? 0x2ff0d8 : 0x9b6bff)); w.userData = { a: (i / 26) * TAU * 3, r: 0.4 + (i % 5) * 0.25, s: 2 + (i % 3) }; group.add(w); wisps.push(w); }

  function update(ft) {
    group.visible = ft >= 0 && ft < 3.2; if (!group.visible) return { shake: 0, flash: 0 };
    const u = ft - FINISHER_IMPACT, on = u >= 0;
    const pa = ft < 0.35 ? 0 : ft < 0.6 ? (ft - 0.35) / 0.25 : ft < 1.05 ? 1 : Math.max(0, 1 - (ft - 1.05) / 0.25);
    portalA.visible = pa > 0; portalA.scale.setScalar(0.2 + 1.1 * pa); portalA.rotation.y = ft * 3;
    portalA.children.forEach((m, i) => m.material.opacity = pa * [0.8, 0.9, 1][i]);
    const pb = ft < 1.0 ? 0 : ft < 1.5 ? (ft - 1.0) / 0.5 : Math.max(0, 1 - (ft - 1.5) / 0.5);
    portalB.visible = pb > 0; portalB.scale.setScalar(0.2 + 1.3 * pb); portalB.rotation.y = -ft * 4;
    portalB.children.forEach((m, i) => m.material.opacity = pb * [0.8, 0.9, 1][i]);
    const bm = on ? Math.max(0, 1 - u / 0.8) : 0;
    beam.visible = beam2.visible = bm > 0; beam.scale.set(0.4 + 1.4 * (1 - bm), 1, 0.4 + 1.4 * (1 - bm)); beam.material.opacity = 0.7 * bm; beam2.material.opacity = bm;
    const ringA = (m, delay, maxR, fade) => { const v = u - delay; m.visible = on && v > 0 && v < fade; if (!m.visible) return; const e = 1 - Math.pow(1 - v / fade, 3); m.position.set(ERUPT.x, 0.08, ERUPT.z); m.scale.setScalar(0.3 + maxR * e); m.material.opacity = 1 - v / fade; };
    ringA(ring1, 0, 7.5, 1.0); ringA(ring2, 0.15, 9, 1.1);
    burst.visible = on && u < 0.4; burst.position.set(ERUPT.x, 1.2, ERUPT.z); burst.scale.setScalar(0.4 + u * 5); burst.material.opacity = Math.max(0, 0.85 - u * 2.2);
    light.position.set(ERUPT.x, 1.5, ERUPT.z); light.intensity = on ? 70 * Math.max(0, 1 - u / 0.7) : 12 * pb;
    for (const c of cards) {
      const v = u - c.userData.delay; c.visible = on && v > 0 && v < 1.7; if (!c.visible) continue;
      const d = c.userData.dir, sp = c.userData.speed;
      c.position.set(ERUPT.x + d.x * sp * v * 0.8, 0.4 + d.y * sp * v - 3.2 * v * v, ERUPT.z + d.z * sp * v * 0.8);
      c.rotation.set(v * c.userData.spin, v * c.userData.spin * 1.3, v * 2);
      c.material.opacity = v > 1.3 ? Math.max(0, 1 - (v - 1.3) / 0.4) : 1; c.scale.setScalar(Math.min(1, v / 0.08) * 1.25);
    }
    for (const w of wisps) {
      const v = u; w.visible = on && v > 0 && v < 1.6; if (!w.visible) continue;
      const a = w.userData.a + v * w.userData.s, r = w.userData.r + v * 1.2;
      w.position.set(ERUPT.x + Math.cos(a) * r, 0.2 + v * w.userData.s * 1.5, ERUPT.z + Math.sin(a) * r);
      w.material.opacity = Math.max(0, 1 - v / 1.6); w.scale.setScalar(1 + v * 2);
    }
    const shake = on ? 0.18 * Math.exp(-u * 2.5) : (ft > 1.0 ? 0.045 : 0);
    const flash = on ? Math.max(0, 1 - u / 0.22) : 0;
    return { shake, flash };
  }
  update(-1);
  return { group, update };
}
