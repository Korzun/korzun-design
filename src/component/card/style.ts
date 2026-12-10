import { hoverBorderStyles } from '../../shared/hover-border.js';
import { stretchedLinkStyles } from '../../shared/stretched-link.js';
import { createUseStyles, type Theme } from '../../theme/index.js';
import { radiusForDepth, sumLengths } from '../surface/index.js';

type CardSize = 'small' | 'large';

/** The body padding for a size: 1px for a small card's flush list rows, `space.xl` for a large one. */
export const cardPadding = (theme: Theme, size: CardSize): string =>
  size === 'small' ? '1px' : theme.space.xl;

/** From the card's outer edge to its body: the shell's border plus the body padding. */
export const cardInset = (theme: Theme, size: CardSize): string =>
  sumLengths(String(theme.recipe.card.shell.borderWidth), cardPadding(theme, size));

/** The card's own corner at a depth; a small card is 1px over the next step down. */
export const cardRadius = (theme: Theme, depth: number, size: CardSize): string =>
  size === 'small'
    ? `calc(${depth <= 0 ? theme.radius.md : theme.radius.sm} + 1px)`
    : radiusForDepth(theme.radius, depth);

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.card.shell,
  },
  // Corners follow the depth the card sits at (lg, md, sm). A small card insets its content
  // by 1px, so on a page it is md + 1px: concentric with the md-cornered children (covers,
  // rows) that sit flush inside it; deeper it is sm + 1px.
  depth0: { '&$small': { borderRadius: cardRadius(theme, 0, 'small') } },
  depth1: {
    borderRadius: theme.radius.md,
    '&$small': { borderRadius: cardRadius(theme, 1, 'small') },
  },
  depth2: {
    borderRadius: theme.radius.sm,
    '&$small': { borderRadius: cardRadius(theme, 2, 'small') },
  },
  header: {
    ...theme.recipe.card.header,
    '&$danger': { color: theme.color.danger.default },
    '&$collapsed': {
      borderBottomStyle: 'none',
    },
  },
  headerAction: {
    display: 'flex',
    gap: theme.space.sm,
    flexShrink: 0,
    // The least room between it and a cut-off title; the spacer adds more when there is space.
    marginLeft: theme.space.md,
  },
  footer: {
    ...theme.recipe.card.footer,
  },
  // One line: a long title ends in an ellipsis instead of wrapping, so the header keeps
  // its height. `minWidth: 0` here and on its flex ancestors lets it shrink below its text.
  title: {
    fontWeight: theme.fontWeight.semibold,
    fontSize: theme.fontSize.md,
    color: theme.color.text.muted,
    minWidth: 0,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    // `wrapTitle`: every line shows; a word too long for the header breaks rather than overflow.
    '&$titleWrap': {
      whiteSpace: 'normal',
      overflow: 'visible',
      overflowWrap: 'break-word',
    },
  },
  titleWrap: {},
  subTitle: {
    fontSize: theme.fontSize.xs,
    color: theme.color.text.faint,
    marginLeft: theme.space.xs,
    flexShrink: 0,
    whiteSpace: 'nowrap',
  },
  spacer: { flexGrow: 1 },
  content: {
    '&$small': {
      padding: cardPadding(theme, 'small'),
    },
    '&$large': { padding: cardPadding(theme, 'large') },
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'baseline',
    minWidth: 0,
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'baseline',
    gap: theme.space.xl,
    minWidth: 0,
  },
  chevron: {
    position: 'relative',
    top: '4.5px', // sub-pixel optical centering
    left: '1.5px',
    display: 'block',
    height: '20px',
    width: '20px',
    margin: '-6px',
    flexShrink: 0, // a long title must not squeeze it
    transition: `transform ${theme.transition.medium}`,
  },
  chevronCollapsed: {
    transform: 'rotate(0deg)',
  },
  chevronExpanded: {
    transform: 'rotate(90deg)',
  },
  clickable: { cursor: 'pointer' },
  // The root with `onClick`, `to` or `href` (not a clickable header): the border
  // turns `border.hover` under the pointer.
  hoverable: hoverBorderStyles(theme),
  // `to` or `href`: the title is an <a> whose overlay covers the card.
  ...stretchedLinkStyles(theme),
  collapsed: {},
  danger: {},
  small: {},
  large: {},
}));
