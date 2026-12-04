// WORDFALL — deterministic randomness: one small seeded generator.
// The same seed always deals the same letters, so a screenshot scene and a
// replayed game are reproducible. Normal play seeds from the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Draw a letter from the frequency bag with the given random source.
export function drawLetter(bag, rand) {
  return bag[Math.floor(rand() * bag.length)];
}

// A seed from the clock for a fresh game, and from a URL query for a scene.
export function seedFromQuery(query) {
  const seed = Number(query.get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : (Date.now() % 2147483647) + 1;
}
