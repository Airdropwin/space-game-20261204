import { BELT, FIELD, PLANETS, PICKUP_RANGE, SHARD_SEEDS, SHIP_RADIUS, SHIP_SPEED_CAP, STEP, VOYAGE_LIMIT } from './config.js';

export function createWorld(seed) {
  const shards = SHARD_SEEDS.map((item, index) => ({ ...item, id: index, active: true }));
  const state = { x: FIELD.station.x, y: FIELD.station.y, vx: 0, vy: 0, angle: -0.82, power: 60, fuel: 100, hull: 100, voyage: 1, launched: false, ended: false, endedReason: '', ticks: 0, burns: 0, salvage: 0, finds: [], voyageFinds: [], visited: new Set(), shards, path: [], heatClock: 0, rng: (seed >>> 0) || 1 };
  state.voyageTotals = [0, 0, 0];
  function resetVoyage(number = 1) {
    state.x = FIELD.station.x; state.y = FIELD.station.y; state.vx = 0; state.vy = 0; state.angle = -0.82;
    state.fuel = 100; state.hull = 100; state.voyage = number; state.launched = false; state.ended = false;
    state.endedReason = ''; state.ticks = 0; state.burns = 0; state.voyageFinds = []; state.visited = new Set(); state.heatClock = 0; state.path = [];
    for (const shard of state.shards) shard.active = true;
  }
  function recordFind(label, value, kind, color = '#65f1d4') {
    const find = { label, value, kind, color, voyage: state.voyage };
    state.finds.unshift(find); state.voyageFinds.unshift(find); state.salvage += value;
    state.voyageTotals[state.voyage - 1] += value;
    return find;
  }
  function launch() {
    if (state.launched || state.ended) return false;
    const cost = Math.round(10 + state.power * 0.2);
    if (state.fuel < cost) return false;
    state.fuel -= cost;
    const speed = 1.45 + state.power * 0.018;
    state.vx = Math.cos(state.angle) * speed; state.vy = Math.sin(state.angle) * speed;
    state.launched = true; state.path = [{ x: state.x, y: state.y }];
    return true;
  }
  function burnToward(x, y) {
    if (!state.launched || state.ended || state.burns >= 2 || state.fuel < 15) return false;
    const angle = Math.atan2(y - state.y, x - state.x);
    state.vx = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, state.vx + Math.cos(angle) * 1.15)); state.vy = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, state.vy + Math.sin(angle) * 1.15));
    state.fuel -= 15; state.burns += 1; return true;
  }
  function finish(reason) {
    state.ended = true; state.endedReason = reason;
  }
  function step() {
    if (!state.launched || state.ended) return [];
    const events = []; state.ticks += 1;
    let ax = 0; let ay = 0;
    for (const planet of PLANETS) {
      const dx = planet.x - state.x; const dy = planet.y - state.y;
      const distanceSq = Math.max(900, dx * dx + dy * dy);
      const force = Math.min(0.072, planet.mass / distanceSq * 0.33);
      ax += dx / Math.sqrt(distanceSq) * force; ay += dy / Math.sqrt(distanceSq) * force;
    }
    const hx = FIELD.star.x - state.x; const hy = FIELD.star.y - state.y;
    const starDist = Math.max(1, Math.hypot(hx, hy));
    if (starDist < 72) {
      state.heatClock += STEP;
      if (state.heatClock > 0.24) { state.hull = Math.max(0, state.hull - 5); state.heatClock = 0; events.push({ type: 'damage', label: 'HELIOS HEAT' }); }
    }
    const starForce = Math.min(0.028, 125 / Math.max(2200, starDist * starDist));
    ax += hx / starDist * starForce; ay += hy / starDist * starForce;
    state.vx = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, state.vx + ax));
    state.vy = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, state.vy + ay));
    state.x += state.vx; state.y += state.vy;
    if (state.ticks % 3 === 0) { state.path.push({ x: state.x, y: state.y }); if (state.path.length > 190) state.path.shift(); }
    if (state.x < 0 || state.x > FIELD.width || state.y < 0 || state.y > FIELD.height) finish('LOST BEYOND THE CHART');
    if (!state.ended && Math.hypot(state.x - FIELD.station.x, state.y - FIELD.station.y) < 31 && state.ticks > 90) finish('KESTREL DOCKING');
    for (let index = 0; index < state.shards.length; index += 1) {
      const shard = state.shards[index];
      if (shard.active && Math.hypot(state.x - shard.x, state.y - shard.y) < PICKUP_RANGE) {
        shard.active = false; recordFind(`STARFALL SHARD ${String(index + 1).padStart(2, '0')}`, shard.value, 'shard'); events.push({ type: 'pickup', label: `SHARD +${shard.value}` });
      }
    }
    for (let index = 0; index < PLANETS.length; index += 1) {
      const planet = PLANETS[index]; const distance = Math.hypot(state.x - planet.x, state.y - planet.y);
      if (!state.visited.has(planet.name) && Math.abs(distance - (planet.r + 21)) < 8) {
        state.visited.add(planet.name); recordFind(planet.find, planet.value, 'site', planet.color); events.push({ type: 'scan', label: `${planet.name} SITE SCANNED` });
      }
      if (distance < planet.r + SHIP_RADIUS - 4 && state.ticks % 30 === 0) {
        state.hull = Math.max(0, state.hull - 12); events.push({ type: 'damage', label: 'ASTEROID / ORBIT IMPACT' });
      }
    }
    const beltDist = Math.abs(Math.pow((state.x - BELT.x) / BELT.rx, 2) + Math.pow((state.y - BELT.y) / BELT.ry, 2) - 1);
    if (beltDist < 0.035 && state.ticks % 25 === 0) { state.hull = Math.max(0, state.hull - 9); events.push({ type: 'damage', label: 'BELT STRIKE' }); }
    if (state.fuel <= 0 && !state.ended) finish('FUEL DEPLETED');
    if (state.hull <= 0 && !state.ended) finish('HULL BREACH · TOWED TO KESTREL');
    if (state.ticks >= VOYAGE_LIMIT && !state.ended) finish('FLIGHT WINDOW CLOSED · TOWED');
    if (state.ended) events.push({ type: 'end', label: state.endedReason });
    return events;
  }
  function predict(angle = state.angle, power = state.power, limit = 540) {
    let x = FIELD.station.x; let y = FIELD.station.y; let vx = Math.cos(angle) * (1.45 + power * 0.018); let vy = Math.sin(angle) * (1.45 + power * 0.018);
    const points = [{ x, y }];
    for (let i = 0; i < limit; i += 1) {
      let ax = 0; let ay = 0;
      for (const planet of PLANETS) {
        const dx = planet.x - x; const dy = planet.y - y; const d2 = Math.max(900, dx * dx + dy * dy); const f = Math.min(0.072, planet.mass / d2 * 0.33);
        ax += dx / Math.sqrt(d2) * f; ay += dy / Math.sqrt(d2) * f;
      }
      const dx = FIELD.star.x - x; const dy = FIELD.star.y - y; const d = Math.max(1, Math.hypot(dx, dy)); const sf = Math.min(0.028, 125 / Math.max(2200, d * d));
      ax += dx / d * sf; ay += dy / d * sf;
      vx = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, vx + ax)); vy = Math.max(-SHIP_SPEED_CAP, Math.min(SHIP_SPEED_CAP, vy + ay)); x += vx; y += vy;
      if (i % 3 === 0) points.push({ x, y });
      if (x < 0 || x > FIELD.width || y < 0 || y > FIELD.height || Math.hypot(x - FIELD.station.x, y - FIELD.station.y) < 28 && i > 90) break;
    }
    return points;
  }
  resetVoyage(1);
  function clearExpedition() { state.finds = []; state.salvage = 0; state.voyageTotals = [0, 0, 0]; for (const shard of state.shards) shard.active = true; resetVoyage(1); }
  return { state, resetVoyage, clearExpedition, launch, burnToward, step, predict, finish, recordFind };
}
