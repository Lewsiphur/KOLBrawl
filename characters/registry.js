// KOL Brawl roster. One entry per fighter: add a folder under characters/ + one entry here.
// Frame data is in 60 fps frames. Knockback: v = (base + growth * percentAfterHit * (1 + damage / 20)) * (100 / weight)
// pose / windup: per-node Euler offsets (radians) layered on top of the base clip while a move plays.
export const ROSTER = [
  {
    id: 'rex', name: 'Lewtenant Rex', short: 'REX', handle: '@Lewsiphur', portrait: 'assets/lewsiphur-pfp.jpg', color: '#FFC21A',
    module: './lewtenant-rex/lewtenant-rex.js',
    scale: 0.82, height: 2.7, hurt: { y: 1.3, r: 1.05 },
    stats: { weight: 112, walk: 7, air: 6, accel: 45, jump: 15, doubleJump: 13, gravity: 38, maxFall: 18 },
    moves: {
      jab: { type: 'melee', name: 'Headset Slap', startup: 5, active: 4, recovery: 10, damage: 4, angle: 40, base: 6, growth: 0.05,
        hitbox: { x: 1.3, y: 1.5, r: 1.0 }, pose: { armL: [-1.4, 0, -0.4], armR: [-0.6, 0, 0.3], spine: [0.2, 0, 0], neck1: [0.3, 0, 0] } },
      smash: { type: 'melee', name: 'Neck Whip', startup: 12, active: 5, recovery: 22, damage: 13, angle: 42, base: 9, growth: 0.12,
        hitbox: { x: 1.9, y: 2.0, r: 1.3 }, windup: { neck1: [-0.5, 0, 0], neck2: [-0.3, 0, 0], spine: [-0.2, 0, 0] },
        pose: { neck1: [0.75, 0, 0], neck2: [0.5, 0, 0], head: [0.4, 0, 0], spine: [0.35, 0, 0], jaw: [0.5, 0, 0] } },
      special: { type: 'projectile', name: 'Burger Toss', startup: 10, active: 1, recovery: 18, damage: 7, angle: 30, base: 7, growth: 0.07,
        speed: 17, life: 1.1, spawn: { x: 1.2, y: 2.0 }, r: 0.6, mesh: 'burger', pose: { armL: [-2.4, 0, -0.2], jaw: [0.5, 0, 0], spine: [0.15, 0, 0] } },
    },
    finisher: { name: 'Drive-Thru Liquidation', title: 'LIQUIDATED!', titleColor: '#FF2230', duration: 3.0, impact: 1.05,
      damage: 30, base: 26, growth: 0.12, angle: 38, range: 9, impactLocal: [0, 0, 0], fxSpace: 'world' },
  },
  {
    id: 'frisk', name: 'Frisk', short: 'FRISK', handle: '@friskk', portrait: 'assets/friskk-pfp.jpg', color: '#3BFFE0',
    module: './frisk/frisk.js',
    scale: 0.9, height: 2.6, hurt: { y: 1.25, r: 1.0 },
    stats: { weight: 92, walk: 8, air: 6.8, accel: 55, jump: 15.5, doubleJump: 13.5, gravity: 36, maxFall: 17 },
    moves: {
      jab: { type: 'melee', name: 'Bored Jab', startup: 4, active: 4, recovery: 9, damage: 3.5, angle: 38, base: 6, growth: 0.05,
        hitbox: { x: 1.2, y: 1.5, r: 0.95 }, pose: { armR: [-1.5, 0, 0.35], spine: [0, -0.4, 0] } },
      smash: { type: 'melee', name: 'Ecto Kick', startup: 11, active: 5, recovery: 20, damage: 12, angle: 40, base: 9, growth: 0.12,
        hitbox: { x: 1.7, y: 1.0, r: 1.2 }, windup: { legL: [0.6, 0, 0], spine: [-0.2, 0, 0] },
        pose: { legL: [-1.5, 0, 0], spine: [-0.3, 0, 0], armL: [-0.6, 0, 1.0], armR: [0.4, 0, -0.8] } },
      special: { type: 'dash', name: 'Phase Dash', startup: 6, active: 12, recovery: 14, damage: 9, angle: 35, base: 8, growth: 0.09,
        dashSpeed: 22, intangible: true, hitbox: { x: 0.8, y: 1.3, r: 1.2 },
        pose: { spine: [0.5, 0, 0], armL: [-1.6, 0, 0], armR: [-1.6, 0, 0], hair: [0.3, 0, 0] } },
    },
    finisher: { name: 'Rug Phase', title: 'PHASED OUT!', titleColor: '#3BFFE0', duration: 3.2, impact: 1.5,
      damage: 30, base: 26, growth: 0.12, angle: 50, range: 9, impactLocal: [0, 0, 1.8], fxSpace: 'local' },
  },
  {
    // PLACEHOLDER kit: special + ultimate are TODO (generic orb toss + generic slam). Built with characters/common/toy.js.
    id: 'frankdgods', name: 'FrankDGods', short: 'FRANK', handle: '@frankdegods', portrait: 'assets/frankdgods-pfp.jpg', color: '#FF7FB0',
    module: './frankdgods/frankdgods.js', placeholder: true,
    scale: 0.9, height: 2.6, hurt: { y: 1.25, r: 1.0 },
    stats: { weight: 100, walk: 7.6, air: 6.4, accel: 50, jump: 15.2, doubleJump: 13.2, gravity: 37, maxFall: 17.5 },
    moves: {
      jab: { type: 'melee', name: 'Bead Swipe', startup: 5, active: 4, recovery: 10, damage: 4, angle: 40, base: 6, growth: 0.05,
        hitbox: { x: 1.2, y: 1.5, r: 0.95 }, pose: { armR: [-1.5, 0, 0.3], spine: [0, -0.35, 0] } },
      smash: { type: 'melee', name: 'Drip Kick', startup: 12, active: 5, recovery: 21, damage: 12.5, angle: 41, base: 9, growth: 0.12,
        hitbox: { x: 1.7, y: 1.0, r: 1.2 }, windup: { legL: [0.6, 0, 0], spine: [-0.2, 0, 0] }, pose: { legL: [-1.5, 0, 0], spine: [-0.3, 0, 0], armL: [-0.6, 0, 1.0] } },
      special: { type: 'projectile', name: 'TODO Special', startup: 10, active: 1, recovery: 18, damage: 6, angle: 30, base: 7, growth: 0.07,
        speed: 16, life: 1.0, spawn: { x: 1.1, y: 1.6 }, r: 0.55, mesh: 'orb', pose: { armR: [-1.8, 0, 0.2], spine: [0.15, 0, 0] } },
    },
    finisher: { name: 'TODO Ultimate', title: 'ULTIMATE!', titleColor: '#FF7FB0', duration: 2.4, impact: 1.0,
      damage: 28, base: 24, growth: 0.12, angle: 45, range: 8, impactLocal: [0, 0, 0], fxSpace: 'world' },
  },
  {
    // PLACEHOLDER kit: special + ultimate are TODO (generic orb toss + generic slam). Built with characters/common/toy.js.
    id: 'toly', name: 'Toly', short: 'TOLY', handle: '@toly', portrait: 'assets/toly-pfp.jpg', color: '#9A5CFF',
    module: './toly/toly.js', placeholder: true,
    scale: 0.9, height: 2.6, hurt: { y: 1.25, r: 1.0 },
    stats: { weight: 100, walk: 7.6, air: 6.4, accel: 50, jump: 15.2, doubleJump: 13.2, gravity: 37, maxFall: 17.5 },
    moves: {
      jab: { type: 'melee', name: 'Quick Jab', startup: 5, active: 4, recovery: 10, damage: 4, angle: 40, base: 6, growth: 0.05,
        hitbox: { x: 1.2, y: 1.5, r: 0.95 }, pose: { armR: [-1.5, 0, 0.3], spine: [0, -0.35, 0] } },
      smash: { type: 'melee', name: 'Heel Kick', startup: 12, active: 5, recovery: 21, damage: 12.5, angle: 41, base: 9, growth: 0.12,
        hitbox: { x: 1.7, y: 1.0, r: 1.2 }, windup: { legL: [0.6, 0, 0], spine: [-0.2, 0, 0] }, pose: { legL: [-1.5, 0, 0], spine: [-0.3, 0, 0], armL: [-0.6, 0, 1.0] } },
      special: { type: 'projectile', name: 'TODO Special', startup: 10, active: 1, recovery: 18, damage: 6, angle: 30, base: 7, growth: 0.07,
        speed: 16, life: 1.0, spawn: { x: 1.1, y: 1.6 }, r: 0.55, mesh: 'orb', pose: { armR: [-1.8, 0, 0.2], spine: [0.15, 0, 0] } },
    },
    finisher: { name: 'TODO Ultimate', title: 'ULTIMATE!', titleColor: '#9A5CFF', duration: 2.4, impact: 1.0,
      damage: 28, base: 24, growth: 0.12, angle: 45, range: 8, impactLocal: [0, 0, 0], fxSpace: 'world' },
  },
  {
    // PLACEHOLDER kit: special + ultimate are TODO (generic orb toss + generic slam). Built with characters/common/toy.js.
    id: 'loshmi', name: 'Loshmi', short: 'LOSHMI', handle: '@loshmi', portrait: 'assets/loshmi-pfp.jpg', color: '#6FA8E6',
    module: './loshmi/loshmi.js', placeholder: true,
    scale: 0.9, height: 2.6, hurt: { y: 1.25, r: 1.0 },
    stats: { weight: 100, walk: 7.6, air: 6.4, accel: 50, jump: 15.2, doubleJump: 13.2, gravity: 37, maxFall: 17.5 },
    moves: {
      jab: { type: 'melee', name: 'Quick Jab', startup: 5, active: 4, recovery: 10, damage: 4, angle: 40, base: 6, growth: 0.05,
        hitbox: { x: 1.2, y: 1.5, r: 0.95 }, pose: { armR: [-1.5, 0, 0.3], spine: [0, -0.35, 0] } },
      smash: { type: 'melee', name: 'Heel Kick', startup: 12, active: 5, recovery: 21, damage: 12.5, angle: 41, base: 9, growth: 0.12,
        hitbox: { x: 1.7, y: 1.0, r: 1.2 }, windup: { legL: [0.6, 0, 0], spine: [-0.2, 0, 0] }, pose: { legL: [-1.5, 0, 0], spine: [-0.3, 0, 0], armL: [-0.6, 0, 1.0] } },
      special: { type: 'projectile', name: 'TODO Special', startup: 10, active: 1, recovery: 18, damage: 6, angle: 30, base: 7, growth: 0.07,
        speed: 16, life: 1.0, spawn: { x: 1.1, y: 1.6 }, r: 0.55, mesh: 'orb', pose: { armR: [-1.8, 0, 0.2], spine: [0.15, 0, 0] } },
    },
    finisher: { name: 'TODO Ultimate', title: 'ULTIMATE!', titleColor: '#6FA8E6', duration: 2.4, impact: 1.0,
      damage: 28, base: 24, growth: 0.12, angle: 45, range: 8, impactLocal: [0, 0, 0], fxSpace: 'world' },
  },
  {
    // PLACEHOLDER kit: special + ultimate are TODO (generic orb toss + generic slam). Built with characters/common/toy.js.
    id: 'vo', name: 'Vo', short: 'VO', handle: '@vohvohh', portrait: 'assets/vo-pfp.jpg', color: '#1FB8A6',
    module: './vo/vo.js', viewer: { hero: { target: 1.65, r: 7.2, h: 2.4 } }, placeholder: true,
    scale: 0.9, height: 2.6, hurt: { y: 1.25, r: 1.0 },
    stats: { weight: 100, walk: 7.6, air: 6.4, accel: 50, jump: 15.2, doubleJump: 13.2, gravity: 37, maxFall: 17.5 },
    moves: {
      jab: { type: 'melee', name: 'Quick Jab', startup: 5, active: 4, recovery: 10, damage: 4, angle: 40, base: 6, growth: 0.05,
        hitbox: { x: 1.2, y: 1.5, r: 0.95 }, pose: { armR: [-1.5, 0, 0.3], spine: [0, -0.35, 0] } },
      smash: { type: 'melee', name: 'Heel Kick', startup: 12, active: 5, recovery: 21, damage: 12.5, angle: 41, base: 9, growth: 0.12,
        hitbox: { x: 1.7, y: 1.0, r: 1.2 }, windup: { legL: [0.6, 0, 0], spine: [-0.2, 0, 0] }, pose: { legL: [-1.5, 0, 0], spine: [-0.3, 0, 0], armL: [-0.6, 0, 1.0] } },
      special: { type: 'projectile', name: 'TODO Special', startup: 10, active: 1, recovery: 18, damage: 6, angle: 30, base: 7, growth: 0.07,
        speed: 16, life: 1.0, spawn: { x: 1.1, y: 1.6 }, r: 0.55, mesh: 'orb', pose: { armR: [-1.8, 0, 0.2], spine: [0.15, 0, 0] } },
    },
    finisher: { name: 'TODO Ultimate', title: 'ULTIMATE!', titleColor: '#1FB8A6', duration: 2.4, impact: 1.0,
      damage: 28, base: 24, growth: 0.12, angle: 45, range: 8, impactLocal: [0, 0, 0], fxSpace: 'world' },
  },
];
export const getFighter = (id) => ROSTER.find((f) => f.id === id) || ROSTER[0];
export const loadFighterModule = (entry) => import(new URL(entry.module, import.meta.url).href);
