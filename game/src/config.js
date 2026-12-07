export const FIELD = { width: 1200, height: 720, station: { x: 166, y: 536 }, star: { x: 618, y: 356 } };
export const STEP = 1 / 60;
export const SHIP_RADIUS = 9;
export const SHIP_SPEED_CAP = 4.9;
export const PICKUP_RANGE = 20;
export const VOYAGE_LIMIT = 1800;
export const PLANETS = [
  { name: 'FERRUM', site: 'Crashed Freighter', find: 'Ferrum ore', value: 220, x: 336, y: 418, r: 31, mass: 410, color: '#fb765f', glow: '#ff9a69' },
  { name: 'GLACIEM', site: 'Frozen Observatory', find: 'Ice crystals', value: 260, x: 535, y: 170, r: 35, mass: 510, color: '#79dfff', glow: '#8deaff' },
  { name: 'VIRIDIS', site: 'Overgrown Dome', find: 'Bio-samples', value: 190, x: 825, y: 205, r: 29, mass: 380, color: '#80efa4', glow: '#b6ff9c' },
  { name: 'ARIDUS', site: 'Buried Vault', find: 'Relic cores', value: 300, x: 978, y: 422, r: 36, mass: 540, color: '#ffc47b', glow: '#ffd58e' },
  { name: 'NIMBUS', site: 'Derelict Station', find: 'Gas canisters', value: 240, x: 726, y: 546, r: 44, mass: 600, color: '#c59aff', glow: '#e5a8ff', ring: true },
];
export const SHARD_SEEDS = [
  { x: 258, y: 474, value: 90 }, { x: 408, y: 326, value: 140 }, { x: 462, y: 221, value: 180 },
  { x: 625, y: 181, value: 120 }, { x: 728, y: 173, value: 240 }, { x: 888, y: 287, value: 160 },
  { x: 942, y: 492, value: 300 }, { x: 832, y: 539, value: 80 }, { x: 573, y: 461, value: 210 },
  { x: 388, y: 538, value: 130 }, { x: 678, y: 321, value: 110 }, { x: 1044, y: 335, value: 170 },
];
export const BELT = { x: 415, y: 350, rx: 188, ry: 122, count: 40 };
