import type { ReactNode } from 'react';

/** Internal. Is there anything to render? Not `undefined`, `null`, a boolean or `''`; an array of only those is empty too; a numeric `0` is content, not a stray falsy value to swallow (as `value && <X />` would). */
export const hasContent = (node: ReactNode): boolean =>
  Array.isArray(node)
    ? node.some(hasContent)
    : node !== undefined && node !== null && typeof node !== 'boolean' && node !== '';

export function applyTransparency(color: string, alpha: number): string {
  // Clamp alpha between 0 and 1
  const clampedAlpha = Math.min(1, Math.max(0, alpha));

  // Match hex: #RGB, #RGBA, #RRGGBB, #RRGGBBAA
  const hexMatch = color.match(/^#([0-9a-fA-F]{3,8})$/);
  if (hexMatch) {
    let hex = hexMatch[1];

    // Expand shorthand #RGB or #RGBA to full form
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }

    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);

    // If already has alpha (#RRGGBBAA), use it; otherwise default to 1
    const existingAlpha = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    const finalAlpha = existingAlpha < 1 ? existingAlpha : clampedAlpha;

    return `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
  }

  // Match rgb(R, G, B) or rgba(R, G, B, A)
  const rgbMatch = color.match(/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]);
    const g = parseInt(rgbMatch[2]);
    const b = parseInt(rgbMatch[3]);
    const existingAlpha = rgbMatch[4] !== undefined ? parseFloat(rgbMatch[4]) : 1;
    const finalAlpha = existingAlpha < 1 ? existingAlpha : clampedAlpha;

    return `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
  }

  throw new Error(`Unsupported color format: "${color}"`);
}

// Plain decimal text only: an optional sign, digits with an optional point
// ("5." and ".5" included), an optional exponent, spaces around. Number()
// alone also takes hex, binary, octal and Infinity, which parseFloat then
// reads differently ("0x10" as 0).
const DECIMAL = /^\s*[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?\s*$/i;

export const isNumeric = (value: string) => typeof value === 'string' && DECIMAL.test(value);
