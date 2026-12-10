import { describe, expect, it } from 'vitest';

import { createSlice } from './slice.js';

/** Samples a slice on a grid at depth `z`. */
const sample = (z: number, seed = 0) => {
  const slice = createSlice(seed);
  const out: number[] = [];
  for (let y = 0; y < 3; y += 0.05) for (let x = 0; x < 4; x += 0.05) out.push(slice(x, y, z));
  return out;
};

describe('createSlice', () => {
  it('returns −1…1, the same for the same input', () => {
    const a = sample(2);
    expect(sample(2)).toEqual(a);
    for (const v of a) {
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('cuts through solids: most of the plane is clear (−1), some is covered', () => {
    const values = sample(2);
    const covered = values.filter((v) => v > -1).length / values.length;
    const clear = values.filter((v) => v === -1).length / values.length;
    expect(covered).toBeGreaterThan(0.05);
    expect(clear).toBeGreaterThan(0.5);
  });

  it('overlapping sections go deeper than any single solid can', () => {
    // One solid covers at most OPACITY_MAX (0.75), which maps to 0.5.
    const single = 0.75 * 2 - 1;
    const deepest = Math.max(...[0.5, 2, 3.7, 8, 20].flatMap((z) => sample(z)));
    expect(deepest).toBeGreaterThan(single + 0.05);
  });

  it('changes as the plane moves, and by seed', () => {
    expect(sample(2.3)).not.toEqual(sample(2));
    expect(sample(2, 1)).not.toEqual(sample(2));
  });
});
