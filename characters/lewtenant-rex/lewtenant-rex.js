// Lewtenant Rex — procedural vinyl-toy fighter for KOL Brawl.
// Built from primitives with an Object3D pivot hierarchy. Faces +Z. Units ~ meters (height ≈ 3.2).
import * as THREE from 'three';
import { finishRoot } from '../common/finish.js';

export const CHARACTER = {
  id: 'lewtenant-rex',
  name: 'Lewtenant Rex',
  handle: '@Lewsiphur',
  finisher: 'Drive-Thru Liquidation',
};

const COLORS = {
  skin: 0xF0E0C8, belly: 0xFBF2E2, cap: 0xD91F26, glasses: 0xFFC21A, lens: 0x2b2420,
  white: 0xF7F7F7, dark: 0x161616, pad: 0x3a3a42, mouth: 0x5e1220, tongue: 0xE0566B, teeth: 0xFFFFFF,
};

function mat(color, o = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.75, clearcoatRoughness: 0.22, ...o });
}

function textTexture(draw, w = 256, h = 256) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function flowerGeometry(R, petals = 6, amp = 0.2, holeR = 0.62) {
  const s = new THREE.Shape(); const n = 120;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = R * (1 - amp + amp * Math.abs(Math.cos((petals / 2) * a)));
    const x = Math.cos(a + Math.PI / 2) * r, y = Math.sin(a + Math.PI / 2) * r;
    i === 0 ? s.moveTo(x, y) : s.lineTo(x, y);
  }
  const hole = new THREE.Path(); hole.absarc(0, 0, R * holeR, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -0.025);
  return g;
}

export function buildLewtenantRex() {
  const M = {
    skin: mat(COLORS.skin), belly: mat(COLORS.belly), cap: mat(COLORS.cap, { roughness: 0.5 }),
    glasses: mat(COLORS.glasses, { roughness: 0.3, clearcoat: 1 }), lens: mat(COLORS.lens, { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, metalness: 0.2 }),
    white: mat(COLORS.white, { roughness: 0.35 }), dark: mat(COLORS.dark, { roughness: 0.35 }), pad: mat(COLORS.pad, { roughness: 0.8, clearcoat: 0.1 }),
    mouth: mat(COLORS.mouth, { roughness: 0.6, clearcoat: 0.3 }), tongue: mat(COLORS.tongue, { roughness: 0.5 }), teeth: mat(COLORS.teeth, { roughness: 0.25, clearcoat: 1 }),
  };
  const nodes = {};
  const node = (name, parent, pos = [0, 0, 0], rot = [0, 0, 0]) => {
    const g = new THREE.Group(); g.name = name; g.position.set(...pos); g.rotation.set(...rot);
    if (parent) parent.add(g); nodes[name] = g; return g;
  };
  const mesh = (geo, m, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) => {
    const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scl);
    o.castShadow = true; o.receiveShadow = true; parent.add(o); return o;
  };
  const sph = (r = 1, w = 40, h = 28) => new THREE.SphereGeometry(r, w, h);

  // ---- hierarchy ----
  const root = node('root', null);
  const hips = node('hips', root, [0, 0.6, 0]);
  const spine = node('spine', hips, [0, 0.05, 0]);

  // torso + belly
  mesh(sph(0.5), M.skin, spine, [0, 0.38, 0], [0, 0, 0], [1.02, 1.05, 0.9]);
  mesh(sph(0.4), M.belly, spine, [0, 0.33, 0.24], [0, 0, 0], [0.86, 0.98, 0.62]);
  mesh(sph(0.3), M.skin, hips, [0, 0.12, -0.05], [0, 0, 0], [1.5, 1, 1.3]);

  // chunky neck (3 segments)
  const segGeo = new THREE.CapsuleGeometry(0.23, 0.28, 10, 28);
  const neckBelly = new THREE.CapsuleGeometry(0.16, 0.3, 8, 20);
  const neck1 = node('neck1', spine, [0, 0.78, 0.04], [0.24, 0, 0]);
  mesh(segGeo, M.skin, neck1, [0, 0.2, 0]); mesh(neckBelly, M.belly, neck1, [0, 0.2, 0.1], [0, 0, 0], [1, 1, 0.6]);
  const neck2 = node('neck2', neck1, [0, 0.37, 0], [0.1, 0, 0]);
  mesh(segGeo, M.skin, neck2, [0, 0.2, 0], [0, 0, 0], [0.97, 1, 0.97]); mesh(neckBelly, M.belly, neck2, [0, 0.2, 0.1], [0, 0, 0], [0.95, 1, 0.6]);
  const neck3 = node('neck3', neck2, [0, 0.37, 0], [-0.06, 0, 0]);
  mesh(segGeo, M.skin, neck3, [0, 0.2, 0], [0, 0, 0], [0.94, 1, 0.94]); mesh(neckBelly, M.belly, neck3, [0, 0.2, 0.1], [0, 0, 0], [0.9, 1, 0.6]);

  // big head
  const head = node('head', neck3, [0, 0.42, 0], [-0.28, 0, 0]);
  head.scale.setScalar(1.38);
  mesh(sph(0.5), M.skin, head, [0, 0.12, 0], [0, 0, 0], [1, 0.85, 1.05]);           // cranium
  mesh(sph(0.42), M.skin, head, [0, -0.02, 0.38], [0, 0, 0], [1.0, 0.62, 1.1]);      // snout (upper jaw)
  mesh(sph(0.36), M.mouth, head, [0, -0.22, 0.38], [0, 0, 0], [0.9, 0.32, 1.0]);     // mouth interior
  // upper teeth row
  const toothGeo = new THREE.CapsuleGeometry(0.042, 0.05, 6, 12);
  for (let i = 0; i < 11; i++) {
    const a = -1.35 + (2.7 * i) / 10;
    mesh(toothGeo, M.teeth, head, [0.335 * Math.sin(a), -0.245, 0.38 + 0.37 * Math.cos(a)], [0, a, 0], [1.15, 1, 0.8]);
  }
  // jaw
  const jaw = node('jaw', head, [0, -0.17, 0.05], [0.1, 0, 0]);
  mesh(sph(0.4), M.skin, jaw, [0, -0.13, 0.31], [0, 0, 0], [0.9, 0.38, 0.98]);
  mesh(sph(0.22), M.tongue, jaw, [0, -0.07, 0.36], [0, 0, 0], [1.1, 0.3, 1.2]);
  for (let i = 0; i < 9; i++) {
    const a = -1.25 + (2.5 * i) / 8;
    mesh(toothGeo, M.teeth, jaw, [0.315 * Math.sin(a), -0.02, 0.31 + 0.345 * Math.cos(a)], [0, a, 0], [1.1, 0.9, 0.8]);
  }

  // flower sunglasses
  const glasses = node('glasses', head, [0, 0.36, 0.585], [-0.18, 0, 0]);
  const fGeo = flowerGeometry(0.22);
  const lensGeo = new THREE.CircleGeometry(0.22 * 0.66, 40);
  for (const sx of [-1, 1]) {
    mesh(fGeo, M.glasses, glasses, [sx * 0.255, 0, 0], [0, sx * 0.18, 0]);
    mesh(lensGeo, M.lens, glasses, [sx * 0.255, 0, 0.005], [0, sx * 0.18, 0]);
    const glint = mesh(new THREE.CircleGeometry(0.018, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }), glasses, [sx * 0.255 - 0.07, 0.07, 0.02], [0, sx * 0.18, 0]);
    glint.castShadow = false;
    mesh(new THREE.BoxGeometry(0.03, 0.03, 0.55), M.glasses, glasses, [sx * 0.44, -0.06, -0.28], [-0.12, -sx * 0.25, 0]); // temples
  }
  mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.1, 12), M.glasses, glasses, [0, 0.06, 0.01], [0, 0, Math.PI / 2]); // bridge

  // floating cartoon eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.042, 0.2, 6, 14);
  mesh(browGeo, M.dark, head, [-0.27, 0.66, 0.46], [0.2, 0, Math.PI / 2 - 0.28]);
  mesh(browGeo, M.dark, head, [0.27, 0.66, 0.46], [0.2, 0, Math.PI / 2 + 0.28]);

  // red cap with white "M" patch (worn slightly back so the shades read)
  const cap = node('cap', head, [0, 0.22, -0.08], [-0.42, 0, 0]);
  mesh(new THREE.SphereGeometry(0.535, 44, 22, 0, Math.PI * 2, 0, Math.PI / 2), M.cap, cap, [0, 0, 0], [0, 0, 0], [1, 0.78, 1.06]);
  mesh(new THREE.TorusGeometry(0.535, 0.025, 8, 48), M.cap, cap, [0, 0.005, 0], [Math.PI / 2, 0, 0], [1, 1.06, 1]);
  mesh(new THREE.SphereGeometry(0.05, 16, 10), M.cap, cap, [0, 0.42, 0]);
  const brim = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.035, 36), M.cap, cap, [0, 0.03, -0.6], [-0.05, 0, 0], [1.1, 1, 0.75]);
  const patchTex = textTexture((g, w, h) => {
    g.fillStyle = '#D91F26'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.font = '900 210px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('M', w / 2, h / 2 + 10);
  });
  const patchMat = new THREE.MeshPhysicalMaterial({ map: patchTex, roughness: 0.5, clearcoat: 0.6, transparent: false });
  mesh(new THREE.SphereGeometry(0.542, 32, 16, Math.PI / 2 - 0.5, 1.0, 0.3, 0.62), patchMat, cap, [0, 0, 0], [0, 0, 0], [1, 0.78, 1.06]);

  // white headset with black boom mic
  const headset = node('headset', head, [0, 0.12, -0.02]);
  mesh(new THREE.TorusGeometry(0.585, 0.045, 14, 56, Math.PI), M.white, headset, [0, 0, 0], [0, 0, 0], [1, 1.08, 1]);
  for (const sx of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.13, 32), M.white, headset, [sx * 0.55, -0.04, 0], [0, 0, Math.PI / 2]);
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 28), M.pad, headset, [sx * 0.625, -0.04, 0], [0, 0, Math.PI / 2]);
  }
  const mic = node('mic', headset, [0.6, -0.06, 0.04]);
  const boom = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.03, -0.14, 0.24), new THREE.Vector3(-0.06, -0.26, 0.5), new THREE.Vector3(-0.2, -0.3, 0.66)]);
  mesh(new THREE.TubeGeometry(boom, 40, 0.028, 10), M.dark, mic);
  mesh(new THREE.SphereGeometry(0.075, 20, 14), M.dark, mic, [-0.21, -0.3, 0.67], [0, 0, 0], [1.2, 1, 1]);

  // stubby arms
  const handGeo = sph(0.13, 24, 18), upperGeo = new THREE.CapsuleGeometry(0.11, 0.16, 8, 18), clawGeo = new THREE.ConeGeometry(0.03, 0.08, 10);
  for (const [n, sx] of [['armL', 1], ['armR', -1]]) {
    const arm = node(n, spine, [sx * 0.46, 0.56, 0.12], [0, 0, sx * 0.55]);
    mesh(upperGeo, M.skin, arm, [0, -0.17, 0]);
    mesh(handGeo, M.skin, arm, [0, -0.36, 0.03]);
    for (const dx of [-0.06, 0, 0.06]) mesh(clawGeo, M.white, arm, [dx, -0.43, 0.1], [Math.PI * 0.75, 0, 0]);
  }
  // stubby legs
  const thighGeo = new THREE.CapsuleGeometry(0.17, 0.12, 8, 20), footGeo = sph(0.2, 28, 18), toeGeo = sph(0.05, 12, 10);
  for (const [n, sx] of [['legL', 1], ['legR', -1]]) {
    const leg = node(n, hips, [sx * 0.27, 0.02, 0]);
    mesh(thighGeo, M.skin, leg, [0, -0.2, 0]);
    mesh(footGeo, M.skin, leg, [0, -0.5, 0.08], [0, 0, 0], [1, 0.58, 1.35]);
    for (const dx of [-0.09, 0, 0.09]) mesh(toeGeo, M.white, leg, [dx, -0.52, 0.34], [0, 0, 0], [1, 0.8, 1]);
  }
  // short tail
  const tail1 = node('tail1', hips, [0, 0.12, -0.32], [-0.2, 0, 0]);
  mesh(sph(0.25, 28, 20), M.skin, tail1, [0, 0, -0.22], [0, 0, 0], [1, 0.9, 1.5]);
  const tail2 = node('tail2', tail1, [0, 0, -0.48], [-0.15, 0, 0]);
  mesh(new THREE.ConeGeometry(0.17, 0.46, 24), M.skin, tail2, [0, 0, -0.16], [-Math.PI / 2, 0, 0]);

  finishRoot(root); // v3.16.0 shared vinyl finish
  const rest = {};
  root.traverse((o) => { if (nodes[o.name] === o) rest[o.name] = { rot: o.rotation.clone(), pos: o.position.clone(), scl: o.scale.clone() }; });
  const clips = buildClips(nodes, rest);
  return { root, nodes, rest, clips };
}

// ---------- animation ----------
const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      let u = (t - t0) / (t1 - t0); u = u * u * (3 - 2 * u); // smoothstep ease
      return v0 + (v1 - v0) * u;
    }
  }
  return keys[keys.length - 1][1];
};
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;

const POSES = {
  idle: { duration: 2.0, fn(t) {
    const w = (TAU * t) / 2.0;
    return {
      hips: { p: [0, 0.018 * S(w), 0] }, spine: { r: [0.03 * S(w), 0, 0] },
      neck1: { r: [0.04 * S(w + 0.5), 0, 0.02 * S(w)] }, neck2: { r: [0.03 * S(w + 1), 0, 0] }, neck3: { r: [0.02 * S(w + 1.5), 0, 0] },
      head: { r: [-0.05 * S(w + 1.8), 0.06 * S(w), 0.04 * S(w + 0.3)] }, jaw: { r: [0.04 * (1 + S(2 * w)) / 2, 0, 0] },
      armL: { r: [0.06 * S(w), 0, 0.06 * S(w)] }, armR: { r: [0.06 * S(w + 0.4), 0, -0.06 * S(w)] },
      tail1: { r: [0, 0.28 * S(w), 0] }, tail2: { r: [0, 0.32 * S(w - 0.8), 0] }, mic: { r: [0.05 * S(w), 0, 0] },
    };
  } },
  run: { duration: 0.6, fn(t) {
    const w = (TAU * t) / 0.6;
    return {
      hips: { p: [0, 0.09 * Math.abs(S(w)) - 0.03, 0], r: [0, 0.12 * S(w), 0] },
      spine: { r: [0.28, -0.15 * S(w), 0.04 * S(w)] },
      neck1: { r: [0.15 + 0.05 * S(2 * w), 0.05 * S(w), 0] }, neck2: { r: [0.06, 0, 0] }, neck3: { r: [-0.1, 0, 0] },
      head: { r: [-0.32 + 0.07 * S(2 * w + 1), 0.08 * S(w), 0] }, jaw: { r: [0.18, 0, 0] },
      legL: { r: [0.95 * S(w), 0, 0], p: [0, 0.07 * Math.max(0, C(w)), 0] }, legR: { r: [-0.95 * S(w), 0, 0], p: [0, 0.07 * Math.max(0, -C(w)), 0] },
      armL: { r: [-1.0 * S(w), 0, 0.15] }, armR: { r: [1.0 * S(w), 0, -0.15] },
      tail1: { r: [0.18, 0.32 * S(w), 0] }, tail2: { r: [0.1, 0.38 * S(w - 1), 0] }, mic: { r: [0.15 * S(2 * w), 0, 0] },
    };
  } },
  jump: { duration: 1.3, fn(t) {
    const k = lerpKeys([[0, 0], [0.18, 1], [0.27, -0.8], [0.5, 0], [0.96, 0], [1.04, 1], [1.3, 0]], t);
    const air = lerpKeys([[0, 0], [0.25, 0], [0.45, 1], [0.85, 1], [1.0, 0], [1.3, 0]], t);
    let y = 0; if (t > 0.25 && t < 1.0) { const u = (t - 0.25) / 0.75; y = 6 * u * (1 - u); }
    return {
      root: { p: [0, y, 0], s: [1 + 0.15 * k, 1 - 0.22 * k, 1 + 0.15 * k] },
      hips: { p: [0, -0.08 * Math.max(0, k), 0] }, spine: { r: [0.15 * k - 0.1 * air, 0, 0] },
      neck1: { r: [-0.25 * k + 0.15 * air, 0, 0] }, neck2: { r: [-0.1 * k, 0, 0] }, head: { r: [0.2 * k - 0.25 * air, 0, 0] },
      jaw: { r: [0.35 * air, 0, 0] },
      legL: { r: [-0.6 * air + 0.3 * Math.max(0, k), 0, 0.1 * air] }, legR: { r: [-0.25 * air + 0.3 * Math.max(0, k), 0, -0.1 * air] },
      armL: { r: [-0.4 * air, 0, 1.4 * air - 0.2 * Math.max(0, k)] }, armR: { r: [-0.4 * air, 0, -1.4 * air + 0.2 * Math.max(0, k)] },
      tail1: { r: [0.5 * air - 0.2 * k, 0, 0] }, tail2: { r: [0.3 * air, 0, 0] }, mic: { r: [-0.4 * air, 0, 0] },
    };
  } },
  finisher: { duration: 3.0, fn(t) {
    const shout = t > 1.05 && t < 2.2 ? Math.min(1, (t - 1.05) / 0.08) * Math.min(1, (2.2 - t) / 0.15) : 0;
    const spinU = t < 0.1 ? 0 : t > 0.85 ? 1 : (t - 0.1) / 0.75;
    const spin = -2 * TAU * (spinU * spinU * (3 - 2 * spinU));
    const arms = lerpKeys([[0, 0], [0.3, 1.9], [0.9, 2.1], [1.05, 0.9], [2.2, 0.9], [2.7, 0], [3, 0]], t);
    const k = lerpKeys([[0, 0], [0.85, 0.4], [1.0, -0.45], [1.18, 0], [3, 0]], t);
    const lean = lerpKeys([[0, 0], [0.85, -1], [1.05, 1], [2.2, 0.9], [2.7, 0], [3, 0]], t);
    return {
      root: { s: [1 + 0.12 * k, 1 - 0.18 * k, 1 + 0.12 * k] },
      hips: { p: [0, lerpKeys([[0, 0], [0.8, -0.12], [1.0, -0.15], [1.08, 0.04], [2.2, 0.02], [2.7, 0], [3, 0]], t), 0.25 * Math.max(0, lean)] },
      spine: { r: [0.3 * lean, 0, 0] },
      neck1: { r: [0.42 * lean, 0, 0] }, neck2: { r: [0.3 * lean, 0, 0] }, neck3: { r: [0.18 * lean, 0, 0] },
      head: { r: [lerpKeys([[0, 0], [0.85, -0.5], [1.05, -0.12], [2.2, -0.15], [2.7, 0], [3, 0]], t), 0.06 * shout * S(t * 70), 0.07 * shout * S(t * 55 + 1)] },
      jaw: { r: [lerpKeys([[0, 0], [0.7, 0.1], [0.92, 0.25], [1.05, 0.8], [2.2, 0.72], [2.5, 0.1], [3, 0]], t), 0, 0] },
      mic: { r: [spin, 0, 0] },
      armL: { r: [-0.3 * arms / 2, 0, arms] }, armR: { r: [-0.3 * arms / 2, 0, -arms] },
      legL: { r: [0.35 * shout, 0, 0.15 * shout] }, legR: { r: [-0.35 * shout, 0, -0.15 * shout] },
      tail1: { r: [0.45 * shout, 0.4 * shout * S(t * 40), 0] }, tail2: { r: [0.3 * shout, 0.5 * shout * S(t * 40 - 1), 0] },
    };
  } },
};

const ANIM_NODES = ['root', 'hips', 'spine', 'neck1', 'neck2', 'neck3', 'head', 'jaw', 'mic', 'armL', 'armR', 'legL', 'legR', 'tail1', 'tail2'];

function buildClips(nodes, rest) {
  const clips = {};
  const fps = 30;
  for (const [name, def] of Object.entries(POSES)) {
    const n = Math.round(def.duration * fps);
    const times = []; const rot = {}, pos = {}, scl = {};
    for (const nn of ANIM_NODES) { rot[nn] = []; pos[nn] = []; scl[nn] = []; }
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * def.duration; times.push(t);
      const pose = def.fn(t);
      for (const nn of ANIM_NODES) {
        const r0 = rest[nn], d = pose[nn] || {};
        const dr = d.r || [0, 0, 0], dp = d.p || [0, 0, 0], ds = d.s || [1, 1, 1];
        e.set(r0.rot.x + dr[0], r0.rot.y + dr[1], r0.rot.z + dr[2]); q.setFromEuler(e);
        rot[nn].push(q.x, q.y, q.z, q.w);
        pos[nn].push(r0.pos.x + dp[0], r0.pos.y + dp[1], r0.pos.z + dp[2]);
        scl[nn].push(r0.scl.x * ds[0], r0.scl.y * ds[1], r0.scl.z * ds[2]);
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

// ---------- finisher VFX: Drive-Thru Liquidation ----------
export const FINISHER_IMPACT = 1.05;
export function createFinisherFX(scene, character) {
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const add = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const ringV = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 12, 80), add(0xFFD21A));
  const ringV2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 80), add(0xFF3030));
  const ringG = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 12, 96), add(0xFF2A2A)); ringG.rotation.x = Math.PI / 2;
  const ringG2 = new THREE.Mesh(new THREE.TorusGeometry(1, 0.07, 12, 96), add(0xFFD21A)); ringG2.rotation.x = Math.PI / 2;
  const burst = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), add(0xFFE680));
  group.add(ringV, ringV2, ringG, ringG2, burst);
  const light = new THREE.PointLight(0xFFB020, 0, 12, 1.5); group.add(light);

  const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, ...o });
  const mTex = textTexture((g, w, h) => {
    g.fillStyle = '#E01B22'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, TAU); g.fill();
    g.fillStyle = '#FFC72C'; g.font = '900 190px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', w / 2, h / 2 + 12);
  });
  const projectiles = [];
  const N = 16;
  for (let i = 0; i < N; i++) {
    const p = new THREE.Group(); const type = i % 3;
    if (type === 0) { // burger
      p.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 12, 0, TAU, 0, Math.PI / 2), std(0xE9A23B)).translateY(0.04));
      p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.05, 20), std(0xFFC72C)).translateY(0.02));
      p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.07, 20), std(0x5A2E14)).translateY(-0.03));
      p.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.07, 20), std(0xE9A23B)).translateY(-0.1));
    } else if (type === 1) { // red liquidation candle
      p.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), std(0xFF2A3A, { emissive: 0x550008 })));
      p.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), std(0xFF2A3A)));
    } else { // golden M token
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 28), [std(0xFFC72C, { metalness: 0.6, roughness: 0.3 }), new THREE.MeshStandardMaterial({ map: mTex }), new THREE.MeshStandardMaterial({ map: mTex })]);
      disc.rotation.x = Math.PI / 2; p.add(disc);
    }
    p.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    const a = (i / N) * TAU + 0.2;
    p.userData = { dir: new THREE.Vector3(Math.sin(a), 0.25 + 0.35 * ((i * 7) % 5) / 5, Math.cos(a)).normalize(), spin: 4 + (i % 4) * 2, delay: (i % 4) * 0.03 };
    group.add(p); projectiles.push(p);
  }
  const mouth = new THREE.Vector3(); const origin = new THREE.Vector3();
  function update(ft) {
    const on = ft >= FINISHER_IMPACT && ft < 3.0;
    group.visible = ft >= 0 && ft < 3.0;
    if (!group.visible) return { shake: 0, flash: 0 };
    character.nodes.jaw.getWorldPosition(mouth);
    origin.copy(mouth).add(new THREE.Vector3(0, 0, 0.35));
    const u = (ft - FINISHER_IMPACT);
    // charge glow during windup at mic
    const charge = ft < FINISHER_IMPACT ? Math.max(0, (ft - 0.3) / 0.75) : Math.max(0, 1 - u / 0.2);
    burst.position.copy(origin); burst.scale.setScalar(0.05 + (on ? 0.4 + u * 3 : 0.25 * charge));
    burst.material.opacity = on ? Math.max(0, 0.9 - u * 3) : 0.5 * charge; burst.visible = burst.material.opacity > 0.01;
    const ringAnim = (m, delay, maxR, fade) => {
      const v = u - delay; m.visible = on && v > 0 && v < fade;
      if (!m.visible) return; const e = 1 - Math.pow(1 - v / fade, 3);
      m.scale.setScalar(0.3 + maxR * e); m.material.opacity = 1 - v / fade;
    };
    ringV.position.copy(origin); ringV2.position.copy(origin);
    ringAnim(ringV, 0, 5, 0.9); ringAnim(ringV2, 0.12, 6.5, 1.0);
    const rp = new THREE.Vector3(); character.root.getWorldPosition(rp);
    ringG.position.set(rp.x, rp.y + 0.06, rp.z); ringG2.position.set(rp.x, rp.y + 0.08, rp.z);
    ringAnim(ringG, 0.02, 7, 1.0); ringAnim(ringG2, 0.18, 8, 1.1);
    light.position.copy(origin); light.intensity = on ? 60 * Math.max(0, 1 - u / 0.6) : 15 * charge;
    for (const p of projectiles) {
      const v = u - p.userData.delay; p.visible = on && v > 0 && v < 1.5;
      if (!p.visible) continue;
      const e = 1 - Math.pow(1 - Math.min(1, v / 1.2), 2.2);
      p.position.copy(origin).addScaledVector(p.userData.dir, 0.3 + 5.2 * e); p.position.y -= 1.2 * v * v;
      p.rotation.set(v * p.userData.spin, v * p.userData.spin * 0.7, v * 2);
      p.scale.setScalar(Math.min(1, v / 0.08) * (v > 1.2 ? Math.max(0, 1 - (v - 1.2) / 0.3) : 1) * 1.3);
    }
    const shake = on ? 0.16 * Math.exp(-u * 2.5) : 0.02 * charge;
    const flash = on ? Math.max(0, 1 - u / 0.22) : 0;
    return { shake, flash };
  }
  update(-1);
  return { group, update };
}

export const build = buildLewtenantRex;
