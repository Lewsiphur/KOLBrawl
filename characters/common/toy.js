// Shared big-headed vinyl-toy fighter builder (same rig/clip contract as Rex & Frisk).
// A character file calls makeToyFighter(spec) and re-exports build / createFinisherFX / CHARACTER / FINISHER_IMPACT / prepareExport.
import * as THREE from 'three';
import { finishRoot } from './finish.js';
const S = Math.sin, C = Math.cos, TAU = Math.PI * 2;
export const lerpKeys = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; const u = (t - t0) / (t1 - t0 || 1); const e = u * u * (3 - 2 * u); return v0 + (v1 - v0) * e; }
  return keys[keys.length - 1][1];
};
function rng(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function makeToyFighter(spec) {
  const IMPACT = spec.impact || 1.0, DUR = spec.duration || 2.4;
  const CHARACTER = { id: spec.id, name: spec.name, handle: spec.handle, game: 'KOL Brawl', finisher: spec.finisherName || 'TODO Ultimate', placeholderMoves: !spec.finisherPose };

  function build() {
    const c = Object.assign({ skin: 0xE8B896, hair: 0x3a2a1e, top: 0x666a72, pants: 0x2b2f3a, shoe: 0x1b1b20, sole: 0xf2f2f2, accent: 0xffc21a, eye: 0xffffff, pupil: 0x1a1410, brow: null, mouth: 0x5a1e22 }, spec.colors || {});
    const mats = [];
    const mat = (color, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.65, clearcoatRoughness: 0.28, ...o }); mats.push(m); return m; };
    const M = {
      skin: mat(c.skin, { roughness: 0.5, clearcoat: 0.45 }), hair: mat(c.hair, { roughness: 0.6, clearcoat: 0.3, clearcoatRoughness: 0.5 }),
      top: mat(c.top, { roughness: 0.65, clearcoat: 0.2 }), pants: mat(c.pants, { roughness: 0.6, clearcoat: 0.25 }), shoe: mat(c.shoe), sole: mat(c.sole),
      eye: mat(c.eye, { roughness: 0.2, clearcoat: 1 }), pupil: mat(c.pupil, { roughness: 0.15, clearcoat: 1 }), shine: mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 1.0, roughness: 0.1 }),
      brow: mat(c.brow ?? c.hair, { roughness: 0.6 }), mouth: mat(c.mouth, { roughness: 0.6 }), tooth: mat(0xffffff, { roughness: 0.2 }), tongue: mat(0xe0606a),
      accent: mat(c.accent), white: mat(0xf4f4f4, { roughness: 0.5 }), dark: mat(0x16161c, { roughness: 0.45 }),
      lid: mat(new THREE.Color(c.skin).multiplyScalar(0.86).getHex(), { roughness: 0.5, clearcoat: 0.45 }),
      stub: mat(new THREE.Color(c.skin).lerp(new THREE.Color(c.hair), 0.45).getHex(), { roughness: 0.85, clearcoat: 0.05 }),
    };
    M.skin.userData.matKind = 'skin'; M.lid.userData.matKind = 'skin';
    M.hair.userData.matKind = 'hair'; M.brow.userData.matKind = 'hair';
    M.top.userData.matKind = 'cloth'; M.pants.userData.matKind = 'cloth';
    const outlineMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.BackSide });
    const nodes = {}, outlines = [];
    const node = (name, parent, pos = [0, 0, 0], rot = [0, 0, 0]) => { const g = new THREE.Group(); g.name = name; g.position.set(...pos); g.rotation.set(...rot); if (parent) parent.add(g); nodes[name] = g; return g; };
    const mesh = (geo, m, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], outline = 0) => {
      const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scl); o.castShadow = true; o.receiveShadow = true; parent.add(o);
      if (outline) { const ol = new THREE.Mesh(geo, outlineMat); ol.scale.setScalar(1 + outline); ol.castShadow = false; ol.userData.outline = true; o.add(ol); outlines.push(ol); }
      return o;
    };
    const sph = (r, w = 32, h = 22) => new THREE.SphereGeometry(r, w, h);
    const cap = (r, l, a = 8, b = 18) => new THREE.CapsuleGeometry(r, l, a, b);
    const tube = (pts, r, m, parent, seg = 24) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 8, false), m, parent);
    const R = rng(spec.seed || 7);
    // v3.16.0 feathered alpha masks: stubble shells and hair fades blend into the skin instead of ending on a hard seam
    const featherTex = canvasTex(64, 64, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / (w - 1), v = y / (h - 1); const e = Math.min(u, 1 - u, v, 1 - v); const a = Math.max(0, Math.min(1, e / 0.14)); const i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = Math.round(255 * a * a * (3 - 2 * a)); } g.putImageData(d, 0, 0); });
    const fadeTex = canvasTex(8, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const softMat = (color, tex) => { const m = mat(color, { map: tex, transparent: true, depthWrite: false, roughness: 0.82, clearcoat: 0.0 }); m.userData.toyFinished = true; return m; }; // no rim/sheen on blend shells
    const K = { THREE, M, mat, node, mesh, sph, cap, tube, nodes, R, c, canvasTex, featherTex, fadeTex, softMat };

    const root = node('root', null);
    root.userData = { character: spec.name, handle: spec.handle, game: 'KOL Brawl', finisher: CHARACTER.finisher };
    const hips = node('hips', root, [0, 0.55, 0]);
    const bulk = spec.bulk || 1;
    mesh(sph(0.26), M.pants, hips, [0, 0.04, 0], [0, 0, 0], [1.15 * bulk, 0.8, 0.95 * bulk], 0.05);
    const legGeo = cap(0.12 * bulk, 0.2), shoeGeo = sph(0.16, 26, 16);
    const hemM = mat(new THREE.Color(c.pants).multiplyScalar(0.72).getHex(), { roughness: 0.7, clearcoat: 0.1 });
    for (const [n, sx] of [['legL', 1], ['legR', -1]]) {
      const leg = node(n, hips, [sx * 0.15 * bulk, 0, 0]);
      mesh(legGeo, M.pants, leg, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], 0.06);
      mesh(shoeGeo, M.shoe, leg, [0, -0.43, 0.06], [0, 0, 0], [1, 0.62, 1.45], 0.05);
      mesh(shoeGeo, M.sole, leg, [0, -0.5, 0.06], [0, 0, 0], [1.05, 0.25, 1.5]);
      if (spec.cuffs !== false) mesh(new THREE.TorusGeometry(0.118 * bulk, 0.022, 10, 28), hemM, leg, [0, -0.33, 0], [Math.PI / 2, 0, 0]); // v3.16.0 pant hem
    }
    const spine = node('spine', hips, [0, 0.05, 0]);
    K.torso = mesh(cap(0.3 * bulk, 0.22, 10, 26), M.top, spine, [0, 0.33, 0], [0, 0, 0], [1.1, 1, 0.85], 0.04);
    const sleeveM = spec.sleeve ? mat(spec.sleeve, { roughness: 0.6, clearcoat: 0.2 }) : M.top;
    const handM = spec.hand ? mat(spec.hand) : M.skin;
    const cuffM = mat(new THREE.Color(spec.sleeve ?? c.top).multiplyScalar(0.78).getHex(), { roughness: 0.7, clearcoat: 0.1 });
    for (const [n, sx] of [['armL', 1], ['armR', -1]]) {
      const arm = node(n, spine, [sx * 0.33 * bulk, 0.55, 0], [0, 0, sx * 0.32]);
      mesh(cap(0.085 * bulk, 0.28, 8, 16), sleeveM, arm, [0, -0.2, 0], [0, 0, 0], [1, 1, 1], 0.06);
      mesh(sph(0.095, 20, 14), handM, arm, [0, -0.44, 0.02], [0, 0, 0], [1, 1.05, 1], 0.06);
      if (spec.cuffs !== false) mesh(new THREE.TorusGeometry(0.084 * bulk, 0.02, 10, 26), cuffM, arm, [0, -0.345, 0], [Math.PI / 2, 0, 0]); // v3.16.0 sleeve cuff
      mesh(sph(0.04, 12, 10), handM, arm, [-sx * 0.07, -0.4, 0.06]);
      node(n === 'armL' ? 'handL' : 'handR', arm, [0, -0.46, 0.04]);
    }
    const neck = node('neck', spine, [0, 0.74, 0]);
    mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.16, 18), M.skin, neck, [0, 0.07, 0]);
    const head = node('head', neck, [0, 0.12, 0]);
    Object.assign(K, { root, hips, spine, neck, head });
    // ---- outfit ----
    const top = spec.topStyle || 'tee';
    if (top === 'tee' || top === 'henley') mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 28), M.top, spine, [0, 0.66, 0.01], [Math.PI / 2, 0, 0]);
    if (top === 'henley') { mesh(new THREE.BoxGeometry(0.07, 0.22, 0.03), M.top, spine, [0, 0.55, 0.255]); for (let i = 0; i < 3; i++) mesh(sph(0.016, 10, 8), M.white, spine, [0, 0.62 - i * 0.07, 0.275]); }
    if (top === 'suit' || top === 'vest') {
      const shirt = spec.shirt ?? 0xf4f4f4; const sm = mat(shirt, { roughness: 0.55 });
      mesh(new THREE.CylinderGeometry(0.0, 0.17, 0.34, 3, 1), sm, spine, [0, 0.5, 0.235], [Math.PI, 0, 0], [1, 1, 0.25]);
      mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.1, 24), sm, spine, [0, 0.68, 0]);
      if (spec.tie !== null) { const tm = mat(spec.tie ?? 0x22222a); mesh(new THREE.BoxGeometry(0.07, 0.26, 0.03), tm, spine, [0, 0.5, 0.27], [-0.12, 0, 0]); mesh(sph(0.04, 12, 10), tm, spine, [0, 0.64, 0.25]); }
      for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.09, 0.3, 0.035), top === 'vest' ? M.top : mat(new THREE.Color(c.top).multiplyScalar(0.85).getHex()), spine, [sx * 0.1, 0.5, 0.262], [-0.1, 0, sx * 0.38]);
      if (top === 'vest') { // v3.16.0: V-neck trim running from the shoulders down to the sternum, plus a matching hem band
        const tm = mat(spec.trim ?? 0x7a1f2b, { roughness: 0.62 });
        for (const sx of [1, -1]) tube([[sx * 0.2, 0.655, 0.17], [sx * 0.14, 0.58, 0.245], [sx * 0.07, 0.48, 0.282], [sx * 0.012, 0.395, 0.294]], 0.02, tm, spine, 20);
        mesh(sph(0.026, 12, 8), tm, spine, [0, 0.392, 0.292], [0, 0, 0], [1, 1, 0.7]);
        mesh(new THREE.TorusGeometry(0.33, 0.022, 8, 40), tm, spine, [0, 0.13, 0], [Math.PI / 2, 0, 0], [1.0, 0.79, 1]);
      }
    }
    if (top === 'hoodie') {
      mesh(new THREE.TorusGeometry(0.2, 0.09, 12, 30), M.top, spine, [0, 0.66, -0.06], [Math.PI / 2 - 0.3, 0, 0], [1.1, 1, 1], 0.04);
      for (const sx of [1, -1]) tube([[sx * 0.06, 0.62, 0.25], [sx * 0.07, 0.48, 0.28], [sx * 0.065, 0.4, 0.28]], 0.012, M.white, spine);
      mesh(new THREE.BoxGeometry(0.34, 0.12, 0.04), mat(new THREE.Color(c.top).multiplyScalar(0.9).getHex()), spine, [0, 0.22, 0.25], [-0.15, 0, 0]);
    }
    if (top === 'jacket') {
      mesh(new THREE.TorusGeometry(0.19, 0.06, 10, 28), M.top, spine, [0, 0.66, 0.0], [Math.PI / 2 - 0.2, 0, 0], [1.1, 1, 1], 0.04);
      mesh(new THREE.BoxGeometry(0.02, 0.42, 0.02), M.dark, spine, [0, 0.4, 0.262]);
      for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.12, 0.1, 0.03), mat(new THREE.Color(c.top).multiplyScalar(0.88).getHex()), spine, [sx * 0.14, 0.24, 0.25], [-0.1, 0, 0]);
    }
    if (spec.necklace) spec.necklace.forEach((col, k) => { const bm = mat(col, { roughness: 0.2, clearcoat: 1 }); const n = 16 + k * 2, rx = 0.2 + k * 0.03, dy = k * 0.04;
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU, fr = Math.max(0, C(a)); const z = C(a) * (0.2 + 0.08 * fr) + 0.02; const y = 0.68 - dy - fr * fr * (0.1 + k * 0.05); mesh(sph(0.032 + 0.006 * (k % 2), 10, 8), bm, spine, [S(a) * (rx + 0.04 * fr), y, z]); } });
    buildHead(K, spec);
    if (spec.extras) spec.extras(K);
    finishRoot(root); // v3.16.0 shared vinyl finish (glossy / satin / cloth separation + fresnel rim)
    const rest = {};
    root.traverse((o) => { if (nodes[o.name] === o) rest[o.name] = { rot: o.rotation.clone(), pos: o.position.clone(), scl: o.scale.clone() }; });
    const ch = { root, nodes, rest, outlines };
    ch.clips = buildClips(nodes, rest, spec);
    return ch;
  }
  function prepareExport(ch) { const parents = ch.outlines.map((o) => o.parent); ch.outlines.forEach((o) => o.parent.remove(o)); return () => ch.outlines.forEach((o, i) => parents[i].add(o)); }
  function createFinisherFX(scene, character) { return spec.finisherFX ? spec.finisherFX(scene, character, FXK, IMPACT, DUR) : genericFinisherFX(scene, character, spec, IMPACT, DUR); }
  return { CHARACTER, FINISHER_IMPACT: IMPACT, build, prepareExport, createFinisherFX };
}

// ---------------- head / face / hair ----------------
function buildHead(K, spec) {
  const { THREE, M, mat, node, mesh, sph, cap, tube, head, R, c } = K;
  const f = spec.face || {};
  const cat = spec.ears === 'cat';
  const jawW = f.jaw || 1;
  mesh(sph(0.5, 44, 30), M.skin, head, [0, 0.5, 0], [0, 0, 0], [1.0, 1.06, 0.95], 0.035);
  mesh(sph(0.34), M.skin, head, [0, 0.27, 0.13], [0.2, 0, 0], [1.05 * jawW, 0.8 + (jawW - 1) * 0.6, 1.0]);
  if (f.chin) mesh(sph(0.16), M.skin, head, [0, 0.12, 0.3], [0, 0, 0], [1.6, 0.7, 1]);
  if (cat) {
    for (const sx of [1, -1]) { const e = mesh(new THREE.ConeGeometry(0.16, 0.32, 4), M.skin, head, [sx * 0.3, 0.98, -0.02], [0, Math.PI / 4, -sx * 0.45], [1, 1, 0.6], 0.05);
      mesh(new THREE.ConeGeometry(0.1, 0.22, 4), mat(0xF3A0A8), head, [sx * 0.3, 0.96, 0.03], [0, Math.PI / 4, -sx * 0.45], [1, 1, 0.4]); }
    for (const sx of [1, -1]) mesh(sph(0.11), M.white, head, [sx * 0.08, 0.34, 0.43], [0, 0, 0], [1, 0.8, 0.8]);
    mesh(sph(0.05), mat(0xE47A8A), head, [0, 0.42, 0.5], [0.3, 0, 0], [1.3, 0.8, 0.8]);
    for (const sx of [1, -1]) for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), M.dark, head, [sx * 0.33, 0.36 + i * 0.04, 0.4], [0, 0, Math.PI / 2 + sx * (i - 1) * 0.12]);
  } else {
    for (const sx of [1, -1]) { mesh(sph(0.13, 22, 16), M.skin, head, [sx * 0.5, 0.46, -0.01], [0, 0, 0], [0.42, 1.0, 0.8], 0.06); mesh(new THREE.TorusGeometry(0.065, 0.02, 8, 20), M.lid, head, [sx * 0.53, 0.47, 0], [0, Math.PI / 2, 0]); }
    mesh(sph(0.055, 16, 12), M.skin, head, [0, 0.42, 0.5], [0.35, 0, 0], [0.95 * (f.nose || 1), 1.35, 1.15]);
    mesh(sph(0.045, 14, 10), M.skin, head, [0, 0.385, 0.525], [0, 0, 0], [1.25 * (f.nose || 1), 0.85, 1]);
  }
  // eyes
  const big = f.bigEyes ? 1.45 : 1, ey = f.eyeY ?? 0.55, ex = (f.eyeX ?? 0.175) * (f.bigEyes ? 1.1 : 1);
  if (!f.hideEyes) for (const sx of [1, -1]) {
    const eye = node(sx > 0 ? 'eyeL' : 'eyeR', head, [sx * ex, ey, 0.4], [0, sx * 0.3, 0]); eye.scale.set(1.05, f.bigEyes ? 1.25 : 1.0, 0.5);
    mesh(sph(0.13 * big, 30, 20), M.eye, eye);
    const pr = (f.bigEyes ? 0.1 : 0.06) * big * 0.8, look = f.look || [0, 0];
    mesh(sph(pr, 20, 14), M.pupil, eye, [look[0] * 0.05, -0.01 + look[1] * 0.04, 0.12 * big - 0.01], [0, 0, 0], [1, 1.1, 0.45]);
    mesh(sph(pr * 0.35, 10, 8), M.shine, eye, [look[0] * 0.05 + pr * 0.4, pr * 0.45, 0.13 * big + 0.005], [0, 0, 0], [1, 1, 0.4]);
    const lid = f.lids ?? 0.25;
    if (lid > 0.01) mesh(new THREE.SphereGeometry(0.137 * big, 30, 10, 0, Math.PI * 2, 0, Math.PI * (0.18 + 0.32 * lid)), M.lid, eye, [0, 0, 0], [-0.25, 0, -sx * (f.lidTilt || 0)]);
    mesh(new THREE.TorusGeometry(0.132 * big, 0.011, 6, 36, Math.PI * 1.1), M.dark, eye, [0, 0, 0.02], [0, 0, Math.PI * 0.95]);
  }
  // brows
  if (!f.noBrows) { const bg = cap(0.04 * (f.browW || 1), 0.2, 6, 12); const bt = f.browTilt || 0;
    for (const sx of [1, -1]) mesh(bg, M.brow, head, [sx * ex, ey + (f.browY ?? 0.2) * (f.bigEyes ? 1.15 : 1), 0.44 - (f.browIn || 0)], [0.2, sx * 0.3, Math.PI / 2 + sx * (0.12 + bt)], [1, 1, 0.75]); }
  // mouth
  const jaw = node('jaw', head, [f.mouthX || 0, f.mouthY ?? 0.26, 0.44 + (f.mouthZ || 0)]);
  if (f.smile) { mesh(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), M.mouth, jaw, [0, 0.02, 0], [0, 0, 0], [1.4 * f.smile, 0.9, 0.5], 0.06); mesh(new THREE.BoxGeometry(0.2 * f.smile, 0.035, 0.03), M.tooth, jaw, [0, 0.005, 0.03]); }
  else mesh(sph(0.06, 20, 12), M.mouth, jaw, [0, 0, 0], [0, 0, f.smirk || 0], [1.4, 0.45, 0.45], 0.08);
  // facial hair
  const fh = f.facialColor != null ? mat(f.facialColor, { roughness: 0.7 }) : M.hair;
  if (f.stubble || f.beard) {
    const bm = f.beard ? fh : M.stub, s = f.beard ? (f.beardShape === 'tapered' ? 1.04 : 1.06) : 1.015;
    mesh(new THREE.SphereGeometry(0.5, 40, 16, Math.PI * 0.5 - 1.5, 3.0, Math.PI * 0.6, Math.PI * 0.32), bm, head, [0, 0.5, 0.01], [0, 0, 0], [s * jawW, s * 1.06, s * 0.95]);
    mesh(new THREE.SphereGeometry(0.34, 36, 14, Math.PI * 0.5 - 1.4, 2.8, Math.PI * 0.45, Math.PI * 0.4), bm, head, [0, 0.27, 0.13], [0.2, 0, 0], [1.05 * s * jawW, 0.8 * s + (jawW - 1) * 0.6, s]);
    if (f.beard && f.beardShape === 'tapered') { // v3.16.0: tapered full beard following the jaw down to a rounded point
      const g = new THREE.SphereGeometry(0.24, 40, 28), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.24; const t = y < 0 ? 1 + y * 0.52 : 1 - y * 0.08; P.setX(i, P.getX(i) * t); P.setZ(i, P.getZ(i) * (y < 0 ? 1 + y * 0.3 : 1)); }
      g.computeVertexNormals();
      mesh(g, fh, head, [0, 0.12, 0.29], [0.4, 0, 0], [1.3 * (f.beard || 1), 1.05, 0.74], 0.03);
    } else if (f.beard) mesh(sph(0.2), fh, head, [0, 0.08, 0.33], [0.3, 0, 0], [1.5 * (f.beard || 1), 0.9 * (f.beard || 1), 0.9]);
  }
  if (f.mustache) for (const sx of [1, -1]) mesh(cap(0.028 * f.mustache, 0.1, 6, 10), fh, head, [sx * 0.06, 0.335, 0.5], [0, -sx * 0.4, Math.PI / 2 + sx * 0.28], [1, 1, 0.8]);
  if (f.whiskers) for (const sx of [1, -1]) tube([[sx * 0.08, 0.34, 0.5], [sx * 0.15, 0.25, 0.5], [sx * 0.17, 0.0, 0.45], [sx * 0.16, -0.32, 0.42]], 0.028, M.white, head);
  buildHair(K, spec);
}

function buildHair(K, spec) {
  const { THREE, M, mat, node, mesh, sph, head, R } = K;
  const style = spec.hair || 'none';
  const hair = node('hair', head, [0, 0.5, 0]);
  if (style === 'none') return;
  const capR = style === 'buzz' ? 0.505 : style === 'crop' ? 0.515 : 0.525;
  mesh(new THREE.SphereGeometry(capR, 40, 20, 0, Math.PI * 2, 0, Math.PI * (style === 'buzz' ? 0.42 : 0.5)), M.hair, hair, [0, 0.02, -0.03], [-0.45, 0, 0], [1.0, 1.06, 1.0], 0.025);
  const blobs = (n, r0, r1, minY, shell) => {
    for (let i = 0; i < n; i++) {
      const u = R(), v = R(); const th = Math.acos(1 - 2 * u), ph = v * Math.PI * 2;
      const d = new THREE.Vector3(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
      if (d.y < minY) continue; if (d.z > 0.5 && d.y < (style === 'crop' ? 0.5 : 0.62)) continue; if (d.z > 0.0 && d.y < 0.25 && Math.abs(d.x) > 0.6) continue;
      const r = r0 + (r1 - r0) * R(); mesh(sph(r, 14, 10), M.hair, hair, [d.x * shell, d.y * shell * 1.06 + 0.02, d.z * shell - 0.03]);
    }
  };
  if (style === 'curly') blobs(150, 0.08, 0.13, -0.15, 0.53);
  if (style === 'crop') blobs(230, 0.05, 0.075, -0.1, 0.525);
  if (style === 'wavy') { blobs(60, 0.11, 0.16, -0.05, 0.5); for (const [x, z] of [[-0.2, 0.36], [0.05, 0.42], [0.25, 0.35]]) mesh(sph(0.16, 16, 12), M.hair, hair, [x, 0.38, z], [0.6, 0, x], [1.2, 0.7, 1]); }
  if (style === 'short') { // short buzz with a clean hairline (cap sits just outside the head shell, no z-fighting)
    hair.children.length = 0;
    mesh(new THREE.SphereGeometry(0.538, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.4), M.hair, hair, [0, 0.0, -0.02], [-0.12, 0, 0], [0.965, 1.02, 0.93], 0.02);
    if (spec.fade) mesh(new THREE.SphereGeometry(0.548, 64, 16, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.12), K.softMat(M.stub.color.getHex(), K.fadeTex), hair, [0, 0.0, -0.02], [-0.12, 0, 0], [0.965, 1.02, 0.93]);
  }
  if (style === 'buzz' && spec.fade) mesh(new THREE.SphereGeometry(0.503, 40, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.14), K.softMat(K.M.stub.color.getHex(), K.fadeTex), hair, [0, 0.02, -0.03], [-0.45, 0, 0], [1.0, 1.06, 1.0]);
  if (style === 'swept') { mesh(sph(0.3, 24, 16), M.hair, hair, [0, 0.38, 0.06], [-0.4, 0, 0], [1.45, 0.75, 1.5]); }
  if (style === 'messy') for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22; mesh(new THREE.ConeGeometry(0.09, 0.34, 8), M.hair, hair, [S2(a) * 0.48, 0.08 + 0.05 * (i % 2), 0.28 + C2(a) * 0.12], [1.9 + 0.2 * R(), 0, -a * 0.9], [1, 1, 0.7]); }
}
const S2 = Math.sin, C2 = Math.cos;
// ---- accessories usable from spec.extras ----
export function addCap(K, color = 0x111116, stripe = null) {
  const { THREE, mat, mesh, nodes } = K; const m = mat(color, { roughness: 0.55, clearcoat: 0.3 }); const h = nodes.head;
  mesh(new THREE.SphereGeometry(0.56, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), m, h, [0, 0.6, -0.02], [-0.18, 0, 0], [1.0, 0.85, 1.02], 0.025);
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 36, 1, false, -Math.PI * 0.5, Math.PI), m, h, [0, 0.64, 0.33], [0.12, 0, 0], [1, 1, 1.05], 0.03);
  mesh(new THREE.SphereGeometry(0.05, 12, 8), m, h, [0, 1.07, -0.08]);
  if (stripe) mesh(new THREE.TorusGeometry(0.555, 0.022, 8, 48, Math.PI * 0.6), stripe, h, [0, 0.64, -0.02], [Math.PI / 2 - 0.18, 0, Math.PI * 0.2], [1, 1.02, 1]);
}
export function addGlasses(K, rim = 0x111111, lens = 0x88ccff, opacity = 0.55) {
  const { THREE, mat, mesh, nodes } = K; const rm = mat(rim, { metalness: 0.4, roughness: 0.25 }); const lm = mat(lens, { transparent: true, opacity, roughness: 0.05 });
  for (const sx of [1, -1]) { mesh(new THREE.TorusGeometry(0.135, 0.018, 10, 32), rm, nodes.head, [sx * 0.18, 0.55, 0.47], [0, sx * 0.25, 0]); mesh(new THREE.CircleGeometry(0.13, 28), lm, nodes.head, [sx * 0.18, 0.55, 0.468], [0, sx * 0.25, 0]); }
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 8), rm, nodes.head, [0, 0.57, 0.5], [0, 0, Math.PI / 2]);
}

// ---------------- clips ----------------
const ANIM_NODES = ['root', 'hips', 'spine', 'neck', 'head', 'jaw', 'hair', 'armL', 'armR', 'legL', 'legR'];
function poses(spec) {
  const IMP = spec.impact || 1.0, DUR = spec.duration || 2.4, sw = spec.swagger || 1;
  return {
    idle: { duration: 2.0, fn(t) { const w = (TAU * t) / 2; return {
      root: { p: [0, 0.14 + 0.05 * S(w), 0], r: [0, 0, 0.03 * S(w) * sw], s: [1 + 0.015 * S(2 * w), 1 - 0.02 * S(2 * w), 1 + 0.015 * S(2 * w)] },
      spine: { r: [-0.05 + 0.025 * S(w + 1), 0.05 * S(w) * sw, 0] }, head: { r: [0.05 * S(w + 1), 0.12 * S(w), 0.04 * S(w) * sw] }, hair: { r: [0.04 * S(w + 0.7), 0, 0] },
      armL: { r: [0.1 * S(w + 1), 0, 0.1 * S(w)] }, armR: { r: [0.1 * S(w + 1.4), 0, -0.1 * S(w)] },
      legL: { r: [0.12 * S(w + 0.5), 0, 0.05] }, legR: { r: [-0.1 * S(w + 0.2), 0, -0.05] } }; } },
    run: { duration: 0.6, fn(t) { const w = (TAU * t) / 0.6; return {
      root: { p: [0, 0.06 + 0.07 * Math.abs(S(w)), 0], s: [1, 1 + 0.04 * Math.abs(S(w)), 1] },
      hips: { r: [0, 0.15 * S(w), 0] }, spine: { r: [-0.15, -0.2 * S(w), 0.03 * S(w)] }, head: { r: [-0.1 + 0.05 * S(2 * w), 0.15 * S(w), 0] },
      armL: { r: [-0.9 * S(w), 0, 0.25] }, armR: { r: [0.9 * S(w), 0, -0.25] },
      legL: { r: [0.9 * S(w), 0, 0], p: [0, 0.06 * Math.max(0, C(w)), 0] }, legR: { r: [-0.9 * S(w), 0, 0], p: [0, 0.06 * Math.max(0, -C(w)), 0] } }; } },
    jump: { duration: 1.3, fn(t) {
      const k = lerpKeys([[0, 0], [0.18, 1], [0.27, -0.8], [0.5, 0], [0.96, 0], [1.04, 1], [1.3, 0]], t); const air = lerpKeys([[0, 0], [0.25, 0], [0.45, 1], [0.85, 1], [1.0, 0], [1.3, 0]], t);
      let y = 0; if (t > 0.25 && t < 1.0) { const u = (t - 0.25) / 0.75; y = 5.5 * u * (1 - u); }
      return { root: { p: [0, y + 0.1, 0], s: [1 + 0.14 * k, 1 - 0.2 * k, 1 + 0.14 * k], r: [TAU * lerpKeys([[0, 0], [0.35, 0], [0.85, 1], [1.3, 1]], t) * (spec.flip ? 1 : 0), 0, 0] },
        hips: { p: [0, -0.06 * Math.max(0, k), 0] }, spine: { r: [0.15 * k - 0.15 * air, 0, 0] }, head: { r: [0.15 * k - 0.2 * air, 0, 0] },
        legL: { r: [-0.8 * air + 0.3 * Math.max(0, k), 0, 0] }, legR: { r: [-0.3 * air + 0.3 * Math.max(0, k), 0, 0] },
        armL: { r: [-0.3 * air, 0, 1.4 * air] }, armR: { r: [-0.3 * air, 0, -1.4 * air] } }; } },
    // hit reaction: snap back on contact (head + spine whip, arms fling, legs buckle), then settle toward a guarded curl
    hit: { duration: 0.6, fn(t) { const k = lerpKeys([[0, 0.2], [0.05, 1.15], [0.18, 0.85], [0.6, 0.35]], t), wob = S(t * 38) * Math.max(0, 0.3 - t);
      return { root: { p: [0, 0.14, -0.08 * k], r: [-0.45 * k, 0, 0.12 * wob], s: [1 - 0.08 * k + 0.06 * wob, 1 + 0.1 * k - 0.08 * wob, 1 - 0.08 * k] },
        spine: { r: [-0.35 * k, 0, 0.1 * wob] }, neck: { r: [-0.2 * k, 0, 0] }, head: { r: [-0.4 * k, 0.15 * wob, 0.12 * k] }, jaw: { r: [0.45 * k, 0, 0] },
        armL: { r: [-0.9 * k, 0, 1.0 * k] }, armR: { r: [-0.7 * k, 0, -1.2 * k] }, legL: { r: [0.5 * k, 0, 0.15 * k] }, legR: { r: [-0.35 * k, 0, -0.2 * k] } }; } },
    // strong launch: tucked tumble spin (loops while flying)
    tumble: { duration: 0.5, fn(t) { const a = -TAU * (t / 0.5);
      return { root: { p: [0, 1.0, 0], r: [a, 0, 0.2], s: [1, 1, 1] }, spine: { r: [0.5, 0, 0] }, head: { r: [0.3, 0, 0] }, jaw: { r: [0.4, 0, 0] },
        armL: { r: [-1.2, 0, 1.3] }, armR: { r: [-1.2, 0, -1.3] }, legL: { r: [-1.2, 0, 0.2] }, legR: { r: [-0.9, 0, -0.2] } }; } },
    finisher: spec.finisherPose ? { duration: DUR, fn: (t) => spec.finisherPose(t, (k) => lerpKeys(k, t), { IMP, DUR, S, C, TAU, lerpKeys }) } :
    // PLACEHOLDER ultimate (generic): charge crouch -> leap -> ground slam at IMPACT -> recover
    { duration: DUR, fn(t) { const L = (k) => lerpKeys(k, t);
      const k = L([[0, 0], [IMP * 0.45, 1], [IMP * 0.6, -0.6], [IMP * 0.75, 0], [IMP, 1.2], [IMP + 0.15, -0.3], [IMP + 0.35, 0], [DUR, 0]]);
      const y = L([[0, 0.14], [IMP * 0.5, 0.05], [IMP * 0.8, 2.6], [IMP, 0.1], [DUR, 0.14]]);
      const arms = L([[0, 0], [IMP * 0.5, 0.6], [IMP * 0.8, 2.9], [IMP, 1.2], [IMP + 0.5, 1.0], [DUR - 0.3, 0], [DUR, 0]]);
      return { root: { p: [0, y, 0], s: [1 + 0.15 * k, 1 - 0.2 * k, 1 + 0.15 * k], r: [0, TAU * L([[IMP * 0.55, 0], [IMP * 0.9, 1]]), 0] },
        spine: { r: [L([[0, 0], [IMP * 0.5, 0.35], [IMP * 0.8, -0.3], [IMP, 0.45], [IMP + 0.6, 0.1], [DUR, 0]]), 0, 0] },
        head: { r: [L([[0, 0], [IMP * 0.5, -0.2], [IMP, 0.2], [DUR, 0]]), 0, 0] }, jaw: { r: [0.25 * Math.max(0, k), 0, 0] },
        armL: { r: [-0.4 * Math.min(1, arms), 0, arms] }, armR: { r: [-0.4 * Math.min(1, arms), 0, -arms] },
        legL: { r: [L([[0, 0], [IMP * 0.5, 0.5], [IMP * 0.8, -0.6], [IMP, 0.3], [DUR, 0]]), 0, 0.1] }, legR: { r: [L([[0, 0], [IMP * 0.5, 0.5], [IMP * 0.8, -0.2], [IMP, 0.3], [DUR, 0]]), 0, -0.1] } }; } },
    victory: { duration: 1.6, fn(t) { const w = (TAU * t) / 0.8; const hop = Math.max(0, S(w)); return {
      root: { p: [0, 0.14 + 0.35 * hop, 0], s: [1 - 0.06 * hop, 1 + 0.08 * hop, 1 - 0.06 * hop] },
      spine: { r: [-0.15, 0, 0] }, head: { r: [-0.2, 0.2 * S(w / 2), 0] }, jaw: { r: [0.2, 0, 0] },
      armL: { r: [-0.3, 0, 2.6 + 0.2 * S(w)] }, armR: { r: [-0.6, 0, -0.6 - 0.3 * hop] },
      legL: { r: [-0.3 * hop, 0, 0.1] }, legR: { r: [0.2 * hop, 0, -0.1] } }; } },
  };
}
function buildClips(nodes, rest, spec) {
  const clips = {}, fps = 30, q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [name, def] of Object.entries(poses(spec))) {
    const n = Math.round(def.duration * fps), times = [], rot = {}, pos = {}, scl = {};
    for (const nn of ANIM_NODES) { rot[nn] = []; pos[nn] = []; scl[nn] = []; }
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * def.duration; times.push(t); const pose = def.fn(t);
      for (const nn of ANIM_NODES) { const r0 = rest[nn], d = pose[nn] || {}, dr = d.r || [0, 0, 0], dp = d.p || [0, 0, 0], ds = d.s || [1, 1, 1];
        e.set(r0.rot.x + dr[0], r0.rot.y + dr[1], r0.rot.z + dr[2]); q.setFromEuler(e); rot[nn].push(q.x, q.y, q.z, q.w);
        pos[nn].push(r0.pos.x + dp[0], r0.pos.y + dp[1], r0.pos.z + dp[2]); scl[nn].push(r0.scl.x * ds[0], r0.scl.y * ds[1], r0.scl.z * ds[2]); }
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
// ---------------- finisher FX kit shared by custom ultimates ----------------
const _wp = new THREE.Vector3(), _q = new THREE.Quaternion(), _fw = new THREE.Vector3();
export const FXK = {
  THREE, S, C, TAU, lerpKeys, canvasTex,
  add: (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  flat: (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide }),
  clamp01: (x) => Math.max(0, Math.min(1, x)), win: (t, a, b) => (t - a) / (b - a), ease: (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); },
  // where the fighter stands, which way it faces, and the finisher target (world space). Works in-game (ctx from the engine) and in the viewer (no ctx).
  frame(character, ctx) {
    const root = character.root; root.updateWorldMatrix(true, false); root.getWorldPosition(_wp); root.getWorldQuaternion(_q);
    const base = { x: _wp.x, y: _wp.y - root.position.y * (ctx ? ctx.scale : 1), z: _wp.z };
    let fx, fz;
    if (ctx) { fx = Math.sign(ctx.facing) || 1; fz = 0; base.x = ctx.x; base.y = ctx.y; base.z = 0; }
    else { _fw.set(0, 0, 1).applyQuaternion(_q); fx = _fw.x; fz = _fw.z; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l; }
    const tgt = ctx && ctx.target ? { x: ctx.target.x, y: ctx.target.y, z: 0 } : { x: base.x + 4.5, y: base.y, z: base.z + 0.8 }; // viewer: a virtual target to screen-right
    return { base, fx, fz, tgt, scale: ctx ? ctx.scale : 1, inGame: !!ctx };
  },
};
// ---------------- PLACEHOLDER ultimate VFX (TODO): charge aura + ground slam shockwave + light pillar ----------------
function genericFinisherFX(scene, character, spec, IMP, DUR) {
  const col = new THREE.Color(spec.fxColor ?? (spec.colors && spec.colors.accent) ?? 0xffc21a);
  const add = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const aura = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), add(col, 0.3)); group.add(aura);
  const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), add(col, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.3, 10, 32, 1, true), add(col, 0.6)); pillar.geometry.translate(0, 5, 0); group.add(pillar);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 10, 24, 1, true), add(0xffffff, 0.8)); core.geometry.translate(0, 5, 0); group.add(core);
  const sparks = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), add(i % 3 ? col : 0xffffff)); m.userData.a = (i / 24) * TAU; m.userData.s = 0.7 + ((i * 37) % 10) / 15; group.add(m); sparks.push(m); }
  const light = new THREE.PointLight(col, 0, 18, 1.4); light.position.y = 1.5; group.add(light);
  const wp = new THREE.Vector3();
  function update(ft) {
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    character.root.getWorldPosition(wp); group.position.set(wp.x, wp.y - (character.root.position.y || 0) + 0.02, wp.z);
    const ch = Math.min(1, ft / IMP), after = ft - IMP;
    aura.visible = ft < IMP + 0.1; aura.position.set(0, 1.2 + character.root.position.y, 0); aura.scale.setScalar(0.8 + 1.0 * ch + 0.08 * S(ft * 30)); aura.material.opacity = 0.12 + 0.25 * ch;
    rings.forEach((r, i) => { const u = (after - i * 0.12) / 0.7; r.visible = u > 0 && u < 1; if (r.visible) { r.scale.setScalar(0.5 + 9 * (1 - Math.pow(1 - u, 2))); r.material.opacity = 1 - u; } });
    const pu = after / 0.9; pillar.visible = core.visible = pu > 0 && pu < 1;
    if (pillar.visible) { pillar.scale.set(1 + pu, 0.2 + 1.2 * Math.min(1, pu * 4), 1 + pu); pillar.material.opacity = 0.6 * (1 - pu); core.scale.set(1, 0.2 + 1.2 * Math.min(1, pu * 4), 1); core.material.opacity = 0.8 * (1 - pu); }
    sparks.forEach((m) => { const u = after / 0.8; m.visible = u > 0 && u < 1; if (m.visible) { const d = 0.6 + 6 * u * m.userData.s; m.position.set(C(m.userData.a) * d, 0.4 + 3 * u * (1 - u) * m.userData.s * 2, S(m.userData.a) * d); m.rotation.z = -C(m.userData.a) * 0.8; m.material.opacity = 1 - u; } });
    light.intensity = ft < IMP ? 20 * ch : 120 * Math.max(0, 1 - after / 0.6);
    const shake = after > 0 && after < 0.5 ? 0.35 * (1 - after / 0.5) : (ft < IMP ? 0.03 * ch : 0);
    const flash = after > 0 && after < 0.25 ? 0.8 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
