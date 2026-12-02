import { hoverBorderStyles } from '../../shared/hover-border.js';
import { stretchedLinkStyles } from '../../shared/stretched-link.js';
import { createUseStyles, type Theme } from '../../theme/index.js';
import { sumLengths } from '../surface/index.js';

/** The row's compact padding, inside the shell's border. */
export const ROW_PADDING = '6px';

/** From the row's outer edge to its content: the shell's border plus `ROW_PADDING`. */
export const cardRowInset = (theme: Theme): string =>
  sumLengths(String(theme.recipe.card.shell.borderWidth), ROW_PADDING);

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.card.shell,
    backgroundColor: theme.color.bg.card,
    padding: ROW_PADDING, // row-specific compact padding
  },
  // Corners follow the depth the row sits at (lg, md, sm).
  depth0: {}, // depth 0 keeps the shell's radius.lg
  depth1: { borderRadius: theme.radius.md },
  depth2: { borderRadius: theme.radius.sm },
  clickable: {
    cursor: 'pointer',
  },
  // `onClick`, `to` or `href`: the border turns `border.hover` under the pointer.
  hoverable: hoverBorderStyles(theme),
  // `to` or `href`: an <a> whose overlay covers the row.
  ...stretchedLinkStyles(theme),
}));
