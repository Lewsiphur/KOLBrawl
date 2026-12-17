// Macy: original vinyl-toy caricature — shaggy shoulder-length pale yellow/blonde hair with jagged bangs,
// huge expressive half-lidded bright green eyes with bold dark outlines, olive-taupe sleeveless tank top,
// casual slate-denim shorts and white sneakers, gripping an oversized wooden artist paintbrush dipped in
// pink/cyan/gold paint in her right fist.
// Special: Paint Splash (colorful paint-glob projectile). Ultimate: Powerpuff Trio -> "SUGAR & SPICE!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function macyExtras(K) {
  const { mat, mesh, nodes, sph, cap, tube } = K, h = nodes.head, hn = nodes.hair, sp = nodes.spine;
  // ---- huge expressive half-lidded bright green eyes with bold dark outlines ----
  const whiteM = mat(0xFFFFFF, { roughness: 0.18, clearcoat: 1.0 });
  const greenM = mat(0x3DB4F5, { roughness: 0.22, clearcoat: 0.95 });
  const greenDk = mat(0x1E7FD0, { roughness: 0.25, clearcoat: 0.9 });
  const pupilM = mat(0x101016, { roughness: 0.12, clearcoat: 1.0 });
  const inkM = mat(0x14141A, { roughness: 0.35, clearcoat: 0.4 });
  const shineM = mat(0xFFFFFF, { emissive: 0xFFFFFF, emissiveIntensity: 1.0, roughness: 0.1 });
  const lidM = K.M.lid;

  for (const sx of [1, -1]) {
    const eye = K.node(sx > 0 ? 'eyeL' : 'eyeR', h, [sx * 0.21, 0.50, 0.36], [0, sx * 0.26, 0]);
    eye.scale.set(1.06, 1.04, 0.52);
    // big white sclera + bold black cartoon outline ring
    mesh(sph(0.205, 32, 22), whiteM, eye);
    mesh(new THREE.TorusGeometry(0.206, 0.02, 10, 40), inkM, eye, [0, 0, 0.018]);
    // bright green iris + darker green outer rim + big glossy black pupil + crisp white catchlight (layered cleanly in front of sclera)
    mesh(sph(0.145, 28, 18), greenDk, eye, [-sx * 0.01, -0.02, 0.148], [0, 0, 0], [1.0, 1.0, 0.42]);
    mesh(sph(0.130, 28, 18), greenM, eye, [-sx * 0.01, -0.02, 0.162], [0, 0, 0], [1.0, 1.0, 0.38]);
    mesh(sph(0.096, 24, 16), pupilM, eye, [-sx * 0.01, -0.02, 0.192], [0, 0, 0], [1.0, 1.0, 0.34]);
    mesh(sph(0.036, 14, 10), shineM, eye, [-sx * 0.01 + 0.02, -0.022, 0.222], [0, 0, 0], [1.0, 1.0, 0.30]);
    // half-lidded upper eyelid + bold dark horizontal lid bar sitting right above the pupil center
    mesh(new THREE.SphereGeometry(0.218, 32, 14, 0, Math.PI * 2, 0, Math.PI * 0.41), lidM, eye, [0, 0.015, 0.0], [-0.22, 0, -sx * 0.04]);
    mesh(new THREE.TorusGeometry(0.220, 0.018, 10, 32, Math.PI * 0.92), inkM, eye, [0, 0.04, 0.02], [Math.PI * 0.46, 0, Math.PI * 0.04 - sx * 0.04]);
  }
  // tiny deadpan minimal mouth (replaces default smile)
  nodes.jaw.children.length = 0;
  mesh(sph(0.038, 14, 10), inkM, nodes.jaw, [0, 0.0, 0.045], [0, 0, 0], [1.35, 0.48, 0.5]);

  // ---- shaggy shoulder-length pale yellow/blonde hair + jagged bangs ----
  const hairM = mat(0xFFF07A, { roughness: 0.58, clearcoat: 0.22 });
  const hairHi = mat(0xFFF8AC, { roughness: 0.55, clearcoat: 0.25 });
  const hairSh = mat(0xE8D458, { roughness: 0.65, clearcoat: 0.15 });
  const capRot = -0.58, capC = [0, 0.04, -0.04];
  mesh(new THREE.SphereGeometry(0.55, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.58), hairM, hn, capC, [capRot, 0, 0], [1.02, 1.05, 1.02], 0.03);
  // cute soft crown tuft on top like the reference
  mesh(sph(0.22, 22, 16), hairHi, hn, [-0.04, 0.50, 0.0], [0.1, 0, 0.12], [1.35, 0.72, 1.15], 0.03);
  // jagged bangs overlapping smoothly from the hair cap down to the top of her huge eyes
  const capF = new THREE.Group(); capF.position.set(...capC); capF.rotation.x = capRot; capF.scale.set(1.02, 1.05, 1.02); hn.add(capF);
  for (let i = 0; i < 11; i++) {
    const az = -1.15 + i * 0.23;
    const L = 0.24 + 0.09 * (((i * 7 + 2) % 4) / 3);
    const st = new THREE.Group(); st.rotation.set(0, az, 0, 'YXZ'); capF.add(st);
    const el = new THREE.Group(); el.rotation.x = -(0.02 - 0.01 * ((i * 3) % 3)); st.add(el);
    mesh(new THREE.ConeGeometry(0.088, L, 8), i % 3 === 0 ? hairHi : hairM, el, [0, -0.04, 0.535], [0.18, 0, Math.PI], [1.1, 1, 0.42]);
  }
  // shoulder-length shaggy locks flaring slightly outward behind her cheeks/shoulders + full back curtain
  for (const sx of [1, -1]) {
    tube([[sx * 0.46, 0.18, -0.02], [sx * 0.52, -0.18, -0.05], [sx * 0.58, -0.55, -0.06], [sx * 0.62, -0.78, -0.04]], 0.125, hairM, hn, 18);
    tube([[sx * 0.36, 0.12, -0.26], [sx * 0.42, -0.25, -0.28], [sx * 0.48, -0.62, -0.24], [sx * 0.50, -0.82, -0.20]], 0.12, hairSh, hn, 18);
    // jagged feathered tips at shoulder length
    mesh(new THREE.ConeGeometry(0.11, 0.26, 7), hairHi, hn, [sx * 0.63, -0.84, -0.03], [0.1, 0, Math.PI + sx * 0.25], [1, 1, 0.55], 0.03);
    mesh(new THREE.ConeGeometry(0.095, 0.22, 7), hairM, hn, [sx * 0.50, -0.87, -0.18], [0.15, 0, Math.PI + sx * 0.12], [1, 1, 0.55], 0.03);
  }
  // back hair curtain
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.16;
    tube([[x, 0.12, -0.44], [x * 1.1, -0.28, -0.47], [x * 1.18, -0.66, -0.42], [x * 1.22, -0.84, -0.36]], 0.115, i % 2 ? hairM : hairSh, hn, 16);
    mesh(new THREE.ConeGeometry(0.09, 0.22, 7), hairM, hn, [x * 1.22, -0.89, -0.35], [0.18, 0, Math.PI], [1, 1, 0.5], 0.025);
  }

  // ---- olive-taupe sleeveless tank top trim + casual slate-denim shorts + sneaker accents ----
  const tankTrim = mat(0x4FA6DE, { roughness: 0.72, clearcoat: 0.1 });
  const skinM = K.M.skin;
  // clean scoop neck skin patch + tank trim ring + snug shoulder armhole trim
  mesh(sph(0.15, 20, 14), skinM, sp, [0, 0.64, 0.15], [0.2, 0, 0], [1.0, 0.48, 0.55]);
  mesh(new THREE.TorusGeometry(0.155, 0.018, 10, 28, Math.PI), tankTrim, sp, [0, 0.62, 0.16], [1.05, 0, Math.PI]);
  for (const sx of [1, -1]) {
    mesh(new THREE.TorusGeometry(0.095, 0.016, 8, 24), tankTrim, sp, [sx * 0.295, 0.55, 0.0], [0, Math.PI / 2, 0]);
  }
  mesh(new THREE.TorusGeometry(0.285, 0.024, 10, 32), tankTrim, sp, [0, 0.09, 0], [Math.PI / 2, 0, 0], [1.08, 0.85, 1]);

  // casual slate-denim shorts over hips + upper thighs (M.pants is skin tone so lower legs are bare!)
  const shortsM = mat(0x3D4B66, { roughness: 0.72, clearcoat: 0.12 });
  const shortsHem = mat(0x2D384F, { roughness: 0.75, clearcoat: 0.08 });
  const sockM = mat(0xF6F6F8, { roughness: 0.65, clearcoat: 0.15 });
  const pinkAcc = mat(0xFF6EC7, { roughness: 0.4, clearcoat: 0.5 });
  mesh(sph(0.275, 28, 18), shortsM, nodes.hips, [0, 0.04, 0], [0, 0, 0], [1.16, 0.82, 0.96], 0.04);
  for (const n of ['legL', 'legR']) {
    const leg = nodes[n];
    mesh(new THREE.CylinderGeometry(0.138, 0.148, 0.22, 22), shortsM, leg, [0, -0.09, 0], [0, 0, 0], [1, 1, 1], 0.04);
    mesh(new THREE.TorusGeometry(0.146, 0.02, 8, 24), shortsHem, leg, [0, -0.195, 0], [Math.PI / 2, 0, 0]);
    // white ankle socks + pink sneaker collar trim
    mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.09, 20), sockM, leg, [0, -0.34, 0]);
    mesh(new THREE.TorusGeometry(0.125, 0.018, 8, 22), pinkAcc, leg, [0, -0.39, 0.04], [Math.PI / 2, 0, 0], [1, 1.15, 1]);
  }

  // ---- oversized wooden artist paintbrush gripped firmly in her right fist (handR) ----
  const brush = new THREE.Group(); brush.name = 'macyBrush'; brush.position.set(0, -0.01, 0.03); nodes.handR.add(brush);
  const woodM = mat(0xD69A54, { roughness: 0.45, clearcoat: 0.55 });
  const woodTip = mat(0xFF6EC7, { roughness: 0.35, clearcoat: 0.7 });
  const metalM = mat(0xD6DCE6, { roughness: 0.24, metalness: 0.78 });
  const bristleM = mat(0x3B2F28, { roughness: 0.75, clearcoat: 0.1 });
  const paintPink = mat(0xFF5EB8, { roughness: 0.22, clearcoat: 0.95 });
  const paintCyan = mat(0x3BE4FF, { roughness: 0.22, clearcoat: 0.95 });
  const paintGold = mat(0xFFD43B, { roughness: 0.22, clearcoat: 0.95 });
  // tapered wooden handle passing cleanly through her fist
  mesh(new THREE.CylinderGeometry(0.032, 0.018, 0.42, 14), woodM, brush, [0, -0.14, 0], [0, 0, 0], [1, 1, 1], 0.03);
  mesh(sph(0.022, 12, 8), woodTip, brush, [0, -0.35, 0]); // cute pink-dipped handle end
  mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.44, 16), woodM, brush, [0, 0.28, 0], [0, 0, 0], [1, 1, 1], 0.03);
  // shiny metallic ferrule with ridges
  mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.18, 18), metalM, brush, [0, 0.58, 0], [0, 0, 0], [1, 1, 1], 0.03);
  for (const ry of [0.53, 0.62]) mesh(new THREE.TorusGeometry(0.058, 0.008, 6, 20), metalM, brush, [0, ry, 0], [Math.PI / 2, 0, 0]);
  // oversized flared bristle head + colorful paint-dipped tips (pink/cyan/gold)
  mesh(new THREE.CylinderGeometry(0.115, 0.068, 0.22, 18), bristleM, brush, [0, 0.77, 0], [0, 0, 0], [1.18, 1, 0.65], 0.03);
  mesh(sph(0.115, 18, 12), paintPink, brush, [0, 0.92, 0], [0, 0, 0], [1.18, 1.05, 0.65], 0.03);
  mesh(sph(0.075, 16, 10), paintCyan, brush, [0.068, 0.95, 0.025], [0, 0, -0.2], [0.95, 1.15, 0.65]);
  mesh(sph(0.068, 16, 10), paintGold, brush, [-0.068, 0.96, -0.015], [0, 0, 0.2], [0.95, 1.1, 0.65]);
  // glossy paint drip bead on the tip
  mesh(sph(0.032, 12, 10), paintPink, brush, [0.01, 1.06, 0.01], [0, 0, 0], [0.9, 1.35, 0.9]);
  brushWrist({ root: K.root, nodes, rest: { armR: { rot: nodes.armR.rotation.clone() } } });
}

const IMP = 1.8, DUR = 3.2;
const BRUSH_REST = Math.PI - 0.55, BRUSH_STRUCK = 0.22, BRUSH_K = (BRUSH_REST - BRUSH_STRUCK) / 1.6;
function brushWrist(ch) {
  const br = ch.nodes.handR && ch.nodes.handR.getObjectByName('macyBrush'); if (!br) return;
  const rx0 = ch.rest && ch.rest.armR ? ch.rest.armR.rot.x : 0;
  const fwd = Math.max(-0.5, Math.min(1.6, -(ch.nodes.armR.rotation.x - rx0)));
  const phi = BRUSH_REST - BRUSH_K * fwd;
  br.rotation.set(Math.PI - phi, 0, -0.58 * (1 - Math.max(0, fwd) / 1.6) - 0.06);
}

// Powerpuff Trio: Macy winds up her giant brush, sweeps a wide summoning arc, and watches as three tiny
// vinyl-toy chibi superheroines (pink, baby-blue, lime-green) streak across FTX Arena with glowing ribbons and slam the target at IMP!
function finisherPose(t, L, { S }) {
  const wind = L([[0, 0], [0.35, 1], [0.75, 1], [0.92, 0]]);
  const sweep = L([[0.82, 0], [1.18, 1], [IMP + 0.25, 1], [IMP + 0.85, 0]]);
  const pose = L([[IMP - 0.1, 0], [IMP + 0.15, 1], [IMP + 0.7, 1], [DUR - 0.3, 0]]);
  const hop = Math.max(0, S(sweep * Math.PI)) * 0.28;
  return {
    root: { p: [0, 0.14 + hop, 0], r: [0, -0.35 * wind + 0.35 * sweep, 0], s: [1, 1, 1] },
    spine: { r: [-0.22 * wind + 0.25 * sweep - 0.1 * pose, -0.45 * wind + 0.55 * sweep, 0] },
    head: { r: [-0.1 * wind + 0.08 * sweep, 0.25 * wind - 0.25 * sweep, 0.08 * pose] },
    jaw: { r: [0.2 * sweep, 0, 0] },
    armL: { r: [-0.6 * wind - 1.0 * pose, 0, 0.55 * wind + 0.75 * pose] },
    armR: { r: [-0.9 * wind - 1.75 * sweep - 0.8 * pose, 0, -0.75 * wind + 0.85 * sweep] },
    legL: { r: [-0.18 * sweep, 0, 0.1] }, legR: { r: [0.18 * sweep, 0, -0.1] },
  };
}

// Helper: original tiny big-eyed vinyl-toy chibi superheroine (pink / baby-blue / lime-green)
function makeChibiHero(suitHex, hairHex, style) {
  const g = new THREE.Group();
  const m = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.7, ...o });
  const skin = m(0xF5D8C8), suit = m(suitHex, { emissive: suitHex, emissiveIntensity: 0.22 }), hair = m(hairHex, { roughness: 0.5 });
  const blk = m(0x14141A, { roughness: 0.2, clearcoat: 1 }), wht = m(0xFFFFFF, { roughness: 0.15, clearcoat: 1 });
  const eyeC = m(suitHex, { emissive: suitHex, emissiveIntensity: 0.45, roughness: 0.15 });
  const addM = (geo, mat, p, r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(geo, mat); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); g.add(o); return o; };
  // flying horizontal superhero pose (local +Z = flight direction)
  const body = new THREE.Group(); body.rotation.x = 0.12; g.add(body); // v3.19.1: upright flying pose
  addM(new THREE.SphereGeometry(0.26, 20, 14), skin, [0, 0.28, 0]); // big chibi head
  addM(new THREE.SphereGeometry(0.27, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hair, [0, 0.3, -0.02], [-0.45, 0, 0]); // hair cap
  if (style === 0) { // pink: high ponytail + cute ribbon bow
    addM(new THREE.SphereGeometry(0.11, 12, 10), hair, [0, 0.32, -0.32], [0, 0, 0], [0.9, 1.3, 1.1]);
    addM(new THREE.ConeGeometry(0.08, 0.18, 6), suit, [-0.08, 0.56, 0.02], [0, 0, 0.4]);
    addM(new THREE.ConeGeometry(0.08, 0.18, 6), suit, [0.08, 0.56, 0.02], [0, 0, -0.4]);
  } else if (style === 1) { // baby-blue: twin bouncy pigtails
    for (const sx of [1, -1]) addM(new THREE.SphereGeometry(0.11, 12, 10), hair, [sx * 0.29, 0.32, -0.05], [0, 0, sx * 0.2], [1.1, 0.9, 1.0]);
  } else { // lime-green: spiky bob flips
    for (const sx of [1, -1]) addM(new THREE.ConeGeometry(0.09, 0.22, 6), hair, [sx * 0.25, 0.18, -0.06], [0, 0, sx * 1.1]);
  }
  // huge glossy chibi eyes
  for (const sx of [1, -1]) {
    addM(new THREE.SphereGeometry(0.095, 16, 12), wht, [sx * 0.105, 0.27, 0.21], [0, sx * 0.25, 0], [1, 1.05, 0.45]);
    addM(new THREE.SphereGeometry(0.068, 14, 10), eyeC, [sx * 0.105, 0.27, 0.235], [0, sx * 0.25, 0], [1, 1.05, 0.4]);
    addM(new THREE.SphereGeometry(0.045, 12, 8), blk, [sx * 0.105, 0.27, 0.248], [0, sx * 0.25, 0], [1, 1.05, 0.38]);
    addM(new THREE.SphereGeometry(0.02, 8, 6), wht, [sx * 0.105 + 0.02, 0.29, 0.268], [0, 0, 0], [1, 1, 0.4]);
  }
  // tiny vinyl dress + belt + outstretched flying fists + little legs
  addM(new THREE.CylinderGeometry(0.11, 0.17, 0.28, 16), suit, [0, -0.06, 0]);
  addM(new THREE.CylinderGeometry(0.145, 0.15, 0.055, 16), blk, [0, -0.08, 0]);
  for (const sx of [1, -1]) {
    addM(new THREE.CapsuleGeometry(0.048, 0.16, 6, 10), skin, [sx * 0.12, 0.14, 0.14], [1.1, 0, sx * 0.2]);
    addM(new THREE.CapsuleGeometry(0.045, 0.14, 6, 10), wht, [sx * 0.07, -0.26, -0.02], [-0.2, 0, 0]);
    addM(new THREE.SphereGeometry(0.052, 10, 8), blk, [sx * 0.07, -0.35, -0.03]);
  }
  const wrap = new THREE.Group(); wrap.add(g); wrap.userData.inner = g; return wrap;
}

function finisherFX(scene, character, K) {
  const { add, ease, win } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const COLS = [0xFF6EC7, 0x52C8FF, 0x5EE85A];
  const HAIRS = [0xE67E22, 0xFFF07A, 0x1A1A22];

  // triple-color brush summon arc around Macy during her windup/sweep
  const arcs = COLS.map((c, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1.15 + i * 0.24, 0.075, 10, 48, Math.PI * 1.35), add(c, 0.85));
    m.visible = false; group.add(m); return m;
  });

  // three tiny chibi superheroines + glowing triple-color energy ribbon trails (beads along their flight curve)
  const heroes = COLS.map((c, i) => {
    const h = makeChibiHero(c, HAIRS[i], i); h.visible = false; group.add(h); return h;
  });
  const SEG = 18;
  const ribbons = COLS.map((c) => {
    const arr = [];
    for (let j = 0; j < SEG; j++) {
      const s = 0.17 * (1 - j / SEG * 0.6);
      const m = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), add(c, 0.72 * (1 - j / SEG * 0.75)));
      m.visible = false; group.add(m); arr.push(m);
    }
    return arr;
  });

  // impact starburst + triple shockwave rings + floating colorful paint hearts/stars
  const rings = COLS.map((c) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.11, 10, 48), add(c, 0.85));
    m.rotation.x = Math.PI / 2; m.visible = false; group.add(m); return m;
  });
  const burst = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), add(0xFF9EE0, 0.65)); burst.visible = false; group.add(burst);
  const stars = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), add(COLS[i % 3], 0.9));
    m.userData = { a: (i / 18) * Math.PI * 2, sp: 0.7 + (i % 5) * 0.22, h: 0.4 + (i % 3) * 0.55 };
    m.visible = false; group.add(m); stars.push(m);
  }
  const light = new THREE.PointLight(0xFF6EC7, 0, 18, 1.4); group.add(light);

  function heroPos(idx, u, x0, y0, tx, ty, dir, sc) {
    // 3 weaving sinusoidal flight paths from Macy's brush sweep out across FTX Arena and converging onto the target at u=1
    const lane = (idx - 1); // -1, 0, +1
    const env = Math.sin(u * Math.PI);
    const x = x0 + (tx - x0) * u + dir * Math.sin(u * Math.PI * 2 + idx * 2.1) * 0.55 * env * sc;
    const y = y0 + (ty - y0) * u + (1.35 + lane * 1.55) * env * sc + Math.sin(u * Math.PI * 3 + idx * 2.09) * 0.45 * env * sc;
    const z = 1.3 + lane * 0.55 * env + Math.cos(u * Math.PI * 2 + idx * 2.09) * 0.25 * env;
    return [x, y, z];
  }

  function update(ft, ctx) {
    brushWrist(character);
    const on = ft >= 0 && ft < DUR; group.visible = on;
    if (!on) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, sc = F.scale, dir = F.fx;
    const tg = F.tgt;
    const after = ft - IMP;

    // 1. Brush summoning arcs around Macy (t = 0.35 .. 1.35)
    const au = win(ft, 0.35, 1.35);
    arcs.forEach((m, i) => {
      m.visible = au > 0 && au < 1;
      if (m.visible) {
        m.position.set(b.x + dir * 0.35 * sc, b.y + 1.35 * sc, b.z + 0.3);
        m.rotation.set(0.35 * (i - 1), dir * 0.4, ft * (5 + i * 1.4) * dir + i * 2.1);
        m.scale.setScalar(sc * (0.5 + 0.8 * ease(Math.min(1, au * 2.2))));
        m.material.opacity = 0.8 * Math.sin(au * Math.PI);
      }
    });

    // 2. Trio streaks from Macy to target (t = 0.85 .. IMP + 0.45, hitting target at IMP)
    const t0 = 0.85, flightDur = IMP - t0;
    const x0 = b.x + dir * 0.4 * sc, y0 = b.y + 1.5 * sc, tx = tg.x, ty = tg.y + 1.1 * sc;
    const uHead = (ft - t0) / flightDur;
    // v3.19.1 choreography: the shared finisher camera holds a close-up on Macy until ~1.5s, then whips to the target.
    // So the trio first swirls around Macy in view (summon), then streaks to the target as the camera follows, and
    // bursts apart past the target after impact.
    const TA = 0.85, TB = 1.54;
    const sm = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const trioOn = ft >= TA && ft < IMP + 0.5;
    const orbit = (i, t) => {
      const lane = i - 1;
      const a0 = -0.4 + i * 2.094 + (t - TA) * 5.2;
      const grow = sm((t - TA) / 0.22);
      const R = (1.3 + 0.12 * lane) * (0.35 + 0.65 * grow);
      return [b.x + dir * (0.35 + Math.cos(a0) * R * 1.15) * sc, b.y + (1.5 + lane * 0.18 + Math.sin(a0) * 0.8) * sc, 1.7 + Math.sin(a0) * 0.45];
    };
    const path = (i, t) => {
      if (t <= TB) return orbit(i, Math.max(TA, t));
      const lane = i - 1;
      const [sx, sy, sz] = orbit(i, TB);
      const u = Math.min(1, (t - TB) / (IMP - TB));
      const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
      const env = Math.sin(u * Math.PI);
      const ex = tg.x - dir * 1.05 * sc, ey = tg.y + (1.55 + lane * 0.72) * sc, ez = 2.35 + lane * 0.2;
      const x = sx + (ex - sx) * e + dir * Math.sin(u * Math.PI * 2 + i * 2.1) * 0.25 * env * sc;
      const y = sy + (ey - sy) * e + 0.75 * env * sc + lane * 0.25 * env * sc + Math.sin(u * Math.PI * 2.5 + i * 2.09) * 0.2 * env * sc;
      const z = sz + (ez - sz) * e;
      if (t <= IMP + 0.2) return [x, y, z];
      const ov = t - IMP - 0.2; // burst apart past the target, up and outward
      return [ex + dir * ov * 5.5 * sc, ey + (lane * 2.6 + 2.0) * ov * sc, ez + ov * 0.6];
    };
    heroes.forEach((h, i) => {
      const overs = Math.max(0, ft - IMP);
      const showH = trioOn && overs < 0.48;
      h.visible = showH;
      if (showH) {
        const [ox, oy, oz] = path(i, ft);
        const [px] = path(i, ft - 0.04);
        h.position.set(ox, oy, oz);
        h.quaternion.identity();
        const vx = ox - px;
        h.userData.inner.rotation.set(0, dir * (ft > TB ? 0.62 : 0.28) + Math.max(-0.2, Math.min(0.2, vx * 0.3)), dir * (ft > TB ? -0.12 : 0.05));
        const pop = sm((ft - TA) / 0.16) * (overs > 0.2 ? Math.max(0, 1 - (overs - 0.2) / 0.28) : 1);
        h.scale.setScalar(sc * 1.22 * pop);
      }
      ribbons[i].forEach((rb, j) => {
        const t = ft - (j + 2.2) * 0.022;
        const vis = trioOn && t > TA + 0.02 && ft < IMP + 0.42;
        rb.visible = vis;
        if (vis) {
          const [rx, ry, rz] = path(i, t);
          rb.position.set(rx, ry, rz - 0.12);
          const fade = Math.max(0, 1 - Math.max(0, ft - IMP) / 0.42);
          rb.scale.setScalar(sc * (0.9 + 0.2 * Math.sin(ft * 20 + j)) * fade);
          rb.material.opacity = 0.62 * (1 - j / SEG * 0.8) * fade;
        }
      });
    });

    // 3. Impact burst + triple-color rings + paint stars at IMP
    const bu = after / 0.45;
    burst.visible = bu > 0 && bu < 1;
    if (burst.visible) {
      burst.position.set(tx, ty, tg.z + 0.2);
      burst.scale.setScalar(sc * (0.5 + 2.0 * ease(bu)));
      burst.material.opacity = 0.38 * (1 - bu);
    }
    rings.forEach((r, i) => {
      const u = (after - i * 0.08) / 0.65;
      r.visible = u > 0 && u < 1;
      if (r.visible) {
        r.position.set(tg.x, tg.y + 0.1 + i * 0.15, tg.z);
        r.scale.setScalar((0.5 + 5.2 * ease(u)) * sc);
        r.material.opacity = 0.75 * (1 - u);
      }
    });
    stars.forEach((m) => {
      const u = after / 0.85, d = m.userData;
      m.visible = u > 0 && u < 1;
      if (m.visible) {
        const dist = (0.4 + 4.4 * ease(u) * d.sp) * sc;
        m.position.set(tx + Math.cos(d.a) * dist, ty + Math.sin(d.a) * dist * 0.75 + d.h * sc * u, tg.z + 0.35);
        m.rotation.set(u * 8, u * 6, d.a);
        m.scale.setScalar(sc * (1.2 - u));
        m.material.opacity = 0.9 * (1 - u);
      }
    });

    light.position.set(ft < IMP ? b.x + dir * 1.5 * sc : tx, ty + 1.5 * sc, 1.8);
    light.intensity = ft < IMP ? 14 * au : 42 * Math.max(0, 1 - after / 0.55);
    const shake = after > 0 && after < 0.5 ? 0.38 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.22 ? 0.22 * (1 - after / 0.22) : 0;
    return { shake, flash };
  }
  return { group, update };
}

const F = makeToyFighter({
  id: 'macy', name: 'Macy', handle: '', seed: 63, finisherName: 'Powerpuff Trio', impact: IMP, duration: DUR, swagger: 0.95,
  colors: {
    skin: 0xEADAD0, hair: 0xFFF07A, brow: 0xC9B44A,
    top: 0x7EC8F5, pants: 0xEADAD0, shoe: 0xF5F5F7, sole: 0xD8DCE4, accent: 0xFF6EC7,
    eye: 0xFFFFFF, pupil: 0x101016, mouth: 0x14141A,
  },
  sleeve: 0xEADAD0, cuffs: false, hair: 'none', topStyle: 'tee',
  face: { hideEyes: true, noBrows: true, nose: 0.65, mouthY: 0.22, jaw: 0.9 },
  fxColor: 0xFF6EC7, extras: macyExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
