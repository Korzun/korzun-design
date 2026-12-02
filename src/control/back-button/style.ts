import { createUseStyles, type Theme } from '../../theme/index.js';

export const useStyle = createUseStyles((theme: Theme) => ({
  // Positioned by the row `component/page` puts it in, not by itself: on mobile
  // the sticky controls row (so it rides the page up and then holds), on desktop
  // the start of the header row, which also sizes it to the row. Shown at every
  // width; the page decides which copy is on screen.
  root: {
    ...theme.recipe.glass,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 46,
    height: 46,
    borderRadius: theme.radius.circle,
    color: theme.color.text.primary,
    cursor: 'pointer',
    userSelect: 'none',
    '-webkit-user-select': 'none',
  },
  // ChevronIcon points right by default; rotate to point left ("back").
  icon: {
    transform: 'rotate(180deg)',
  },
}));
