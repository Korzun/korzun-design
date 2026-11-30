import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, with reasons:
// - 90vw / 90vh: the picture scales to fit inside this much of the viewport, leaving a margin
//   of backdrop on every side; the figure (picture plus caption) is capped the same way.
// - 100% (width, height, max-width): the dialog is a full-viewport frame, so a click on the
//   empty part of it is a click on the backdrop; the picture never outgrows the figure.
// - 0: no margin, padding or border on that frame; the figure's own margin is reset.
// - none: the UA's dialog max sizes are lifted so the frame can cover the viewport.
// - contain (overscroll-behavior) / none (touch-action): scrolling gestures on the frame never reach the page.
// - auto: the picture keeps its own aspect ratio while it shrinks to fit.
// - contain: when the figure squeezes the picture's box, the pixels still keep their ratio.
// - 2px (via recipe.focusRing) / 0.125rem outline offset: a gap between the Close button and its ring,
//   so the ring reads against the button's own fill.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    // The dark scrim is the dialog's backdrop in both themes: the page behind it is dimmed,
    // not themed, so everything drawn on it uses fixed light-on-dark colours.
    '&::backdrop': {
      backgroundColor: theme.color.overlay.backdrop,
    },
    '&[open]': {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    width: '100%',
    height: '100%',
    maxWidth: 'none',
    maxHeight: 'none',
    margin: 0,
    padding: 0,
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    // The caption inherits this; Text sets no colour of its own.
    color: theme.color.text.onPrimary,
    fontFamily: theme.fontFamily.body,
    overflow: 'hidden',
    // The frame covers the viewport: keep wheel and touch gestures from scrolling the page behind it.
    overscrollBehavior: 'contain',
    touchAction: 'none',
  },
  figure: {
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: theme.space.xl,
    maxWidth: '90vw',
    maxHeight: '90vh',
    // Scales with the viewport, not its content, so a tall picture still leaves room for the caption.
    minHeight: 0,
  },
  image: {
    display: 'block',
    width: 'auto',
    height: 'auto',
    maxWidth: '100%',
    minHeight: 0,
    objectFit: 'contain',
    // The picture sits straight on the backdrop (depth 0), so it takes the page radius.
    borderRadius: theme.radius.lg,
  },
  caption: {
    textAlign: 'center',
    maxWidth: '100%',
  },
  close: {
    ...theme.recipe.focusRing,
    position: 'absolute',
    top: `calc(${theme.space.xxl} + env(safe-area-inset-top))`,
    right: `calc(${theme.space.xxl} + env(safe-area-inset-right))`,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.space.md,
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    // A light icon on a darker disc, so it reads over a bright picture and a dark scrim alike.
    color: theme.color.text.onPrimary,
    backgroundColor: theme.color.overlay.backdrop,
    transitionProperty: 'background-color',
    transitionDuration: theme.transition.fast,
    '&:hover': {
      backgroundColor: theme.color.gray[900],
    },
    '&:focus-visible': {
      // White, not the theme's focus blue: the ring sits on the dark scrim in both themes.
      outlineColor: theme.color.text.onPrimary,
      outlineOffset: '0.125rem',
    },
  },
}));
