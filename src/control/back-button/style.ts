import { createUseStyles, type Theme } from '../../theme/index.js';

export const useStyle = createUseStyles((theme: Theme) => ({
  // Positioned by the row `component/page` puts it in, not by itself: the
  // sticky mobile controls row, so it rides the page up and then holds. Shown at
  // every width; on desktop the page renders a labelled Button instead.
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
  // ChevronRightIcon points right by default; rotate to point left ("back").
  icon: {
    transform: 'rotate(180deg)',
  },
}));
