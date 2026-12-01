import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals that stay in this file, with the reason:
//   '2px' — focus-outline offset, clear of the glyphs since a link has no padding
//           (Button's `link` variant uses the same value)
// No font size, weight, line height or family is set: a text link takes them
// from the text around it. The colour is set because it is what makes it a link
// (the same `brand` steps as Button's `link` variant); `tone="inherit"` takes
// the surrounding colour instead.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.focusRing,
    cursor: 'pointer',
    textDecoration: 'none',
    transition: `color ${theme.transition.fast}`,
    '&:focus-visible': {
      outlineColor: theme.color.border.focus,
      outlineOffset: '2px',
    },
  },
  brand: {
    color: theme.color.brand.default,
    '&:hover': { color: theme.color.brand.hover, textDecoration: 'underline' },
    '&:active': { color: theme.color.brand.active },
  },
  inherit: {
    color: 'inherit',
    textDecoration: 'underline',
  },
}));
