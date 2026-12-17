// FrankDGods (@FrankDGods): original vinyl-toy caricature. Bleached tight curls, mustache, sleepy smug lids, blue tee, stacked bead necklaces.
// Special + ultimate are PLACEHOLDERS (TODO: design later).
import { makeToyFighter } from '../common/toy.js';
const F = makeToyFighter({
  id: 'frankdgods', name: 'FrankDGods', handle: '@frankdegods', seed: 31, finisherName: 'TODO Ultimate', impact: 1.0, duration: 2.4, swagger: 1.4,
  colors: { skin: 0xF2D2B8, hair: 0xF0E6A8, brow: 0x3A2414, top: 0x3550C8, pants: 0x22252E, shoe: 0xF4F4F4, sole: 0x22252E, accent: 0xFF7FB0, pupil: 0x2A1A10, mouth: 0x4A1A1A },
  hair: 'crop', topStyle: 'tee',
  face: { lids: 0.9, lidTilt: 0.08, mustache: 1.25, facialColor: 0x3A2414, smile: 0.75, jaw: 1.08, chin: true, look: [0.3, 0], browTilt: -0.08, browW: 1.1 },
  necklace: [0xF7F2EA, 0xFF7FB0, 0x4FD6C8],
  fxColor: 0xFF7FB0,
});
export const { CHARACTER, FINISHER_IMPACT, build, prepareExport, createFinisherFX } = F;
