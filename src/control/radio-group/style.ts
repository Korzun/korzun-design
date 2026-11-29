import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `1.25em` ring size, `lineHeight.body` em control height, `0.5em` dot: they track the
//   label's text size, and the control is one line tall so the ring centres on
//   the label's first line;
// - `2px` ring border and `2px` focus-ring offset: the border is the 3:1
//   outline (text.muted) and the offset keeps the focus ring off it; the ring
//   itself is `recipe.focusRing`;
// - `0.5` opacity on a disabled option: the library's disabled fade, as Button;
// - `44px` minimum row height on a coarse pointer (touch target size);
// - `100%` on the hidden input: it covers the ring, so a tap lands on the real input;
// - `0` margins and opacity on the hidden input, `none` fieldset reset.
// The ring is a circle (`radius.circle`), the same at every surface depth.

export const useStyle = createUseStyles((theme: Theme) => ({
  option: {
    // Hugs its content: a full-width row would make the whole line a click target.
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    '@media (pointer: coarse)': { minHeight: '44px' },
    '&$disabled': { opacity: 0.5, cursor: 'not-allowed' },
  },
  control: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    height: `${theme.lineHeight.body}em`,
  },
  input: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    margin: 0,
    opacity: 0,
    cursor: 'inherit',
  },
  ring: {
    boxSizing: 'border-box',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '1.25em',
    height: '1.25em',
    border: `2px solid ${theme.color.text.muted}`,
    borderRadius: theme.radius.circle,
    backgroundColor: theme.color.bg.input,
    ...theme.recipe.focusRing,
    outlineOffset: '2px',
    transition: theme.transition.fast,
    '$option:hover:not($disabled) &': { borderColor: theme.color.brand.default },
    '$input:focus-visible + &': { outlineColor: theme.color.border.focus },
    '&$selected': { borderColor: theme.color.brand.default },
  },
  dot: {
    width: '0.5em',
    height: '0.5em',
    borderRadius: theme.radius.circle,
    backgroundColor: theme.color.brand.default,
  },
  selected: {},
  disabled: {},
  group: {
    border: 0,
    margin: 0,
    padding: 0,
    minInlineSize: 0,
  },
  legend: {
    padding: 0,
    marginBottom: theme.space.md,
  },
}));
