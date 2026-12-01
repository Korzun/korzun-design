// Internal, not exported from any barrel. The helpers for the listboxes of
// Select and Combobox.

/**
 * `text` with the first case-insensitive match of `query` wrapped in a span
 * with `className`; `text` unchanged when `query` is empty or not found.
 */
export function highlight(text: string, query: string, className: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className={className}>{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  );
}

/** A range of a label to mark: `length` characters from `start`. */
export type MatchRange = { start: number; length: number };

/**
 * `text` with each of `ranges` wrapped in a span with `className`. Ranges are
 * clipped to `text`, empty ones dropped, and overlapping or touching ones
 * merged, so every character renders exactly once and is marked at most once.
 * An empty `ranges` marks nothing.
 */
export function highlightRanges(
  text: string,
  ranges: MatchRange[],
  className: string
): React.ReactNode {
  const clipped = ranges
    .map(({ start, length }) => [Math.max(0, start), Math.min(text.length, start + length)])
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0]);
  const merged: number[][] = [];
  for (const [from, to] of clipped) {
    const last = merged[merged.length - 1];
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else merged.push([from, to]);
  }
  if (merged.length === 0) return text;
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const [from, to] of merged) {
    if (from > at) parts.push(text.slice(at, from));
    parts.push(
      <span key={from} className={className}>
        {text.slice(from, to)}
      </span>
    );
    at = to;
  }
  if (at < text.length) parts.push(text.slice(at));
  return <>{parts}</>;
}

/**
 * The index of the next enabled option from `from` in direction `dir`, wrapping
 * around; -1 when every option is disabled. `from` -1 starts before the first
 * option going down and after the last going up.
 */
export function nextEnabled(list: { disabled?: boolean }[], from: number, dir: 1 | -1): number {
  const n = list.length;
  let i = from < 0 ? (dir > 0 ? -1 : 0) : from;
  for (let step = 0; step < n; step += 1) {
    i = (i + dir + n) % n;
    if (!list[i].disabled) return i;
  }
  return -1;
}
