import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `-2px` focus-ring offset: the ring is `recipe.focusRing` (2px), drawn inside
//   the row so the list's scroll box and rounded clip do not cut it off;
// - `1px` hairline between rows: no border-width token, colour is `border.light`;
// - `44px` minimum row height on a coarse pointer (touch target size);
// - `0.5` opacity on a disabled row: the library's disabled fade, as Button;
// - `0` list reset (margin, padding, list-style) and `100%`/`border-box` sizing.
// The selected row (`selectedKey`) takes `brand.light`, kept under hover and focus;
// `text.primary` and `text.muted` keep 4.5:1 on it in both modes (index.test.tsx).
// The list clips its rows to its own corners, which follow surface depth like a
// field (md with no surface and in a card, lg on the page, sm two levels in);
// the rows themselves are square, so they sit flush against the clip.
// `maxHeight` is one of the few sanctioned dynamic values, set inline by `index.tsx`; the
// `overflow-y: auto` that makes it scroll lives here.

export const useStyle = createUseStyles((theme: Theme) => ({
  list: {
    boxSizing: 'border-box',
    width: '100%',
    margin: 0,
    padding: 0,
    listStyle: 'none',
    overflowY: 'auto',
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.card,
  },
  row: {
    ...theme.recipe.focusRing,
    outlineOffset: '-2px',
    boxSizing: 'border-box',
    padding: `${theme.space.md} ${theme.space.lg}`,
    cursor: 'pointer',
    transition: `background-color ${theme.transition.fast}`,
    '@media (pointer: coarse)': { minHeight: '44px' },
    '& + &': { borderTop: `1px solid ${theme.color.border.light}` },
    // Hover and focus share the fill; keyboard focus adds the ring on top.
    '&:hover:not($disabled), &:focus-visible': { backgroundColor: theme.color.bg.hover },
    '&:focus-visible': { outlineColor: theme.color.border.focus },
    '&$disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
  // The doubled class out-ranks `row`'s hover and focus fill, so the tint stays.
  selected: {
    '&$selected, &$selected:hover:not($disabled), &$selected:focus-visible': {
      backgroundColor: theme.color.brand.light,
    },
  },
  disabled: {},
  empty: { padding: `${theme.space.lg}` },
  depth0: { borderRadius: theme.radius.lg },
  depth1: {},
  depth2: { borderRadius: theme.radius.sm },
}));
