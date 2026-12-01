import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals: `1px` borders and the `1`/`50%` clip rules for the visually hidden
// header and caption, moved unchanged from the docs site's props table, and
// `static`, `0` for the tiles' caption and head padding (see `tiles`). This
// module draws a text surface, so it sets fontSize, lineHeight, fontWeight and
// text colours, which the skill normally forbids.
/** The rounded ends of each body tile: the first and last cell of a row. */
const tileCorners = (radius: string) => ({
  '& tbody td:first-child, & tbody th:first-child': {
    borderTopLeftRadius: radius,
    borderBottomLeftRadius: radius,
  },
  '& tbody td:last-child, & tbody th:last-child': {
    borderTopRightRadius: radius,
    borderBottomRightRadius: radius,
  },
  '& tbody td:only-child, & tbody th:only-child': { borderRadius: radius },
});

export const useStyle = createUseStyles((theme: Theme) => ({
  // A wide table scrolls inside its own box instead of widening the page. Bare by
  // default: a table in a card sits on the card's own surface.
  root: { overflowX: 'auto', borderRadius: 0 },
  // The frame, on the page or with `framed`.
  framed: {
    border: `1px solid ${theme.color.border.default}`,
    backgroundColor: theme.color.bg.card,
  },
  // Corners of a framed table follow the depth it sits at (lg, md, sm).
  depth0: { borderRadius: theme.radius.lg },
  depth1: { borderRadius: theme.radius.md },
  depth2: { borderRadius: theme.radius.sm },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: theme.fontSize.md,
    lineHeight: theme.lineHeight.body,
    // A wide screen may ask for a minimum width (`minWidth`); a stacked phone never sees it (`stack={false}` keeps it).
    [theme.breakpoint.normal]: { minWidth: 'var(--table-min-width, 0)' },
    '& th, & td': {
      padding: `${theme.space.lg} ${theme.space.xl}`,
      textAlign: 'left',
      verticalAlign: 'top',
      borderBottom: `1px solid ${theme.color.border.light}`,
    },
    '& tr:last-child td, & tr:last-child th[scope=row]': { borderBottom: 0 },
    '& th': {
      fontWeight: theme.fontWeight.semibold,
      color: theme.color.text.secondary,
      backgroundColor: theme.color.bg.cardHeader,
      whiteSpace: 'nowrap',
    },
    '& tbody th[scope=row]': { backgroundColor: 'transparent', color: 'inherit' },
  },
  // `variant="tiles"`: each row a shaded tile (`recipe.row`'s shade, corners and
  // padding, split across the first and last cell) with a gap between, and quiet
  // column headings with no shade. Never stacks, so the headings stay over the toggles.
  tiles: {
    borderCollapse: 'separate',
    borderSpacing: `0 ${theme.space.sm}`,
    '& th, & td': { padding: `${theme.space.md} ${theme.space.sm}`, borderBottom: 0 },
    '& th:first-child, & td:first-child': { paddingLeft: theme.space.sm },
    '& th:last-child, & td:last-child': { paddingRight: theme.space.lg },
    // Chromium adds a second border spacing after the head when the hidden
    // caption is absolutely positioned; a static caption of no height keeps it
    // hidden and out of the grid, so the head and the first tile are one gap apart.
    '& > caption': { position: 'static', height: 0 },
    // No bottom padding: the `space.sm` border spacing alone separates the
    // headings from the first tile, as in production.
    '& thead th': {
      paddingBottom: 0,
      backgroundColor: 'transparent',
      fontSize: theme.fontSize.sm,
      fontWeight: theme.fontWeight.medium,
      color: theme.color.text.secondary,
    },
    // Centred, and a control in a cell (a Switch is inline-flex) sits in the middle
    // of its line rather than on the baseline, so the descender space under it
    // does not make the tile taller than the control plus its padding.
    '& tbody th, & tbody td': {
      backgroundColor: theme.color.bg.cardHeader,
      verticalAlign: 'middle',
    },
    '& tbody td > *': { verticalAlign: 'middle' },
    '& tbody th[scope=row]': {
      backgroundColor: theme.color.bg.cardHeader,
      fontSize: theme.fontSize.md,
      color: theme.color.text.muted,
    },
    ...tileCorners(theme.radius.md),
  },
  // A tile's corners follow depth: `md` at depth 0 and 1 (a row on the page or
  // in a card), `sm` two levels in and deeper. Listed after `tiles`, so it wins.
  tilesDeep: tileCorners(theme.radius.sm),
  // On a phone each row stacks instead of scrolling: the short cells share a
  // line and the `wide` cell takes the full width below. The headings stay for
  // screen readers only, and a cell's `data-label` names it in their place.
  // Off with `stack={false}`, which keeps the grid and scrolls sideways.
  stack: {
    [theme.breakpoint.mobile]: {
      '& thead': {
        position: 'absolute',
        width: 1,
        height: 1,
        overflow: 'hidden',
        clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      },
      '& tbody': { display: 'block' },
      '& tr': {
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        columnGap: theme.space.xl,
        rowGap: theme.space.sm,
        padding: `${theme.space.lg} ${theme.space.xl}`,
        borderBottom: `1px solid ${theme.color.border.light}`,
      },
      '& tr:last-child': { borderBottom: 0 },
      '& th, & td': { display: 'block', padding: 0, borderBottom: 0, minWidth: 0 },
      // The label is a flex item, so it stays beside a value that is a box itself (a swatch).
      '& [data-label]': { display: 'flex', alignItems: 'baseline', gap: theme.space.xs },
      '& [data-label]::before': {
        content: 'attr(data-label) ":"',
        flexShrink: 0,
        color: theme.color.text.faint,
      },
      '& $wide': { flexBasis: '100%' },
    },
  },
  // A column's `hideTitle` heading: read by screen readers, never drawn.
  hiddenTitle: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
  // The accessible name, never drawn: the same clip rules as the hidden header.
  caption: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
  // `stack={false}`: the minimum width holds on a phone too, so the table scrolls sideways
  // instead of squeezing.
  fixed: { minWidth: 'var(--table-min-width, 0)' },
  /** The cell that takes the full width of a stacked row on a phone. */
  wide: {},
  nowrap: { whiteSpace: 'nowrap' },
  end: { '&&': { textAlign: 'right' } },
  empty: { color: theme.color.text.muted },
}));
