// Toly (@toly): original vinyl-toy caricature inspired by the PFP vibe: black dad hat with BP26, yellow bandana mask over nose/mouth,
// messy dark hair with violet fringe, purple eyes, black techwear jacket with an open collar. No logos, no "S" mark, no text.
// Special + ultimate are PLACEHOLDERS (TODO: design later).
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
  for (const [x, m, l] of [[-0.3, violet, 0.3], [-0.16, hair, 0.26], [-0.02, violet, 0.32], [0.12, hair, 0.24], [0.26, violet, 0.3]]) mesh(new THREE.ConeGeometry(0.07, l, 7), m, hn, [x, 0.26 - l * 0.35, 0.44], [2.75, 0, -x * 1.6], [1, 1, 0.55]);
  for (const sx of [1, -1]) { mesh(new THREE.SphereGeometry(0.13, 14, 10), hair, hn, [sx * 0.5, 0.05, -0.08], [0, 0, 0], [0.7, 1.4, 1]); mesh(new THREE.ConeGeometry(0.08, 0.3, 7), hair, hn, [sx * 0.52, -0.14, 0.02], [0, 0, sx * 0.35]); }
  // black dad hat / sports cap: rounded crown, curved front brim worn forward (eyes stay visible), "BP26" text on the side
  const hg = new THREE.Group(); hg.rotation.set(-0.12, 0, 0.04); hg.position.set(0, 0.1, -0.04); h.add(hg);
  mesh(new THREE.SphereGeometry(0.55, 40, 22, 0, Math.PI * 2, 0, Math.PI * 0.5), hat, hg, [0, 0.62, -0.02], [0, 0, 0], [1.0, 0.82, 1.0], 0.025);
  mesh(new THREE.SphereGeometry(0.04, 12, 8), hat, hg, [0, 1.07, -0.02]);
  // curved brim: front half-disc whose surface droops toward the tip and sides (dad-hat curve)
  const bg = new THREE.CylinderGeometry(0.5, 0.5, 0.03, 40, 1, false, -Math.PI * 0.5 - 0.3, Math.PI + 0.6);
  { const pos = bg.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const rr = Math.hypot(x, z) / 0.5; const fwd = Math.max(0, z / 0.5); pos.setY(i, pos.getY(i) - 0.2 * rr * rr * (0.35 + 0.65 * fwd) - 0.05 * rr * rr * (x / 0.5) ** 2); } bg.computeVertexNormals(); }
  const brim = mesh(bg, hat, hg, [0, 0.71, 0.2], [0.06, 0, 0], [1.0, 1, 1.2], 0.03);
  // panel seams
  for (let i = 0; i < 6; i++) { const a2 = (i / 6) * Math.PI * 2; mesh(new THREE.TorusGeometry(0.552, 0.006, 6, 30, Math.PI * 0.5), mat(0x2a2a34), hg, [0, 0.62, -0.02], [0, a2, 0], [1.0, 0.82, 1.0]); }
  // "BP26" on the side of the crown (character's left, +X), light grey
  const txt = canvasTex(256, 96, (g) => { g.clearRect(0, 0, 256, 96); g.fillStyle = '#d8dce6'; g.font = 'italic 900 70px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BP26', 128, 52); });
  const tm = new THREE.MeshBasicMaterial({ map: txt, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const side = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), tm);
  side.position.set(0.515, 0.8, -0.02); side.rotation.set(0, Math.PI / 2, -0.05); hg.add(side);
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
const F = makeToyFighter({
  id: 'toly', name: 'Toly', handle: '@toly', seed: 52, finisherName: 'TODO Ultimate', impact: 1.0, duration: 2.4, swagger: 1.1,
  colors: { skin: 0xE3B48E, hair: 0x17141f, brow: 0x14101a, top: 0x1b1b22, pants: 0x16161c, shoe: 0x23232c, sole: 0x0d0d12, accent: 0xF7C62A, pupil: 0x6a3ad0, mouth: 0x4A1A1A },
  hair: 'none', topStyle: 'jacket', face: { lids: 0.42, lidTilt: 0.12, browTilt: 0.15, browW: 1.15, look: [0, -0.2] },
  fxColor: 0x9a5cff, extras: tolyExtras,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
