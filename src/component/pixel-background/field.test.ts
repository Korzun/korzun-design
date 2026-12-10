import { describe, expect, it } from 'vitest';

import { buildRamp, createField, gridSize, RAMP, type Rgb, shadeSizes } from './field.js';

const black: Rgb = [0, 0, 0];
const white: Rgb = [255, 255, 255];

/** The red channel of every cell, row by row. */
const reds = (buffer: Uint8ClampedArray) => buffer.filter((_, i) => i % 4 === 0);

describe('gridSize', () => {
  it('centres cellSize-pixel cells on the box, an even number each way', () => {
    expect(gridSize(1200, 600, 24)).toEqual({ cols: 50, rows: 26, left: 0, top: -12 });
    // 610 / 2 = 305 needs 13 cells either side: 26 across, starting 7px before the edge.
    expect(gridSize(610, 610, 24)).toEqual({ cols: 26, rows: 26, left: -7, top: -7 });
  });

  it('keeps the cell size and the centre as the box grows, adding cells on every side', () => {
    const small = gridSize(800, 480, 20);
    const large = gridSize(1600, 960, 20);
    expect(large).toEqual({ cols: small.cols * 2, rows: small.rows * 2, left: 0, top: 0 });
    // The cell corner at the centre stays at the centre.
    expect(small.left + (small.cols / 2) * 20).toBe(400);
    expect(large.left + (large.cols / 2) * 20).toBe(800);
  });

  it('never returns an empty grid', () => {
    expect(gridSize(0, 0, 10)).toEqual({ cols: 2, rows: 2, left: -10, top: -10 });
    expect(gridSize(100, 100, 0).cols).toBe(100);
  });
});

describe('buildRamp', () => {
  it('runs from the first colour to the last, opaque', () => {
    const ramp = buildRamp([black, white]);
    expect([...ramp.slice(0, 4)]).toEqual([0, 0, 0, 255]);
    expect([...ramp.slice(-4)]).toEqual([255, 255, 255, 255]);
  });

  it('passes through every stop in order', () => {
    const ramp = buildRamp([black, [255, 0, 0], white]);
    const mid = (ramp.length / 4 / 2) | 0;
    expect(ramp[mid * 4]).toBeGreaterThan(250);
    expect(ramp[mid * 4 + 1]).toBeLessThan(5);
  });
});

describe('createField', () => {
  const cols = 32;
  const rows = 20;
  const ramp = buildRamp([black, white]);
  const frame = (time: number, glow: Parameters<ReturnType<typeof createField>>[5] = null) => {
    const out = new Uint8ClampedArray(cols * rows * 4);
    createField(0, 'perlin')(out, cols, rows, time, ramp, glow);
    return out;
  };

  it('fills every cell, opaque, from the palette', () => {
    const out = frame(0);
    for (let i = 3; i < out.length; i += 4) expect(out[i]).toBe(255);
    // Black to white ramp: every cell is a grey.
    for (let i = 0; i < out.length; i += 4) expect(out[i]).toBe(out[i + 1]);
  });

  it('varies across the field and changes with time', () => {
    const a = reds(frame(0));
    expect(Math.max(...a) - Math.min(...a)).toBeGreaterThan(40);
    const b = reds(frame(1));
    expect(a.some((v, i) => v !== b[i])).toBe(true);
  });

  it('lifts the cells under the glow toward the last colour, and leaves far ones alone', () => {
    const at = (buffer: Uint8ClampedArray, x: number, y: number) => buffer[(y * cols + x) * 4];
    const plain = frame(0);
    const lit = frame(0, { x: 8.5, y: 10.5, strength: 1 });
    expect(at(lit, 8, 10)).toBeGreaterThan(at(plain, 8, 10) + 60);
    expect(at(lit, 31, 0)).toBe(at(plain, 31, 0));
    // No strength, no glow.
    expect([...frame(0, { x: 8.5, y: 10.5, strength: 0 })]).toEqual([...plain]);
  });
});

describe('shadeSizes', () => {
  it('gives the floor nothing and the step furthest from it the largest square', () => {
    const sizes = shadeSizes(buildRamp([white, black]));
    expect(sizes[RAMP - 1]).toBeCloseTo(0.85);
    expect(sizes[0]).toBe(0);
    for (let i = 1; i < RAMP; i++) expect(sizes[i]).toBeGreaterThanOrEqual(sizes[i - 1]);
  });

  it('measures from the floor, not by darkness: a dark floor grows toward light', () => {
    const sizes = shadeSizes(buildRamp([black, white]));
    expect(sizes[0]).toBe(0);
    expect(sizes[RAMP - 1]).toBeCloseTo(0.85);
  });

  it('gives every step one size when the palette has one lightness', () => {
    const sizes = shadeSizes(buildRamp([[128, 128, 128]]));
    expect(new Set(sizes).size).toBe(1);
  });
});

describe('createField steps', () => {
  it("reports each cell's ramp step, matching the colour it wrote", () => {
    const ramp = buildRamp([black, white]);
    const out = new Uint8ClampedArray(10 * 6 * 4);
    const steps = new Uint8Array(10 * 6);
    createField(0, 'perlin')(out, 10, 6, 0, ramp, null, steps);
    for (let i = 0; i < steps.length; i++) expect(out[i * 4]).toBe(ramp[steps[i] * 4]);
  });
});

describe('createField levels and noise kinds', () => {
  const cols = 64;
  const rows = 40;
  const ramp = buildRamp([black, white]);
  const steps = (kind: 'perlin' | 'cells' | 'slice' | 'shimmer', levels: number, time = 3) => {
    const out = new Uint8ClampedArray(cols * rows * 4);
    const s = new Uint8Array(cols * rows);
    createField(0, kind)(out, cols, rows, time, ramp, null, s, levels);
    return s;
  };

  it('every band shows over time, and each cell sits on one, give or take the shimmer', () => {
    // The shimmer moves a cell at most GRAIN (0.05) of the ramp either way.
    const slack = 0.05 * (RAMP - 1) + 1;
    for (const kind of ['perlin', 'cells'] as const) {
      for (let levels = 2; levels <= 5; levels++) {
        const bands = Array.from(
          { length: levels },
          (_, i) => (0.2 + (0.6 * i) / (levels - 1)) * (RAMP - 1)
        );
        const hit = new Set<number>();
        // The outer bands are the rarest, so look across several moments.
        for (let time = 0; time < 40; time += 4) {
          for (const step of steps(kind, levels, time)) {
            const near = bands.findIndex((v) => Math.abs(step - v) <= slack);
            expect(near).toBeGreaterThanOrEqual(0);
            hit.add(near);
          }
        }
        expect(hit.size).toBe(levels);
      }
    }
  });

  it('shimmer has no pattern: cells rest at the floor and rise to at most 0.4 of the ramp', () => {
    const all = steps('shimmer', 0);
    for (const step of all) expect(step).toBeLessThanOrEqual(0.4 * (RAMP - 1) + 1);
    // Most cells linger low; a few stand out.
    const low = all.filter((s) => s < 0.1 * RAMP).length / all.length;
    expect(low).toBeGreaterThan(0.3);
    expect(Math.max(...all)).toBeGreaterThan(0.3 * RAMP);
  });

  it('0 levels leaves the noise smooth, with cells between the ends', () => {
    expect([...steps('perlin', 0)].some((s) => s > RAMP * 0.2 && s < RAMP * 0.8)).toBe(true);
  });

  it('cells and slice draw patterns different from perlin and each other', () => {
    expect([...steps('cells', 0)]).not.toEqual([...steps('perlin', 0)]);
    expect([...steps('slice', 0)]).not.toEqual([...steps('perlin', 0)]);
    expect([...steps('slice', 0)]).not.toEqual([...steps('cells', 0)]);
  });
});
