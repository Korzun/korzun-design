// Ken Perlin's improved noise (2002) in three dimensions: x and y across the
// field, z as time, so the pattern drifts without repeating and stays smooth at
// any scale. The permutation is a fixed shuffle (seeded), so every page draws the
// same pattern for the same time; that keeps tests and screenshots stable.

const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + t * (b - a);

// The gradient for a hash: one of the twelve cube-edge directions (and four repeats).
const grad = (hash: number, x: number, y: number, z: number) => {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
};

/** A `noise(x, y, z)` function returning about −1…1, from a 256-entry permutation shuffled by `seed`. */
export const createNoise = (seed = 0) => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  // Mulberry32: a small, well-mixed PRNG, enough to shuffle a table.
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512);
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];

  return (x: number, y: number, z: number): number => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    const zf = Math.floor(z);
    const X = xf & 255;
    const Y = yf & 255;
    const Z = zf & 255;
    x -= xf;
    y -= yf;
    z -= zf;
    const u = fade(x);
    const v = fade(y);
    const w = fade(z);
    const A = perm[X] + Y;
    const AA = perm[A] + Z;
    const AB = perm[A + 1] + Z;
    const B = perm[X + 1] + Y;
    const BA = perm[B] + Z;
    const BB = perm[B + 1] + Z;
    return lerp(
      lerp(
        lerp(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u),
        lerp(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u),
        v
      ),
      lerp(
        lerp(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u),
        lerp(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u),
        v
      ),
      w
    );
  };
};

/** A 32-bit hash of a lattice point and the seed. */
export const hash3 = (i: number, j: number, k: number, seed: number) => {
  let h = Math.imul(i, 0x27d4eb2d) ^ Math.imul(j, 0x165667b1) ^ Math.imul(k, 0x1b873593) ^ seed;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
};

/**
 * A `cells(x, y, z)` function returning −1…1: Voronoi (cellular) noise with one
 * seeded point per unit lattice cube. Each point carries a fixed value, and every
 * position takes the value of its nearest point, so a slice through it is a
 * mosaic of flat polygons whose edges slide as z moves.
 */
export const createCells = (seed = 0) => {
  const s = Math.imul(seed + 1, 0x9e3779b1);
  return (x: number, y: number, z: number): number => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    let best = Infinity;
    let value = 0;
    for (let k = zi - 1; k <= zi + 1; k++) {
      for (let j = yi - 1; j <= yi + 1; j++) {
        for (let i = xi - 1; i <= xi + 1; i++) {
          const h = hash3(i, j, k, s);
          // Three 8-bit offsets place the point inside its cube; the next hash is its value.
          const dx = i + (h & 255) / 255 - x;
          const dy = j + ((h >>> 8) & 255) / 255 - y;
          const dz = k + ((h >>> 16) & 255) / 255 - z;
          const d = dx * dx + dy * dy + dz * dz;
          if (d < best) {
            best = d;
            value = hash3(h, i, j, s) / 0x7fffffff - 1;
          }
        }
      }
    }
    return value;
  };
};
