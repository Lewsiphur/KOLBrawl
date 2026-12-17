// Loshmi (@loshmi): original vinyl-toy caricature. Short dark buzz cut with a faded side, short beard and mustache, thick brows,
// calm half-smile, steel-blue hoodie over a black tee. Special + ultimate are PLACEHOLDERS (TODO: design later).
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function loshmiExtras(K) {
  const { mat, mesh, nodes } = K;
  // short trimmed beard: jaw + chin shell kept below the mouth, thin mustache from the spec
  const bm = mat(0x2a201a, { roughness: 0.8, clearcoat: 0.1 });
  mesh(new THREE.SphereGeometry(0.512, 40, 16, Math.PI * 0.5 - 1.45, 2.9, Math.PI * 0.66, Math.PI * 0.34), bm, nodes.head, [0, 0.5, 0.01], [0, 0, 0], [1.1, 1.06, 0.96]);
  mesh(new THREE.SphereGeometry(0.35, 36, 14, Math.PI * 0.5 - 1.35, 2.7, Math.PI * 0.5, Math.PI * 0.36), bm, nodes.head, [0, 0.27, 0.13], [0.2, 0, 0], [1.17, 0.88, 1.02]);
  mesh(K.sph(0.16), bm, nodes.head, [0, 0.07, 0.35], [0.3, 0, 0], [1.5, 0.6, 0.8]);
  // black tee visible inside the hood opening
  mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 24), mat(0x141418, { roughness: 0.7 }), nodes.spine, [0, 0.62, 0.02]);
  // hood drawstrings
}
const F = makeToyFighter({
  id: 'loshmi', name: 'Loshmi', handle: '@loshmi', seed: 77, finisherName: 'TODO Ultimate', impact: 1.0, duration: 2.4, swagger: 0.8,
  colors: { skin: 0xD9A77E, hair: 0x1d1714, brow: 0x1d1714, top: 0x4F7FB8, pants: 0x2a2d36, shoe: 0xF2F2F2, sole: 0xCFCFD6, accent: 0x6FA8E6, pupil: 0x3a2a1c, mouth: 0x5a2a2a },
  hair: 'short', topStyle: 'hoodie',
  face: { lids: 0.45, mustache: 0.0, mustache: 0.9, facialColor: 0x2a201a, smile: 0.7, jaw: 1.1, browW: 1.2, browTilt: 0.05, nose: 1.1 },
  fxColor: 0x6FA8E6, extras: loshmiExtras,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
