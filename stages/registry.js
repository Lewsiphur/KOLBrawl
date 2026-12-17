// Stage registry. A stage is a data + build() module: spawns, platforms (colliders), camera bounds, blast zone, hazards.
import ftxArena from './ftx-arena.js';
import ftxHqBahamas from './ftx-hq-bahamas.js';
export const STAGES = [ftxArena, ftxHqBahamas];
export const getStage = (id) => STAGES.find((s) => s.id === id) || STAGES[0];
