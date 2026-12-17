// Simple CPU: recover to stage, dodge hazards, chase orb when present, fight in range, use finisher when it can land.
export function cpuInput(game, f) {
  const ai = f.ai || (f.ai = { cd: 0.3, spec: 2 });
  const inp = { x: 0, jump: false, down: false, attack: false, special: false };
  if (f.state === 'dead' || f.state === 'respawn') return inp;
  const rng = game.rng, dt = game.dt;
  ai.cd -= dt; ai.spec -= dt;
  const opp = game.fighters.filter((o) => o !== f && o.state !== 'dead').sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
  const solid = game.platforms.filter((p) => !p.soft); const x1 = Math.min(...solid.map((p) => p.x1)), x2 = Math.max(...solid.map((p) => p.x2));
  if (!f.grounded && (f.x < x1 + 0.3 || f.x > x2 - 0.3 || f.y < -0.3)) {
    inp.x = f.x < (x1 + x2) / 2 ? 1 : -1;
    if (f.vy < 1 && f.jumpsLeft > 0 && f.y < 2.5) inp.jump = true;
    return inp;
  }
  for (const z of game.danger) {
    if (f.x > z.x1 && f.x < z.x2) {
      if (z.jump) { if (f.grounded || (f.vy < -1 && f.jumpsLeft > 0)) inp.jump = true; inp.x = f.facing * 0.2; }
      else inp.x = f.x > (z.x1 + z.x2) / 2 ? 1 : -1;
      return inp;
    }
  }
  if (!opp) return inp;
  if (f.hasFinisher && game.t >= (f.forceFinAt ?? 0)) {
    const d = Math.hypot(opp.x - f.x, opp.y - f.y);
    if (d < f.entry.finisher.range * 0.75 || (f.forceFinAt != null && game.t > f.forceFinAt + 2.5)) { inp.x = Math.sign(opp.x - f.x) * 0.3; inp.special = true; return inp; }
  }
  let tx = opp.x, ty = opp.y, target = 'opp';
  if (game.orb && !game.fighters.some((o) => o.hasFinisher)) { tx = game.orb.x; ty = game.orb.y - f.entry.hurt.y - 0.3; target = 'orb'; }
  const dx = tx - f.x, dy = ty - f.y;
  const reach = target === 'orb' ? 2.4 : 2.2;
  if (Math.abs(dx) < reach && Math.abs(dy) < 1.7) {
    if (ai.cd <= 0) {
      const smash = f.grounded && rng() < (target === 'orb' ? 0.2 : 0.38);
      inp.x = Math.sign(dx) * (smash ? 1 : 0.3); inp.attack = true; ai.cd = 0.32 + rng() * 0.45;
    } else if (Math.abs(dx) < 1.0) inp.x = -Math.sign(dx) * 0.6;
  } else {
    if (Math.abs(dx) > 1.4) inp.x = Math.sign(dx);
    if (ai.spec <= 0 && target === 'opp' && Math.abs(dx) > 3.5 && Math.abs(dx) < 9 && Math.abs(dy) < 1.5 && rng() < 0.04) { inp.special = true; inp.x = Math.sign(dx) * 0.3; ai.spec = 2.5 + rng() * 2; }
  }
  if (dy > 1.4 && f.grounded && rng() < 0.12) inp.jump = true;
  else if (dy > 1.2 && !f.grounded && f.vy < 0 && f.jumpsLeft > 0 && rng() < 0.2) inp.jump = true;
  if (dy < -2.5 && f.grounded && f.onSoft) inp.down = true;
  return inp;
}
