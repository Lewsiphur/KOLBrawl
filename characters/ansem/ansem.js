// Ansem (@blknoiz06): original vinyl-toy caricature inspired by the PFP vibe: a cream-white cat with a long flowing white
// beard and whiskers, round orange-tinted glasses, a tan wide-brim explorer hat, a brown trench coat with a small green pin,
// and a wooden baseball bat resting on his shoulder. No logos.
// Special: Bat Crack (a dashing bat swing). Ultimate: Noiz Wizard -> "WAGMI!"
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function ansemExtras(K) {
  const { mat, mesh, nodes, sph, tube } = K, h = nodes.head, sp = nodes.spine;
  const white = mat(0xF4F1EA, { roughness: 0.65, clearcoat: 0.15 }), whiteDk = mat(0xE2DDD2, { roughness: 0.7 });
  const tan = mat(0xC9A46A, { roughness: 0.7, clearcoat: 0.1 }), band = mat(0x5A3E26, { roughness: 0.6 });
  // pink inner ears (cat ears come from the builder)
  // long white beard flowing down the chest: central tuft + two long side strands, plus a bushy mustache
  mesh(sph(0.17, 22, 16), white, h, [0, 0.2, 0.43], [0.1, 0, 0], [1.25, 0.8, 0.7]);
  mesh(sph(0.14, 20, 14), white, h, [0, -0.05, 0.42], [0, 0, 0], [1.0, 1.6, 0.6]);
  mesh(sph(0.1, 18, 12), whiteDk, h, [0, -0.34, 0.4], [0, 0, 0], [0.8, 1.8, 0.55]);
  for (const sx of [1, -1]) {
    tube([[sx * 0.12, 0.24, 0.46], [sx * 0.16, 0.02, 0.45], [sx * 0.15, -0.26, 0.42], [sx * 0.11, -0.52, 0.4]], 0.045, white, h);
    mesh(sph(0.1, 18, 12), white, h, [sx * 0.1, 0.33, 0.47], [0, 0, sx * 0.35], [1.3, 0.55, 0.6]); // bushy mustache
    for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.006, 0.003, 0.34, 5), whiteDk, h, [sx * 0.33, 0.36 + (i - 1) * 0.045, 0.36], [0.1, 0, Math.PI / 2 + sx * (i - 1) * 0.18 + sx * 0.0]);
  }
  // round orange-tinted glasses
  const rim = mat(0xB8732A, { roughness: 0.3, metalness: 0.5 }), lens = new THREE.MeshPhysicalMaterial({ color: 0xE8842A, roughness: 0.1, transparent: true, opacity: 0.55, clearcoat: 1 });
  for (const sx of [1, -1]) {
    mesh(new THREE.TorusGeometry(0.125, 0.016, 10, 32), rim, h, [sx * 0.18, 0.55, 0.47], [0, sx * 0.25, 0]);
    const l = new THREE.Mesh(new THREE.CircleGeometry(0.118, 28), lens); l.position.set(sx * 0.18, 0.55, 0.468); l.rotation.y = sx * 0.25; h.add(l);
  }
  mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 8), rim, h, [0, 0.57, 0.5], [0, 0, Math.PI / 2]);
  // ears poking up behind the hat crown
  for (const sx of [1, -1]) {
    mesh(new THREE.ConeGeometry(0.15, 0.36, 4), K.M.skin, h, [sx * 0.33, 1.2, -0.12], [0, Math.PI / 4, -sx * 0.45], [1, 1, 0.6], 0.05);
    mesh(new THREE.ConeGeometry(0.09, 0.24, 4), mat(0xF3A0A8), h, [sx * 0.33, 1.19, -0.07], [0, Math.PI / 4, -sx * 0.45], [1, 1, 0.4]);
  }
  // tan wide-brim explorer hat with a brown band, ears poking out behind the crown
  const hat = new THREE.Group(); hat.position.set(0, 0.86, -0.02); hat.rotation.set(-0.08, 0, 0.03); h.add(hat);
  mesh(new THREE.CylinderGeometry(0.8, 0.86, 0.035, 48), tan, hat, [0, 0, 0], [0, 0, 0], [1, 1, 0.95], 0.02);
  mesh(new THREE.SphereGeometry(0.46, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), tan, hat, [0, 0.0, 0], [0, 0, 0], [1, 1.05, 1], 0.025);
  mesh(new THREE.CylinderGeometry(0.465, 0.475, 0.1, 36, 1, true), band, hat, [0, 0.06, 0]);
  mesh(sph(0.1, 14, 10), tan, hat, [0, 0.44, 0], [0, 0, 0], [1.6, 0.35, 1.2]);
  // trench coat lapels + small green pin on the left breast
  const lapel = mat(0x6B5642, { roughness: 0.7 });
  for (const sx of [1, -1]) mesh(new THREE.BoxGeometry(0.1, 0.3, 0.03), lapel, sp, [sx * 0.12, 0.5, 0.265], [-0.1, 0, sx * 0.45]);
  const pin = new THREE.Group(); pin.position.set(0.2, 0.44, 0.28); sp.add(pin);
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 20), mat(0xD8B24A, { roughness: 0.3, metalness: 0.6 }), pin, [0, 0, 0], [Math.PI / 2, 0, 0]);
  mesh(sph(0.034, 14, 10), mat(0x4CC25A, { roughness: 0.3, clearcoat: 0.8 }), pin, [0, 0, 0.01], [0, 0, 0], [1, 1, 0.4]);
  // v3.16.0: wooden baseball bat gripped in the right fist (parented to handR, so it follows every swing). At rest it leans
  // back over his right shoulder; batWrist() below rotates it from the wrist so it extends forward when the arm strikes.
  const bat = new THREE.Group(); bat.name = 'ansemBat'; bat.position.set(0, -0.01, 0.03); nodes.handR.add(bat);
  const wood = mat(0xD9B36C, { roughness: 0.45, clearcoat: 0.6 }), grip = mat(0x2A2420, { roughness: 0.75 });
  mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.34, 14), grip, bat, [0, 0.04, 0]); // taped grip inside the fist
  mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), wood, bat, [0, -0.14, 0]); // knob
  mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.12, 14), wood, bat, [0, 0.26, 0]); // handle taper
  mesh(new THREE.CylinderGeometry(0.085, 0.038, 0.74, 18), wood, bat, [0, 0.69, 0], [0, 0, 0], [1, 1, 1], 0.04); // barrel
  mesh(sph(0.085, 18, 10), wood, bat, [0, 1.06, 0], [0, 0, 0], [1, 0.55, 1]);
  batWrist({ root: K.root, nodes, rest: { armR: { rot: nodes.armR.rotation.clone() } } });
}
const IMP = 1.8, DUR = 3.2;
// wrist: bat angle relative to the arm (measured from the arm's down axis toward forward). Rest = up and back over the shoulder,
// fully struck (arm swung ~1.6 rad forward) = extending straight out past the fist. Deterministic, driven only by the arm pose.
const BAT_REST = Math.PI + 0.12, BAT_STRUCK = 0.22, BAT_K = (BAT_REST - BAT_STRUCK) / 1.6;
function batWrist(ch) {
  const bat = ch.nodes.handR && ch.nodes.handR.getObjectByName('ansemBat'); if (!bat) return;
  const rx0 = ch.rest && ch.rest.armR ? ch.rest.armR.rot.x : 0;
  const fwd = Math.max(-0.5, Math.min(1.6, -(ch.nodes.armR.rotation.x - rx0)));
  const phi = BAT_REST - BAT_K * fwd;
  bat.rotation.set(Math.PI - phi, 0, 0.44 * (1 - Math.max(0, fwd) / 1.6) + 0.06);
}
// Noiz Wizard: strokes his beard -> raises the bat as green candles orbit him -> big overhead swing; a green candle eruption hits the target at IMP
function finisherPose(t, L, { S }) {
  const stroke = L([[0, 0], [0.22, 1], [0.6, 1], [0.72, 0]]);
  const raise = L([[0.7, 0], [1.05, 1], [1.35, 1], [1.5, 0]]);
  const swing = L([[1.45, 0], [1.62, -0.25], [IMP, 1], [IMP + 0.35, 1], [IMP + 0.8, 0]]);
  const st = stroke * S(t * 9);
  return {
    root: { p: [0, 0.14, 0], r: [0, 0.2 * raise - 0.35 * swing, 0], s: [1, 1, 1] },
    spine: { r: [-0.08 * stroke - 0.25 * raise + 0.45 * swing, 0.3 * raise - 0.4 * swing, 0] },
    head: { r: [0.15 * stroke - 0.15 * raise + 0.1 * swing, -0.1 * raise, 0.05 * st] },
    jaw: { r: [0.15 * swing, 0, 0] },
    armL: { r: [-1.6 * stroke - 0.6 * raise, 0, 0.6 * stroke + 0.4 * raise] },
    armR: { r: [-0.8 * stroke - 2.9 * raise - 1.2 * swing, 0, -0.2 - 0.3 * raise + 0.6 * swing] },
    legL: { r: [-0.15 * swing, 0, 0.08] }, legR: { r: [0.15 * swing, 0, -0.08] },
  };
}
function finisherFX(scene, character, K) {
  const { add, ease, win, TAU } = K;
  const group = new THREE.Group(); group.name = 'finisherFX'; scene.add(group);
  const green = new THREE.MeshStandardMaterial({ color: 0x3BD46A, emissive: 0x1FA84A, emissiveIntensity: 0.9, roughness: 0.35 });
  const red = new THREE.MeshStandardMaterial({ color: 0xE0483C, emissive: 0xA0201A, emissiveIntensity: 0.6, roughness: 0.35 });
  // orbiting candles around him during the windup
  const orbit = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), i % 3 === 2 ? red : green); group.add(m); orbit.push(m); }
  // eruption at the target: rising candles of increasing height
  const cols = []; for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, 0.34), i === 5 ? red : green); m.geometry.translate(0, 0.5, 0); group.add(m); cols.push(m); }
  const rings = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64), add(i ? 0xffffff : 0x3BD46A, 1)); m.rotation.x = -Math.PI / 2; group.add(m); return m; });
  const light = new THREE.PointLight(0x4CE07A, 0, 18, 1.4); group.add(light);
  const wp = new THREE.Vector3();
  function update(ft, ctx) {
    batWrist(character);
    group.visible = ft >= 0 && ft < DUR; if (!group.visible) return { shake: 0, flash: 0 };
    const F = K.frame(character, ctx), b = F.base, tg = F.tgt, sc = F.scale;
    const after = ft - IMP;
    character.root.getWorldPosition(wp);
    const ob = win(ft, 0.6, 1.5); orbit.forEach((m, i) => { m.visible = ob > 0 && ob < 1; if (m.visible) { const a = ft * 4 + (i / 6) * TAU; m.position.set(b.x + Math.cos(a) * 1.3 * sc, b.y + (1.3 + 0.3 * Math.sin(ft * 5 + i)) * sc, Math.sin(a) * 1.3 * sc); m.scale.setScalar(sc * Math.sin(ob * Math.PI)); } });
    cols.forEach((m, i) => { const u = (after - i * 0.04) / 0.8; m.visible = u > 0 && u < 1; if (m.visible) { const rise = Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - Math.max(0, u - 0.7) / 0.3); m.position.set(tg.x + (i - 3) * 0.42 * sc, tg.y, tg.z + ((i % 2) - 0.5) * 0.3 * sc); m.scale.set(sc, sc * (0.8 + i % 3 * 0.6) * 2.2 * rise, sc); } });
    rings.forEach((r, i) => { const u = (after - i * 0.1) / 0.6; r.visible = u > 0 && u < 1; if (r.visible) { r.position.set(tg.x, tg.y + 0.05, tg.z); r.scale.setScalar((0.5 + 7 * (1 - Math.pow(1 - u, 2))) * sc); r.material.opacity = 1 - u; } });
    light.position.set(tg.x, tg.y + 2, tg.z + 1); light.intensity = ft < IMP ? 8 * win(ft, 0.6, 1.4) : 90 * Math.max(0, 1 - after / 0.5);
    const shake = after > 0 && after < 0.5 ? 0.34 * (1 - after / 0.5) : 0;
    const flash = after > 0 && after < 0.25 ? 0.7 * (1 - after / 0.25) : 0;
    return { shake, flash };
  }
  return { group, update };
}
const F = makeToyFighter({
  id: 'ansem', name: 'Ansem', handle: '@blknoiz06', seed: 66, finisherName: 'Noiz Wizard', impact: IMP, duration: DUR, swagger: 1.1,
  colors: { skin: 0xEFE6CF, hair: 0xEFE6CF, brow: 0xD8CBB0, top: 0x7A624A, pants: 0x4A4038, shoe: 0x3A2E26, sole: 0x221C18, accent: 0x3BD46A, pupil: 0x2a2018, mouth: 0x8a4a4a },
  hair: 'none', ears: 'cat', topStyle: 'jacket',
  face: { bigEyes: false, lids: 0.35, noBrows: true, hideEyes: false },
  fxColor: 0x3BD46A, extras: ansemExtras, finisherPose, finisherFX,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
