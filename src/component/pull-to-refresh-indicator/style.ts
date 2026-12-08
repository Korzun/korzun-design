import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `100%` width and `-100%` shift: the rail spans the viewport, and the disc
//   starts one disc-height above its rest line (`100%` is its own height);
// - `0` offsets: the rail pins to the left, right and top edges;
// - `none` pointer-events: the rail floats over the page and must not eat taps;
// - `rotate(90deg)` / `rotate(-90deg)`: ChevronRightIcon points right, so a quarter
//   turn points it down (pull), and the other way points it up (release);
// - `1px` clip box, `-1px` margin, `hidden` overflow and `nowrap` on the status
//   text: the standard visually-hidden recipe (the theme has none), so the
//   announcement is read by screen readers and never drawn.
// The disc's position and opacity come from `--pull-offset` and `--pull-opacity`,
// set inline from the pull (one of the few sanctioned dynamic values).

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    position: 'fixed',
    top: 'env(safe-area-inset-top)',
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'center',
    zIndex: theme.zIndex.sticky,
    pointerEvents: 'none',
    [theme.breakpoint.normal]: { display: 'none' },
  },
  disc: {
    ...theme.recipe.glass,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: theme.layout.controlHeight,
    height: theme.layout.controlHeight,
    borderRadius: theme.radius.circle,
    color: theme.color.text.primary,
    opacity: 'var(--pull-opacity)',
    transform: `translateY(calc(var(--pull-offset) - 100% - ${theme.space.md}))`,
  },
  // The disc sticks to the finger while a pull is live, so no transition there.
  follow: { transition: 'none' },
  settle: {
    transition: `transform ${theme.transition.medium}, opacity ${theme.transition.medium}`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  chevron: {
    display: 'flex',
    transform: 'rotate(90deg)',
    transition: `transform ${theme.transition.fast}`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  armed: { transform: 'rotate(-90deg)' },
  status: {
    position: 'absolute',
    width: 1,
    height: 1,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
  },
}));
