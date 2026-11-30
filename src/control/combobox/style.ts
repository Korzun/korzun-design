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
//   its text sits where an option's would.
export const useStyle = createUseStyles((theme: Theme) => ({
  root: { position: 'relative' },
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
