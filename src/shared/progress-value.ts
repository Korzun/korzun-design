/** One decimal at most, so 2.5 sections shows "2.5" and 3 shows "3". */
const formatValue = (n: number) => String(Math.round(n * 10) / 10);

/**
 * The clamped value, its fraction of `max` and the text that names it, shared
 * by ProgressCircle and ProgressBar so the two read the same. A `max` that is
 * not a positive finite number counts as 1; a `value` that is not finite as 0.
 */
export const progressValue = (value: number, max: number, unit: string) => {
  const top = Number.isFinite(max) && max > 0 ? max : 1;
  const clamped = Number.isFinite(value) ? Math.min(top, Math.max(0, value)) : 0;
  const fraction = clamped / top;
  const text = unit === '%' ? `${Math.round(fraction * 100)}%` : `${formatValue(clamped)}${unit}`;
  return { top, clamped, fraction, text };
};
