import { hoverBorderStyles } from '../../shared/hover-border.js';
import { stretchedLinkStyles } from '../../shared/stretched-link.js';
import { createUseStyles, type Theme } from '../../theme/index.js';
import { sumLengths } from '../surface/index.js';

/** The row's compact padding, inside the shell's border: the `small` size. */
export const ROW_PADDING = '6px';

export type CardRowSize = 'small' | 'large';

/**
 * The padding for a size: compact for `small`, which leaves a cover in the
 * corner its curve; `space.xl` for `large`, a large card's body padding, so text
 * in a row lines up with text in the cards beside it.
 */
export const cardRowPadding = (theme: Theme, size: CardRowSize = 'small'): string =>
  size === 'large' ? theme.space.xl : ROW_PADDING;

/** From the row's outer edge to its content: the shell's border plus its padding. */
export const cardRowInset = (theme: Theme, size: CardRowSize = 'small'): string =>
  sumLengths(String(theme.recipe.card.shell.borderWidth), cardRowPadding(theme, size));

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.card.shell,
    backgroundColor: theme.color.bg.card,
    padding: ROW_PADDING, // row-specific compact padding
  },
  // `size="large"`: a large card's body padding.
  large: { padding: cardRowPadding(theme, 'large') },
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
