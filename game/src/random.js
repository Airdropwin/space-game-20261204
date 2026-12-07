export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeStars(seed, count = 190) {
  const random = seeded(seed);
  return Array.from({ length: count }, () => ({ x: random() * 1200, y: random() * 720, r: 0.5 + random() * 1.7, a: 0.18 + random() * 0.62 }));
}
