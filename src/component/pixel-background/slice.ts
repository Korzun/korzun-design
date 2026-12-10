// A plane through a 3D scene: solids (cubes, octahedra, spheres, tori) of
// widely different sizes, each wandering about its home and turning about its
// own axis, free to pass through one another. The field is a tilted plane at
// depth `time`, so as time passes the plane moves through the scene and each
// solid's cross-section grows, turns and shrinks: a square becomes a hexagon,
// a ring splits in two. Solids are translucent, so where sections overlap the
// field is deeper. Everything is seeded, so the same time draws the same slice.

import { hash3 } from './noise.js';

type Vec = [number, number, number];

/** Byte `n` (0–3) of a hash, as 0–1. */
const byte = (h: number, n: number) => ((h >>> (n * 8)) & 255) / 255;

/** Lattice cubes per noise unit across the plane: one solid's home in each, at most. */
const DENSITY = 1.1;
/** How far the plane's depth changes per lattice unit across and down. */
const TILT_X = 0.61;
const TILT_Y = 0.37;
/** Solids homed in each lattice cube, at most; more lets them meet and overlap. */
const PER_CUBE = 2;
/** The chance each of those places is left empty, so the solids do not read as a grid. */
const EMPTY = 0.25;
/** How far a solid's home strays from its cube's centre, either way. */
const JITTER = 0.2;
/** How far a solid wanders from its home, on each axis. */
const ORBIT = 0.35;
/** How fast it wanders, in radians per noise unit, slowest to fastest. */
const WANDER_MIN = 2;
const WANDER_MAX = 5;
/**
 * Smallest and largest solid, as a half-width in lattice units. Sizes skew small
 * (by SKEW), so a few large solids pass among many small ones. The largest is
 * capped so no solid reaches past the two lattice cubes searched on each side.
 */
const SIZE_MIN = 0.07;
const SIZE_MAX = 0.52;
const SKEW = 2;
/** How far a solid reaches from its centre, as a multiple of its size (a cube's corner, √3). */
const REACH = 1.75;
/** How fast solids turn, in radians per noise unit, slowest to fastest. */
const SPIN_MIN = 1.5;
const SPIN_MAX = 4;
/** How much a single solid covers the field (0–1), faintest to strongest; overlaps stack. */
const OPACITY_MIN = 0.55;
const OPACITY_MAX = 0.75;
/** Width over which a section's edge fades: under a cell at the default cell size. */
const EDGE = 0.04;
/** Solids remembered between samples before the cache is cleared. */
const CACHE = 16384;

// Signed distances: negative inside, positive outside.
const box = (x: number, y: number, z: number, s: number) => {
  const qx = Math.abs(x) - s;
  const qy = Math.abs(y) - s;
  const qz = Math.abs(z) - s;
  const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0));
  return out + Math.min(Math.max(qx, qy, qz), 0);
};
const octahedron = (x: number, y: number, z: number, s: number) =>
  (Math.abs(x) + Math.abs(y) + Math.abs(z) - s * 1.4) * 0.57735;
const sphere = (x: number, y: number, z: number, s: number) => Math.hypot(x, y, z) - s;
const torus = (x: number, y: number, z: number, s: number) =>
  Math.hypot(Math.hypot(x, z) - s * 0.75, y) - s * 0.3;
const shapes = [box, octahedron, sphere, torus];

/** One solid's fixed traits; where it is and how it is turned follow from these and the time. */
type Solid = {
  home: Vec;
  size: number;
  shape: (x: number, y: number, z: number, s: number) => number;
  axis: Vec;
  spin: number;
  phase: number;
  wander: Vec;
  wanderPhase: Vec;
  opacity: number;
};

/** `p` turned by `angle` about the unit axis `a` (Rodrigues' rotation). */
const rotate = (p: Vec, a: Vec, angle: number): Vec => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dot = (a[0] * p[0] + a[1] * p[1] + a[2] * p[2]) * (1 - c);
  return [
    p[0] * c + (a[1] * p[2] - a[2] * p[1]) * s + a[0] * dot,
    p[1] * c + (a[2] * p[0] - a[0] * p[2]) * s + a[1] * dot,
    p[2] * c + (a[0] * p[1] - a[1] * p[0]) * s + a[2] * dot,
  ];
};

/** Solid `slot` homed in lattice cube (i, j, k), or null when that place is empty. */
const makeSolid = (i: number, j: number, k: number, slot: number, s: number): Solid | null => {
  const h = hash3(i, j, k, s ^ Math.imul(slot + 1, 0x5bd1e995));
  if (byte(h, 3) < EMPTY) return null;
  const g = hash3(h, k, i, s);
  const m = hash3(g, j, k, s);
  const n = hash3(m, i, j, s);
  const ax = byte(g, 1) * 2 - 1;
  const ay = byte(g, 2) * 2 - 1;
  const az = byte(g, 3) * 2 - 1 || 1;
  const len = Math.hypot(ax, ay, az);
  const wander = (b: number) => WANDER_MIN + (WANDER_MAX - WANDER_MIN) * b;
  return {
    home: [
      i + 0.5 + (byte(h, 0) * 2 - 1) * JITTER,
      j + 0.5 + (byte(h, 1) * 2 - 1) * JITTER,
      k + 0.5 + (byte(h, 2) * 2 - 1) * JITTER,
    ],
    size: SIZE_MIN + (SIZE_MAX - SIZE_MIN) * byte(g, 0) ** SKEW,
    shape: shapes[m & 3],
    axis: [ax / len, ay / len, az / len],
    spin: SPIN_MIN + (SPIN_MAX - SPIN_MIN) * byte(m, 1),
    phase: byte(m, 2) * 6.283,
    wander: [wander(byte(n, 0)), wander(byte(n, 1)), wander(byte(n, 2))],
    wanderPhase: [byte(n, 3) * 6.283, byte(m, 3) * 6.283, byte(h, 0) * 6.283],
    opacity: OPACITY_MIN + (OPACITY_MAX - OPACITY_MIN) * byte(n, 1),
  };
};

/**
 * A `slice(x, y, time)` function returning −1…1: the cross-section of a scene of
 * wandering, turning solids cut by a tilted plane that moves through it with
 * `time`, which is also the solids' clock. Outside every solid it is −1; each
 * section it crosses raises it by that solid's opacity, so overlaps go deeper,
 * and an edge fades over about one cell.
 */
export const createSlice = (seed = 0) => {
  const s = Math.imul(seed + 7, 0x9e3779b1);
  const cache = new Map<number, Solid[]>();
  const solidsAt = (i: number, j: number, k: number) => {
    const key = ((i & 1023) << 20) | ((j & 1023) << 10) | (k & 1023);
    let solids = cache.get(key);
    if (solids === undefined) {
      if (cache.size >= CACHE) cache.clear();
      solids = [];
      for (let slot = 0; slot < PER_CUBE; slot++) {
        const solid = makeSolid(i, j, k, slot, s);
        if (solid) solids.push(solid);
      }
      cache.set(key, solids);
    }
    return solids;
  };
  // How far a solid's centre can be from its home.
  const roam = ORBIT * Math.sqrt(3);

  return (sx: number, sy: number, time: number): number => {
    const x = sx * DENSITY;
    const y = sy * DENSITY;
    // The plane is tilted through the lattice, so its depth varies across the field and
    // it never lies between two layers of solids everywhere at once.
    const z = time + x * TILT_X + y * TILT_Y;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    // The share of the point no section covers; each one it crosses lets less through.
    let clear = 1;
    for (let k = zi - 2; k <= zi + 2; k++) {
      for (let j = yi - 2; j <= yi + 2; j++) {
        for (let i = xi - 2; i <= xi + 2; i++) {
          for (const solid of solidsAt(i, j, k)) {
            const { home, size, wander, wanderPhase } = solid;
            const far = size * REACH + EDGE;
            // Squared distances, to skip a square root for the many solids out of reach.
            const hx = x - home[0];
            const hy = y - home[1];
            const hz = z - home[2];
            if (hx * hx + hy * hy + hz * hz > (far + roam) ** 2) continue;
            const dx = hx - ORBIT * Math.sin(time * wander[0] + wanderPhase[0]);
            const dy = hy - ORBIT * Math.sin(time * wander[1] + wanderPhase[1]);
            const dz = hz - ORBIT * Math.sin(time * wander[2] + wanderPhase[2]);
            if (dx * dx + dy * dy + dz * dz > far * far) continue;
            const [px, py, pz] = rotate([dx, dy, dz], solid.axis, time * solid.spin + solid.phase);
            const cover = 0.5 - solid.shape(px, py, pz, size) / EDGE;
            if (cover <= 0) continue;
            clear *= 1 - solid.opacity * (cover >= 1 ? 1 : cover);
          }
        }
      }
    }
    return (1 - clear) * 2 - 1;
  };
};
