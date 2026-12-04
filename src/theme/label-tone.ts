import { applyTransparency } from '../utils.js';

/** One chip colourway: text, tint and border. Every `theme.color.chip` tone is one. */
export type ChipColourway = { text: string; bg: string; border: string };

/** A label tone for both modes, as `labelTone` builds it. */
export type LabelTone = { light: ChipColourway; dark: ChipColourway };

// The rule, in one place. A label tone is one hue; everything else is fixed:
//   light: text is the hue at OKLCH chroma 0.13, as light as it can be (from lightness
//          0.75 down) while holding 4.5:1 on its own tint over every light surface;
//          tint 0.08 and border 0.22 of the text.
//   dark:  text is the hue at lightness 0.80 and chroma 0.10, where the hand-picked dark
//          tones sit, lighter only where that is needed to hold 4.5:1 on its own tint
//          over every dark surface; tint 0.16 and border 0.30 of a mid-tone of the same
//          hue (lightness 0.65, chroma 0.15), as the hand-picked dark tones are built.
// Chroma is lowered when a colour falls outside sRGB, so every hue gives a colour.
const RULE = {
  light: { lightness: 0.75, chroma: 0.13, bg: 0.08, border: 0.22 },
  dark: { lightness: 0.8, chroma: 0.1, bg: 0.16, border: 0.3, base: { l: 0.65, c: 0.15 } },
  contrast: 4.5,
} as const;

/** The surfaces a chip sits on in each mode (`bg.page`, `bg.card`, `bg.cardHeader`). */
export const LABEL_TONE_SURFACES = {
  light: ['#F6F6F9', '#FCFCFC', '#EEEEEE'],
  dark: ['#242527', '#1A1B1E', '#232427'],
} as const;

type Rgb = [number, number, number];

// OKLCH to linear sRGB (Björn Ottosson's OKLab matrices).
const oklchToLinear = (l: number, c: number, h: number): Rgb => {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
};

const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -1e-4 && v <= 1 + 1e-4);

const encode = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
};

const toHex = (rgb: Rgb) =>
  `#${rgb
    .map((v) =>
      Math.round(encode(v) * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;

/** The hue at this lightness, with chroma lowered until it is inside sRGB. */
const oklch = (l: number, c: number, h: number): string => {
  let chroma = c;
  while (chroma > 0 && !inGamut(oklchToLinear(l, chroma, h))) chroma -= 0.002;
  return toHex(oklchToLinear(l, Math.max(0, chroma), h));
};

const channels = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast of two opaque hex colours. */
export const contrastRatio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** A hex colour at `alpha` over an opaque hex surface, as the browser composites it. */
export const composite = (hex: string, alpha: number, surface: string): string => {
  const fg = channels(hex);
  const base = channels(surface);
  return `#${fg
    .map((v, i) =>
      Math.round(v * alpha + base[i] * (1 - alpha))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
};

/** The worst contrast of `text` on its tint (`tint` at `alpha`) over each surface. */
const worst = (text: string, tint: string, alpha: number, surfaces: readonly string[]) =>
  Math.min(...surfaces.map((s) => contrastRatio(text, composite(tint, alpha, s))));

/** The lightness, searched from `from` toward `to`, of the first colour that passes. */
const solve = (from: number, to: number, passes: (l: number) => boolean) => {
  const step = from < to ? 0.005 : -0.005;
  for (let l = from; step > 0 ? l <= to : l >= to; l += step) if (passes(l)) return l;
  return to;
};

/**
 * A label tone built from one OKLCH hue (0–360) by the library's rule, so it sits with
 * the hand-picked label tones and its text holds 4.5:1 on its own tint over `bg.page`,
 * `bg.card` and `bg.cardHeader` in both modes. Use it to give an app's own kind of thing
 * a chip colour: add `light` and `dark` to `color.chip` through `ThemeProvider extend`
 * (see "Adding a label tone" in the theme docs). Pick a hue at least 25° from every
 * label tone already in use, so the new kind reads as its own.
 */
export const labelTone = (hue: number): LabelTone => {
  const h = ((hue % 360) + 360) % 360;

  const lightL = solve(RULE.light.lightness, 0.2, (l) => {
    const text = oklch(l, RULE.light.chroma, h);
    return worst(text, text, RULE.light.bg, LABEL_TONE_SURFACES.light) >= RULE.contrast;
  });
  const lightText = oklch(lightL, RULE.light.chroma, h);

  const darkBase = oklch(RULE.dark.base.l, RULE.dark.base.c, h);
  const darkL = solve(RULE.dark.lightness, 0.98, (l) => {
    const text = oklch(l, RULE.dark.chroma, h);
    return worst(text, darkBase, RULE.dark.bg, LABEL_TONE_SURFACES.dark) >= RULE.contrast;
  });

  return {
    light: {
      text: lightText,
      bg: applyTransparency(lightText, RULE.light.bg),
      border: applyTransparency(lightText, RULE.light.border),
    },
    dark: {
      text: oklch(darkL, RULE.dark.chroma, h),
      bg: applyTransparency(darkBase, RULE.dark.bg),
      border: applyTransparency(darkBase, RULE.dark.border),
    },
  };
};
