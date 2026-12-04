import { describe, expect, it } from 'vitest';

import { contrast } from '../test-utils.js';
import { composite, LABEL_TONE_SURFACES, labelTone } from './label-tone.js';
import { darkTheme, lightTheme } from './theme.js';

// An rgba() tint as its hex colour and alpha.
const tint = (rgba: string): [string, number] => {
  const [r, g, b, a] = (rgba.match(/[\d.]+/g) ?? []).map(Number);
  return [`#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`, a];
};

const surfaces = (theme: typeof lightTheme) => [
  theme.color.bg.page,
  theme.color.bg.card,
  theme.color.bg.cardHeader,
];

describe('labelTone', () => {
  it('measures against the themes’ own surfaces', () => {
    expect([...LABEL_TONE_SURFACES.light]).toEqual(surfaces(lightTheme));
    expect([...LABEL_TONE_SURFACES.dark]).toEqual(surfaces(darkTheme));
  });

  // The rule's promise: any hue an app picks is legible, so it needs no review.
  describe.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('in %s mode, every hue', (mode, theme) => {
    it('holds 4.5:1 text on its tint over page, card and cardHeader', () => {
      for (let hue = 0; hue < 360; hue += 1) {
        const tone = labelTone(hue)[mode];
        const [bg, alpha] = tint(tone.bg);
        for (const surface of surfaces(theme)) {
          expect(
            contrast(tone.text, composite(bg, alpha, surface)),
            `hue ${hue} on ${surface}`
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  });

  it('builds tint and border as the hand-picked label tones are', () => {
    const { light, dark } = labelTone(200);
    expect(tint(light.bg)).toEqual([light.text, 0.08]);
    expect(tint(light.border)).toEqual([light.text, 0.22]);
    expect(tint(dark.bg)[1]).toBe(0.16);
    expect(tint(dark.border)).toEqual([tint(dark.bg)[0], 0.3]);
  });

  it('wraps the hue', () => {
    expect(labelTone(480)).toEqual(labelTone(120));
    expect(labelTone(-240)).toEqual(labelTone(120));
  });
});

describe('chip.collection', () => {
  // Pinned, so a change to the rule cannot move a shipped tone's colours unnoticed.
  it('is labelTone(120), olive', () => {
    expect(lightTheme.color.chip.collection).toEqual({
      text: '#5b6c02',
      bg: 'rgba(91, 108, 2, 0.08)',
      border: 'rgba(91, 108, 2, 0.22)',
    });
    expect(darkTheme.color.chip.collection).toEqual({
      text: '#b5c87d',
      bg: 'rgba(132, 155, 17, 0.16)',
      border: 'rgba(132, 155, 17, 0.3)',
    });
    expect(labelTone(120)).toEqual({
      light: lightTheme.color.chip.collection,
      dark: darkTheme.color.chip.collection,
    });
  });

  it('is not series or subject', () => {
    for (const theme of [lightTheme, darkTheme]) {
      const { collection, series, subject } = theme.color.chip;
      expect(collection.text).not.toBe(series.text);
      expect(collection.text).not.toBe(subject.text);
    }
  });
});
