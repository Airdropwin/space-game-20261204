import { PLANETS } from './config.js';

export function stageShot(name, world) {
  world.resetVoyage(1);
  if (name === 'play') {
    const state = world.state; state.launched = true; state.angle = -0.22; state.x = 604; state.y = 282; state.vx = 2.2; state.vy = 1.2; state.fuel = 64; state.hull = 84; state.ticks = 260;
    state.path = Array.from({ length: 28 }, (_, i) => ({ x: 465 + i * 5.2, y: 352 - Math.sin(i / 8) * 115 + i * 2.5 }));
    state.shards.forEach((shard, i) => { if (i < 4) shard.active = false; });
    state.salvage = 610; state.finds = [
      { label: 'Frozen Observatory · Ice crystals', value: 260, kind: 'site', voyage: 1 },
      { label: 'STARFALL SHARD 03', value: 180, kind: 'shard', voyage: 1 },
      { label: 'Ferrum ore', value: 170, kind: 'site', voyage: 1 },
    ]; state.voyageFinds = state.finds.slice();
    state.voyageTotals = [610, 0, 0];
    return { banner: 'Arc bending · target: GLACIEM', prediction: null };
  }
  if (name === 'end') {
    const state = world.state; state.ended = true; state.launched = false; state.voyage = 3; state.salvage = 2410; state.fuel = 18; state.hull = 42;
    state.finds = [
      { label: 'Relic cores · ARIDUS vault', value: 300, kind: 'site', voyage: 3 },
      { label: 'STARFALL SHARD 08', value: 240, kind: 'shard', voyage: 3 },
      { label: 'Bio-samples · VIRIDIS dome', value: 190, kind: 'site', voyage: 2 },
      { label: 'Ice crystals · GLACIEM', value: 260, kind: 'site', voyage: 2 },
      { label: 'Ferrum ore · Freighter', value: 220, kind: 'site', voyage: 1 },
      { label: 'STARFALL SHARD 02', value: 140, kind: 'shard', voyage: 1 },
    ];
    state.voyageTotals = [360, 450, 700];
    for (const planet of PLANETS) state.visited.add(planet.name);
    state.x = 845; state.y = 298; state.path = []; state.shards.forEach((shard, i) => { if (i < 6) shard.active = false; });
    return { banner: 'Three voyages · salvage manifest sealed', prediction: null };
  }
  return { banner: 'Mission briefing · plot your first arc', prediction: null };
}
