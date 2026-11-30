import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `2px` dashed border: the drop zone's outline, thick enough to read as a
//   dashed box (no border-width token). Its colour is `text.muted`, not a
//   `border.*` token: an empty control's outline needs 3:1 non-text contrast
//   and no border token reaches it (hover steps to `text.secondary`);
// - `0.5` opacity on a disabled zone: the library's disabled fade, as Button;
// - `100%` width and `0` reset values: the zone fills its container and resets
//   the native button's margin.
// Corners follow surface depth like a field: md with no surface and in a card,
// lg on the page, sm two levels in.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.focusRing,
    boxSizing: 'border-box',
    width: '100%',
    margin: 0,
    padding: theme.space.xxxxl,
    border: `2px dashed ${theme.color.text.muted}`,
    borderRadius: theme.radius.md,
    backgroundColor: 'transparent',
    color: theme.color.text.primary,
    font: 'inherit',
    textAlign: 'center',
    cursor: 'pointer',
    transition: `border-color ${theme.transition.fast}, background-color ${theme.transition.fast}`,
    // Hover hints the box; keyboard focus is the ring, which looks different.
    '&:hover:not($disabled)': { borderColor: theme.color.text.secondary },
    '&:focus-visible': { outlineColor: theme.color.border.focus },
    '&$dragging, &$dragging:hover': {
      borderColor: theme.color.brand.default,
      backgroundColor: theme.color.brand.light,
    },
    '&$disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
  dragging: {},
  disabled: {},
  depth0: { borderRadius: theme.radius.lg },
  depth1: {},
  depth2: { borderRadius: theme.radius.sm },
}));
