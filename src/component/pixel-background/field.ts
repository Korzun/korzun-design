// The pixel field, apart from React and the DOM, so it can be tested on its own:
// how many cells fit a box, the palette as a lookup ramp, and one frame of noise
// written into an RGBA buffer the size of the grid.

import { createCells, createNoise } from './noise.js';
import { createSlice } from './slice.js';

/**
 * The noise under the field: smooth Perlin clouds, Voronoi cells (a mosaic of flat
 * polygons), a slice (a plane moving through a scene of turning solids), or
 * shimmer (no pattern: only each cell's own slow twinkle, rising from the floor).
 */
export type NoiseKind = 'perlin' | 'cells' | 'slice' | 'shimmer';

/**
 * Your own noise: a value for a point at a time, −1 (the palette's first colour)
 * to 1 (its last). `x` and `y` are in pattern units of about 460 CSS pixels,
 * measured from the box's centre (y grows downward); `time` advances about
 * 0.035 a second at `speed` 1. Called once per cell per frame, so keep it cheap.
 */
export type PixelNoise = (x: number, y: number, time: number) => number;

/** An opaque colour as red, green and blue, 0–255. */
export type Rgb = readonly [number, number, number];

/** The pointer in grid cells, and how strongly it lights the field (0–1). */
export type Glow = { x: number; y: number; strength: number };

/**
 * One noise feature's span, in CSS pixels. Fixed, so a larger box shows more of
 * the pattern rather than a larger copy, and a phone and a desktop match.
 */
const FEATURE_PX = 460;
/** How far a second, finer octave adds detail (relative to the first). */
const DETAIL = 0.45;
/** How far the noise spreads across the ramp; under 1 keeps the ends rare. */
const CONTRAST = 0.75;
/** Glow radius (one standard deviation), in CSS pixels. */
const GLOW_PX = 110;
/** How far up the ramp the glow lifts the cell under the pointer. */
const GLOW_LIFT = 0.6;
/** How far, in CSS pixels, the pattern is pushed away from the pointer. */
const PUSH_PX = 60;
/** How far each cell shimmers on its own, up and down the ramp, so the cells read as pixels. */
const GRAIN = 0.05;
/**
 * The shimmer when it is the whole field: each cell rises from the floor to at most
 * this share of the ramp and falls back, lingering low (the rise is squared), so
 * most of the field rests at the page colour and a few cells at a time stand out.
 */
const SHIMMER_PEAK = 0.4;
/** How fast a cell shimmers, in radians per noise unit (about a six-second cycle at `speed` 1). */
const TWINKLE = 30;
/**
 * Where the noise mostly lies on the ramp (its 2nd to 98th percentile); `levels`
 * spreads its bands evenly across this span, so every band shows.
 */
const BAND_LOW = 0.2;
const BAND_HIGH = 0.8;
/** Voronoi values are uniform over −1…1, about twice Perlin's spread; this brings them in line. */
const CELL_SPREAD = 0.5;
/**
 * A slice is −1 outside every solid and nears 1 where sections stack; this puts
 * the outside at the ramp's low end and a full stack at its high end, a single
 * section between.
 */
const SLICE_SPREAD = 0.5;
/** Your own noise spans the whole ramp: −1 the first colour, 1 the last. */
const CUSTOM_SPREAD = 0.5;
/** Steps in the palette lookup ramp. */
export const RAMP = 256;
/** The smallest a cell is drawn when it is sized by shade: the floor (first step) vanishes into the gap, which is the floor's colour. */
const MIN_SIZE = 0;
/** The largest: the step furthest from the floor, short of the whole cell so a gap always shows between cells. */
const MAX_SIZE = 0.85;

/**
 * The grid for a box: `cellSize`-pixel cells centred on it, an even number each
 * way so a cell corner sits at its centre, covering it with the outer rows and
 * columns cut off by its edges. `left` and `top` are where the grid starts, in
 * CSS pixels from the box's corner (zero or less).
 */
export const gridSize = (width: number, height: number, cellSize: number) => {
  const size = Math.max(1, cellSize);
  const cols = 2 * Math.max(1, Math.ceil(width / 2 / size));
  const rows = 2 * Math.max(1, Math.ceil(height / 2 / size));
  return { cols, rows, left: width / 2 - (cols / 2) * size, top: height / 2 - (rows / 2) * size };
};

/**
 * The palette as `RAMP` RGBA steps, blended evenly from the first colour (low
 * noise) to the last (high noise, and where the glow lifts cells).
 */
export const buildRamp = (colors: readonly Rgb[]): Uint8ClampedArray => {
  const ramp = new Uint8ClampedArray(RAMP * 4);
  const stops = colors.length ? colors : [[0, 0, 0] as Rgb];
  for (let i = 0; i < RAMP; i++) {
    const at = (i / (RAMP - 1)) * (stops.length - 1);
    const lo = Math.floor(at);
    const hi = Math.min(lo + 1, stops.length - 1);
    const t = at - lo;
    for (let c = 0; c < 3; c++) ramp[i * 4 + c] = stops[lo][c] + (stops[hi][c] - stops[lo][c]) * t;
    ramp[i * 4 + 3] = 255;
  }
  return ramp;
};

/**
 * For each ramp step, how much of its cell it fills when sized by shade: the
 * floor (the first step, the page colour by default) nothing, the step whose
 * luminance is furthest from it `MAX_SIZE`, by luminance between. Measured from
 * the floor rather than by darkness, so the page colour vanishes in light and
 * dark mode alike. A palette of one lightness fills every cell.
 */
export const shadeSizes = (ramp: Uint8ClampedArray): Float32Array => {
  const lum = new Float32Array(RAMP);
  for (let i = 0; i < RAMP; i++) {
    lum[i] = 0.2126 * ramp[i * 4] + 0.7152 * ramp[i * 4 + 1] + 0.0722 * ramp[i * 4 + 2];
  }
  // Distance from the floor (the first step), so the page colour vanishes in either mode.
  let far = 0;
  for (let i = 0; i < RAMP; i++) far = Math.max(far, Math.abs(lum[i] - lum[0]));
  const sizes = new Float32Array(RAMP);
  for (let i = 0; i < RAMP; i++) {
    const away = far > 0 ? Math.abs(lum[i] - lum[0]) / far : 1;
    sizes[i] = MIN_SIZE + (MAX_SIZE - MIN_SIZE) * away;
  }
  return sizes;
};

/** A noise function scaled by `k`. */
const scaled =
  (f: (x: number, y: number, z: number) => number, k: number) =>
  (x: number, y: number, z: number) =>
    f(x, y, z) * k;

/**
 * A field drawer bound to one noise kind (or your own function) and seed:
 * `draw(buffer, cols, rows, time, ramp, glow, steps, levels, cellSize)`.
 */
export const createField = (seed = 0, kind: NoiseKind | PixelNoise = 'shimmer') => {
  const custom = typeof kind === 'function';
  const noise = custom
    ? // −1…1 spans the whole ramp.
      scaled(kind, CUSTOM_SPREAD / CONTRAST)
    : kind === 'cells'
      ? scaled(createCells(seed), CELL_SPREAD)
      : kind === 'slice'
        ? scaled(createSlice(seed), SLICE_SPREAD / CONTRAST)
        : kind === 'shimmer'
          ? // No pattern: the floor everywhere, so only the shimmer shows.
            () => -SLICE_SPREAD / CONTRAST
          : createNoise(seed);

  /**
   * Writes one frame into `out` (`cols * rows * 4` bytes). `time` is in noise
   * units: the pattern changes by about one feature per unit. `steps`, when
   * given (`cols * rows` long), receives each cell's ramp step. `levels` over 1
   * cuts the noise into that many even bands before the glow and shimmer are
   * added, so the gradients turn into terraces; 0 or 1 leaves it smooth.
   * `cellSize` is a cell's side in CSS pixels, which fixes the pattern's scale.
   */
  return (
    out: Uint8ClampedArray,
    cols: number,
    rows: number,
    time: number,
    ramp: Uint8ClampedArray,
    glow: Glow | null,
    steps?: Uint8Array,
    levels = 0,
    cellSize = 24
  ) => {
    const scale = cellSize / FEATURE_PX;
    const sigma = Math.max(1, GLOW_PX / cellSize);
    const push = PUSH_PX / cellSize;
    const spread = 2 * sigma * sigma;
    const lit = glow !== null && glow.strength > 0.001;
    // The field drifts slowly sideways as well as evolving, so it reads as moving air
    // rather than a surface that boils in place.
    // Your own noise moves only as you make it.
    const drift = custom ? 0 : time * 0.35;
    // A slice has no finer octave: a second, smaller scene on top would blur its solids.
    // Shimmer has no pattern to add detail to.
    // Your own noise gets no octave of its own added.
    const detail = custom || kind === 'slice' || kind === 'shimmer' ? 0 : DETAIL;
    const shimmer = kind === 'shimmer';
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        let sx = x + 0.5;
        let sy = y + 0.5;
        let lift = 0;
        if (lit) {
          const dx = sx - glow.x;
          const dy = sy - glow.y;
          const d2 = dx * dx + dy * dy;
          const g = Math.exp(-d2 / spread) * glow.strength;
          if (g > 0.001) {
            // Push the pattern outward around the pointer, as if it parted the field.
            const d = Math.sqrt(d2) + 1;
            sx += (dx / d) * g * push;
            sy += (dy / d) * g * push;
            lift = g * GLOW_LIFT;
          }
        }
        // The pattern is anchored at the grid's centre, so it grows and shrinks evenly
        // on every side with the box, and stays put behind anything centred on it.
        const nx = (sx - cols / 2) * scale + drift;
        const ny = (sy - rows / 2) * scale;
        const n =
          noise(nx, ny, time) +
          (detail ? detail * noise(nx * 2.1 + 31.7, ny * 2.1 + 11.3, time * 1.4) : 0);
        // A fixed phase per cell, hashed from the cell's place relative to the centre, so it keeps its shimmer
        // when the box grows and cells are added around it.
        const phase = ((((x - cols / 2) * 73856093) ^ ((y - rows / 2) * 19349663)) >>> 0) % 6283;
        const wave = Math.sin(time * TWINKLE + phase / 1000);
        // Alone, the shimmer only rises from the floor; over a pattern it swings both ways.
        const grain = shimmer ? SHIMMER_PEAK * ((wave + 1) / 2) ** 2 : GRAIN * wave;
        let base = 0.5 + (n / (1 + detail)) * CONTRAST;
        if (levels > 1) {
          // Cut the span the noise covers into `levels` equal bands, each drawn at one
          // value: the lowest band at BAND_LOW, the highest at BAND_HIGH.
          const t = (base - BAND_LOW) / (BAND_HIGH - BAND_LOW);
          const band = Math.min(levels - 1, Math.max(0, Math.floor(t * levels)));
          base = BAND_LOW + ((BAND_HIGH - BAND_LOW) * band) / (levels - 1);
        }
        let v = base + grain + lift;
        v = v < 0 ? 0 : v > 1 ? 1 : v;
        const step = (v * (RAMP - 1)) | 0;
        if (steps) steps[y * cols + x] = step;
        const from = step * 4;
        const to = (y * cols + x) * 4;
        out[to] = ramp[from];
        out[to + 1] = ramp[from + 1];
        out[to + 2] = ramp[from + 2];
        out[to + 3] = 255;
      }
    }
  };
};
