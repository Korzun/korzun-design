import { stretchedLinkStyles } from '../../shared/stretched-link.js';
import { createUseStyles, type Theme } from '../../theme/index.js';

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.card.shell,
  },
  // Corners follow the depth the card sits at (lg, md, sm). A small card insets its content
  // by 1px, so on a page it is md + 1px: concentric with the md-cornered children (covers,
  // rows) that sit flush inside it; deeper it is sm + 1px.
  depth0: { '&$small': { borderRadius: `calc(${theme.radius.md} + 1px)` } },
  depth1: {
    borderRadius: theme.radius.md,
    '&$small': { borderRadius: `calc(${theme.radius.sm} + 1px)` },
  },
  depth2: {
    borderRadius: theme.radius.sm,
    '&$small': { borderRadius: `calc(${theme.radius.sm} + 1px)` },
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
  },
  footer: {
    ...theme.recipe.card.footer,
  },
  title: {
    fontWeight: theme.fontWeight.semibold,
    fontSize: theme.fontSize.md,
    color: theme.color.text.muted,
  },
  subTitle: {
    fontSize: theme.fontSize.xs,
    color: theme.color.text.faint,
    marginLeft: theme.space.xs,
  },
  spacer: { flexGrow: 1 },
  content: {
    '&$small': {
      padding: '1px',
    },
    '&$large': { padding: theme.space.xl },
  },
  titleGroup: {
    display: 'flex',
    alignItems: 'baseline',
  },
  titleWrapper: {
    display: 'flex',
    alignItems: 'baseline',
    gap: theme.space.xl,
  },
  chevron: {
    position: 'relative',
    top: '4.5px', // sub-pixel optical centering
    left: '1.5px',
    display: 'block',
    height: '20px',
    width: '20px',
    margin: '-6px',
    transition: `transform ${theme.transition.medium}`,
  },
  chevronCollapsed: {
    transform: 'rotate(0deg)',
  },
  chevronExpanded: {
    transform: 'rotate(90deg)',
  },
  clickable: { cursor: 'pointer' },
  // `to` or `href`: the title is an <a> whose overlay covers the card.
  ...stretchedLinkStyles(theme),
  collapsed: {},
  danger: {},
  small: {},
  large: {},
}));
