import { createUseStyles, type Theme } from '../../theme/index.js';

// The field reuses TextInput's classes and the list Select's (both in
// `src/shared/`), so both look the same as those controls; this sheet holds only
// what Combobox adds.
// Literals, each with its reason:
// - `relative` on the root: the visually hidden status region is positioned in it;
// - `1px`, `0`, `inset(50%)`, `nowrap`, `hidden`: the visually hidden pattern
//   for the status region, as CodeBlock's copy status;
// - the status row's padding is Select's option padding, optical `1px` included
//   (see menu/style.ts), plus the list's `xs` inset it has no list to get, so
//   its text sits where an option's would;
// - `16` (px) is an option icon's size, the 14px option text plus room for its
//   stroke (in index.tsx).
export const useStyle = createUseStyles((theme: Theme) => ({
  root: { position: 'relative' },
  // An option's icon, label (with description) and meta, in a row.
  optionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.space.md,
  },
  optionIcon: { display: 'flex', flexShrink: 0 },
  optionText: { flexGrow: 1, minWidth: 0 },
  optionMeta: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    marginLeft: 'auto',
    color: theme.color.text.secondary,
  },
  // The wrapper of a group: no box of its own, only keeps its place in the list.
  groupItem: { flexShrink: 0 },
  status: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
  statusRow: {
    padding: `calc(${theme.space.md} + ${theme.space.xs}) calc(${theme.space.lg} + ${theme.space.xs} + 1px) calc(${theme.space.md} + ${theme.space.xs} + 1px)`,
  },
}));
