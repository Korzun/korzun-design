import { describe, expect, it } from 'vitest';

import { createCells, createNoise } from './noise.js';

describe('createNoise', () => {
  it('is smooth, bounded and the same for the same seed', () => {
    const a = createNoise(1);
    const b = createNoise(1);
    for (let i = 0; i < 200; i++) {
      const x = i * 0.137;
      const v = a(x, x * 0.5, 0.3);
      expect(v).toBe(b(x, x * 0.5, 0.3));
      expect(Math.abs(v)).toBeLessThanOrEqual(1);
      expect(Math.abs(a(x + 0.001, x * 0.5, 0.3) - v)).toBeLessThan(0.01);
    }
  });
});

describe('createCells', () => {
  it('returns −1…1, the same for the same input, and the same for every seed-0 copy', () => {
    const a = createCells();
    const b = createCells();
    for (let i = 0; i < 200; i++) {
      const v = a(i * 0.37, i * 0.11, i * 0.05);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
      expect(b(i * 0.37, i * 0.11, i * 0.05)).toBe(v);
    }
  });

  it('is flat inside each cell: a short line crosses only a few values', () => {
    const cells = createCells();
    const values = new Set<number>();
    for (let i = 0; i < 200; i++) values.add(cells(i / 100, 0.5, 0.5));
    expect(values.size).toBeGreaterThan(1);
    expect(values.size).toBeLessThan(10);
  });

  it('differs by seed', () => {
    const a = createCells(1);
    const b = createCells(2);
    const differs = Array.from({ length: 20 }, (_, i) => a(i, i * 0.5, 0) !== b(i, i * 0.5, 0));
    expect(differs.some(Boolean)).toBe(true);
  });
});
