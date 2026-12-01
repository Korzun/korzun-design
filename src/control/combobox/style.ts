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
//   stroke, and `14` at `size="sm"`, so it fits the 12px text's line (in index.tsx);
// - `1px` group divider: no border-width token, colour is `border.strong`;
// - `-1` in the group wrapper's margin: it cancels the list's `xs` inset so the
//   divider runs the full width of the list, and its padding puts the inset back;
// - `0` at `size="sm"`: no list inset, no gaps and square rows (full bleed);
//   `sm` rows take production's `lg` by `xxl` padding with no optical `1px`.
// `maxHeight` is one of the few sanctioned dynamic values, set inline on the
// listbox by `index.tsx`; the default cap and `overflow-y: auto` live in
// `src/shared/listbox-style.ts`.
export const useStyle = createUseStyles((theme: Theme) => ({
  root: { position: 'relative' },
  // The listbox; `sm` below makes it full bleed.
  list: {
    '&$sm': {
      padding: 0,
      gap: 0,
      '& $group': { gap: 0 },
      '& $groupItem': { margin: 0, padding: 0 },
      // Production's density (about 33px rows), with no optical 1px.
      '& $option': {
        fontSize: theme.fontSize.sm,
        padding: `${theme.space.lg} ${theme.space.xxl}`,
        borderRadius: 0,
      },
      // The option's horizontal padding, so header and option text line up.
      '& $groupHeader': {
        padding: `${theme.space.xs} ${theme.space.xxl} ${theme.space.xxxs}`,
      },
      '& $description': { fontSize: theme.fontSize.xs },
    },
  },
  // An option. A suggestion list is a set of actions, not a selection, so the
  // active option takes the hover scrim, not Select's `brand.light`.
  option: {
    '&$active': { backgroundColor: theme.color.bg.hover },
  },
  active: {},
  description: {},
  group: {},
  groupHeader: {},
  // An option's lead, icon, label (with description) and meta, in a row.
  optionRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.space.md,
  },
  optionLead: { display: 'flex', alignItems: 'center', flexShrink: 0 },
  optionIcon: { display: 'flex', flexShrink: 0 },
  optionText: { flexGrow: 1, minWidth: 0 },
  optionMeta: {
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
    marginLeft: 'auto',
    color: theme.color.text.secondary,
  },
  // The wrapper of a group: no box of its own, it keeps its place in the list,
  // and every group but the first has a hairline above it, the list's full width.
  groupItem: {
    flexShrink: 0,
    margin: `0 calc(-1 * ${theme.space.xs})`,
    padding: `0 ${theme.space.xs}`,
    '& ~ &': { borderTop: `1px solid ${theme.color.border.strong}` },
  },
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
    // At `sm` it sits where a full-bleed `sm` option's text would.
    '&$sm': { padding: `${theme.space.lg} ${theme.space.xxl}` },
  },
  sm: {},
}));
