// Internal helpers for the listboxes of Select and Combobox (Combobox imports
// this file directly). Not exported from the control barrel.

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
