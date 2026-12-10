import { describe, expect, it } from 'vitest';

import { pixelPalette } from './palette.js';

/** WCAG relative luminance of a `#rrggbb` colour. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const light = { page: '#F6F6F9', surface: '#FCFCFC' };
const dark = { page: '#242527', surface: '#1A1B1E' };

describe('pixelPalette', () => {
  it('starts at the page colour exactly, with steps colours', () => {
    expect(pixelPalette(light)[0]).toBe('#f6f6f9');
    expect(pixelPalette(light)).toHaveLength(4);
    expect(pixelPalette({ ...light, steps: 6 })).toHaveLength(6);
    expect(pixelPalette({ ...light, steps: 1 })).toHaveLength(2);
  });

  it('moves away from the card: each step contrasts with it more than the last', () => {
    for (const theme of [light, dark]) {
      for (const tint of [undefined, '#6D5BD0', ['#4F9D69', '#D08A3C']]) {
        const palette = pixelPalette({ ...theme, tint });
        const ratios = palette.map((c) => contrast(c, theme.surface));
        for (let i = 1; i < ratios.length; i++) expect(ratios[i]).toBeGreaterThan(ratios[i - 1]);
      }
    }
  });

  it('goes darker under a lighter card and lighter under a darker one', () => {
    const l = pixelPalette(light);
    const d = pixelPalette(dark);
    expect(luminance(l[3])).toBeLessThan(luminance(l[0]));
    expect(luminance(d[3])).toBeGreaterThan(luminance(d[0]));
  });

  it('stays grey without a tint and takes the tint hue with one', () => {
    const grey = pixelPalette({ page: '#808080', surface: '#FFFFFF' });
    for (const c of grey) expect(c.slice(1, 3)).toBe(c.slice(3, 5));
    const [, , , last] = pixelPalette({ page: '#808080', surface: '#FFFFFF', tint: '#0000FF' });
    expect(parseInt(last.slice(5, 7), 16)).toBeGreaterThan(parseInt(last.slice(1, 3), 16));
  });

  it('keeps the field quiet: spread bounds how far the last step goes', () => {
    const near = pixelPalette({ ...light, spread: 0.02 });
    const far = pixelPalette({ ...light, spread: 0.2 });
    expect(contrast(near[3], near[0])).toBeLessThan(contrast(far[3], far[0]));
    expect(contrast(pixelPalette(light)[3], light.page)).toBeLessThan(1.4);
  });

  it('reads rgb() and short hex, and names a colour it cannot read', () => {
    expect(pixelPalette({ page: 'rgb(246, 246, 249)', surface: '#fff' })[0]).toBe('#f6f6f9');
    expect(() => pixelPalette({ page: 'var(--page)', surface: '#fff' })).toThrow(/var\(--page\)/);
  });
});
