import { createUseStyles, type Theme } from '../../theme/index.js';
import { applyTransparency } from '../../utils.js';

// Literals that stay in this file, with the reason:
//   '2px'    - focus-outline offset, clear of the glyphs since a link has no padding
//              (Button's `link` variant uses the same value)
//   '0.15em' - underline offset, so it tracks the surrounding text size
//   0.4      - alpha of the resting underline: a quiet cue that is still not colour alone
// No font size, weight, line height or family is set: a text link takes them
// from the text around it. The brand colour is `brand.active`, as Text's brand
// tone: `brand.default` is 4.0:1 on bg.card in light mode, and `hover` is lower
// still, so neither is text-grade. `tone="inherit"` takes the surrounding colour.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.focusRing,
    cursor: 'pointer',
    // Underlined at rest, so a link in running text is not told apart by colour
    // alone (WCAG 1.4.1); the underline is softened and goes full on hover.
    textDecoration: 'underline',
    textUnderlineOffset: '0.15em',
    transition: `color ${theme.transition.fast}, text-decoration-color ${theme.transition.fast}`,
    '&:hover': { textDecorationColor: 'currentColor' },
    '&:focus-visible': {
      outlineColor: theme.color.border.focus,
      outlineOffset: '2px',
    },
  },
  // Hover and active keep the colour: no lighter step of the scale is 4.5:1, so
  // only the underline changes.
  brand: {
    color: theme.color.brand.active,
    textDecorationColor: applyTransparency(theme.color.brand.active, 0.4),
  },
  inherit: {
    color: 'inherit',
    // No token for "the surrounding colour at 40%".
    textDecorationColor: 'color-mix(in srgb, currentColor 40%, transparent)',
  },
}));
