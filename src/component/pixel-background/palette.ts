// A palette for PixelBackground that keeps a card legible on it: it starts at
// the page colour and every step moves further from the card's lightness, so a
// card on the field contrasts with every cell at least as much as with the
// plain page. Worked in OKLab, where equal steps in L look equally far apart.

/** What `pixelPalette` builds from. */
export type PixelPaletteOptions = {
  /** The page colour: the palette's first step (its floor), exactly. Hex or `rgb()`. */
  page: string;
  /**
   * The colour of what sits on the field (a card's background). The palette
   * moves away from its lightness, so the card stays as distinct as on the page.
   * Hex or `rgb()`.
   */
  surface: string;
  /**
   * Hue for the steps above the floor: one colour, or several the steps pass
   * through in order. Only its hue and a little of its chroma are used; the
   * lightness always comes from `page` and `spread`. Unset, the steps stay the
   * page's own hue (grey for a grey page). Hex or `rgb()`.
   */
  tint?: string | readonly string[];
  /** How many colours to return, the floor included; at least 2. */
  steps?: number;
  /**
   * How far the last step's lightness is from the page's, in OKLab L (0–1).
   * Small keeps the field quiet; 0.08 is about the gap from `bg.page` to
   * `gray[200]` in the light theme.
   */
  spread?: number;
};

/** The most chroma a tint lends a step: enough for a hue, not enough to shout. */
const MAX_CHROMA = 0.045;

type Rgb = [number, number, number];
type Lab = [number, number, number];

/** Parses `#rgb`, `#rrggbb` (alpha ignored) or `rgb()`/`rgba()` into 0–255 channels. */
const parse = (color: string): Rgb => {
  const c = color.trim();
  const hex = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (hex) {
    const h = hex[1];
    if (h.length === 3 || h.length === 4) {
      return [0, 1, 2].map((i) => parseInt(h[i] + h[i], 16)) as Rgb;
    }
    if (h.length === 6 || h.length === 8) {
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
    }
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  throw new Error(`pixelPalette: cannot read the colour "${color}"; use hex or rgb().`);
};

const toLinear = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const fromLinear = (v: number) => {
  const c = v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, c)) * 255);
};

// Björn Ottosson's OKLab, from linear sRGB and back.
const toLab = ([r8, g8, b8]: Rgb): Lab => {
  const [r, g, b] = [toLinear(r8), toLinear(g8), toLinear(b8)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};
const fromLab = ([L, a, b]: Lab): Rgb => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};

const hex = (rgb: Rgb) => `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;

/**
 * Builds a `colors` palette for `PixelBackground` that keeps what sits on it
 * as distinct as it is on the plain page: the first step is `page` exactly, and
 * each later step moves further from `surface`'s lightness, up to `spread` away.
 * `tint` gives the steps a hue. Returns hex colours, floor first.
 */
export const pixelPalette = ({
  page,
  surface,
  tint,
  steps = 4,
  spread = 0.08,
}: PixelPaletteOptions): string[] => {
  const floor = toLab(parse(page));
  const card = toLab(parse(surface));
  // Away from the card: darker under a lighter card, lighter under a darker one. A
  // card the page's own lightness gets the side with more room.
  const away = floor[0] === card[0] ? (floor[0] > 0.5 ? -1 : 1) : floor[0] > card[0] ? 1 : -1;
  const tints = (tint === undefined ? [] : typeof tint === 'string' ? [tint] : [...tint]).map((t) =>
    toLab(parse(t))
  );
  const n = Math.max(2, Math.round(steps));
  const out = [hex(parse(page))];
  for (let i = 1; i < n; i++) {
    const t = i / (n - 1);
    const L = Math.min(1, Math.max(0, floor[0] + away * spread * t));
    let a = floor[1];
    let b = floor[2];
    if (tints.length > 0) {
      // The tint at this step, passing through the list in order.
      const at = t * (tints.length - 1);
      const lo = Math.floor(at);
      const hi = Math.min(tints.length - 1, lo + 1);
      const f = at - lo;
      const ta = tints[lo][1] + (tints[hi][1] - tints[lo][1]) * f;
      const tb = tints[lo][2] + (tints[hi][2] - tints[lo][2]) * f;
      // Its hue, at a chroma that grows with the step and never passes MAX_CHROMA.
      const chroma = Math.hypot(ta, tb);
      const k = chroma > 0 ? (Math.min(chroma, MAX_CHROMA) * t) / chroma : 0;
      a = floor[1] * (1 - t) + ta * k;
      b = floor[2] * (1 - t) + tb * k;
    }
    out.push(hex(fromLab([L, a, b])));
  }
  return out;
};
