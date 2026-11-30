import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `2px` underline: the active tab's rule, as NavDesktop's tabs, and `-4px`
//   `outlineOffset`: the focus ring (`recipe.focusRing`, 2px) drawn inside the
//   tab, because the scrolling tablist clips anything drawn outside it, and
//   inset by the ring's 2px plus the underline's 2px so it sits above the
//   underline instead of painting over it, and `3px` more side padding than
//   `space.xs` so the label has air inside that ring;
// - `2px` `outlineOffset` on the panel's focus ring: it sits outside the panel;
// - `1px` rule under the whole tablist, and `-1px` margin that lets the active
//   underline cover it;
// - `0.5` opacity on a disabled tab: the library's disabled fade, as Button;
// - `44px` minimum tab height on a coarse pointer (touch target size);
// - `0` reset values, `none` scrollbar hiding, `nowrap`/`auto` scroll behaviour.
// A tab is a rectangle with no corners, so it does not follow surface depth.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {},
  // Scrolls sideways when the tabs outgrow a phone, without a scrollbar.
  list: {
    overflowX: 'auto',
    scrollbarWidth: 'none',
    borderBottom: `1px solid ${theme.color.border.default}`,
  },
  tab: {
    ...theme.recipe.focusRing,
    flexShrink: 0,
    boxSizing: 'border-box',
    margin: '0 0 -1px',
    // The extra 3px each side keeps the label clear of the inset ring.
    padding: `${theme.space.md} calc(${theme.space.xs} + 3px)`,
    border: 0,
    borderBottom: '2px solid transparent',
    backgroundColor: 'transparent',
    font: 'inherit',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    userSelect: 'none',
    transition: `border-bottom-color ${theme.transition.fast}`,
    outlineOffset: '-4px',
    '@media (pointer: coarse)': { minHeight: '44px' },
    // Hover hints the underline; keyboard focus is the ring, which looks different.
    '&:hover:not(:disabled)': { borderBottomColor: theme.color.text.muted },
    '&:focus-visible': { outlineColor: theme.color.border.focus },
    '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
    '&$selected, &$selected:hover': { borderBottomColor: theme.color.text.primary },
  },
  selected: {},
  panel: {
    paddingTop: theme.space.xl,
    ...theme.recipe.focusRing,
    outlineOffset: '2px',
    '&:focus-visible': { outlineColor: theme.color.border.focus },
  },
}));
