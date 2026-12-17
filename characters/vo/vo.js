// Vo (@vohvohh): original vinyl-toy caricature inspired by the PFP vibe: a cute golden cartoon pup with long floppy ears,
// big brown eyes with lashes, cream muzzle, a floating golden halo, and a teal zip jacket with pink/white diagonal stripes.
// No Avalanche logo or branding. Special + ultimate are PLACEHOLDERS (TODO: design later).
import * as THREE from 'three';
import { makeToyFighter } from '../common/toy.js';

function voExtras(K) {
  const { mat, mesh, nodes, sph } = K, h = nodes.head, sp = nodes.spine;
  const fur = mat(0xE8B75E, { roughness: 0.6, clearcoat: 0.3 }), furDk = mat(0xD19A3E, { roughness: 0.65 });
  const cream = mat(0xF8EBC0, { roughness: 0.6 }), spot = mat(0xC98F3A, { roughness: 0.7 });
  // muzzle + nose
  mesh(sph(0.24, 28, 18), cream, h, [0, 0.3, 0.36], [0.15, 0, 0], [1.25, 0.78, 0.8], 0.03);
  mesh(sph(0.07, 18, 12), mat(0x141014, { roughness: 0.25, clearcoat: 1 }), h, [0, 0.37, 0.55], [0.2, 0, 0], [1.3, 0.85, 0.9]);
  // gentle smile on the muzzle
  mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 20, Math.PI * 0.8), mat(0x2a1a14), h, [0, 0.27, 0.545], [0, 0, Math.PI * 1.1], [1, 0.6, 1]);
  // cheek spots
  for (const sx of [1, -1]) for (const [dx, dy, r] of [[0.0, 0.0, 0.035], [0.07, 0.04, 0.028], [0.05, -0.06, 0.03], [-0.05, -0.05, 0.024]]) mesh(sph(r, 10, 8), spot, h, [sx * (0.33 + dx), 0.33 + dy, 0.36], [0, sx * 0.6, 0], [1, 1, 0.3]);
  // long floppy ears hanging beside the head
  for (const sx of [1, -1]) {
    mesh(sph(0.2, 22, 16), fur, h, [sx * 0.52, 0.36, -0.06], [0, 0, sx * 0.12], [0.55, 1.9, 0.95], 0.04);
    mesh(sph(0.14, 18, 12), furDk, h, [sx * 0.55, 0.08, -0.02], [0, 0, sx * 0.1], [0.5, 0.9, 0.8]);
  }
  // lashes on the outer eye corners
  for (const sx of [1, -1]) for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.08, 6), mat(0x141014), h, [sx * (0.33 + i * 0.025), 0.66 + i * 0.012, 0.4], [0.2, 0, -sx * (0.6 + i * 0.2)]);
  // golden halo floating above
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 12, 48), new THREE.MeshPhysicalMaterial({ color: 0xF2B33A, emissive: 0xE08A10, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.4, clearcoat: 1 }));
  halo.rotation.x = Math.PI / 2 - 0.15; halo.position.set(0, 1.2, -0.02); halo.castShadow = false; nodes.hair.add(halo);
  // jacket: white collar lining + diagonal pink/white stripes on the chest
  mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 28), mat(0xF4F4F4, { roughness: 0.5 }), sp, [0, 0.64, 0.0], [Math.PI / 2 - 0.2, 0, 0], [1.1, 1, 1]);
  const pink = mat(0xE8478F, { roughness: 0.5 }), white = mat(0xF6F6F6, { roughness: 0.5 });
  for (const sx of [1, -1]) {
    mesh(new THREE.BoxGeometry(0.1, 0.42, 0.02), pink, sp, [sx * 0.2, 0.42, 0.245], [-0.1, 0, sx * 0.55]);
    mesh(new THREE.BoxGeometry(0.04, 0.42, 0.022), white, sp, [sx * 0.12, 0.42, 0.25], [-0.1, 0, sx * 0.55]);
  }
  mesh(new THREE.BoxGeometry(0.025, 0.5, 0.02), mat(0x2a2a30), sp, [0, 0.38, 0.262]);
  // little yellow zipper pulls
  for (const sx of [1, -1]) mesh(sph(0.025, 10, 8), mat(0xF2C230), sp, [sx * 0.07, 0.5, 0.265]);
}
const F = makeToyFighter({
  id: 'vo', name: 'Vo', handle: '@vohvohh', seed: 91, finisherName: 'TODO Ultimate', impact: 1.0, duration: 2.4, swagger: 1.0,
  colors: { skin: 0xE8B75E, hair: 0xE8B75E, brow: 0x8a5a20, top: 0x1FB8A6, pants: 0x1b8f84, shoe: 0xF2F2F2, sole: 0xE8478F, accent: 0xF2B33A, eye: 0x7A3E14, pupil: 0x140c08, mouth: 0x3a2018 },
  hair: 'none', topStyle: 'jacket',
  face: { bigEyes: true, lids: 0.0, noBrows: true, smile: 0.8, jaw: 1.0 },
  fxColor: 0xF2B33A, extras: voExtras,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
