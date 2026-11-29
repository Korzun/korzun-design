import { createUseStyles, type Theme } from '../../theme/index.js';
import { applyTransparency } from '../../utils.js';

// Literals:
// - '15px', '6px', '4px': the tabs variant's optical baseline tweaks (geometry).
// - '0.80rem': the tabs' nav-specific size; not on the global fontSize scale.
// - '2px': the tabs' active underline.
// - '3px': the focus ring's gap from the link, so the ring does not sit tight
//   against the text; '-2px': its inset on a phone with `mobile="scroll"` (the ring's width).
// - '1px': the links variant's bottom rule, and the sticky phone header's.
// - '44px' (TAP_TARGET): the smallest touch target on a phone (WCAG 2.5.5,
//   Apple's HIG); each link is at least this tall and wide with `mobile="scroll"`.
// - 37.5 × space.xxxxxl (75rem, 1200px): the links variant's content column,
//   the docs site's column, which fits four overview cards per row.
// - '1fr auto 1fr': tabs keep the links centred between the brand and end slots.
// - 'minmax(0, 1fr) auto': on a phone the brand takes the room the end slot leaves.

/** The smallest touch target on a phone. */
const TAP_TARGET = '44px';

/**
 * The header's height on a phone with `mobile="scroll"`, where it sticks: a 44px
 * row for the brand and end slots, a 44px row for the links, and the rule under
 * them. Offset anchor targets by it (`scroll-margin-top`) so the header does not
 * cover them.
 */
export const NAV_DESKTOP_MOBILE_HEIGHT = `calc(2 * ${TAP_TARGET} + 1px)`;

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    color: theme.color.text.primary,
  },
  // 0.7.0's look: centred icon tabs on the page background.
  tabs: {
    padding: `${theme.space.xxl} ${theme.space.xxxxl}`,
    backgroundColor: theme.color.bg.page,
    overflow: 'hidden',
  },
  // A traditional site header: brand, then text links, on the card surface with
  // a rule under it.
  links: {
    padding: `${theme.space.lg} 0`,
    borderBottom: `1px solid ${theme.color.border.default}`,
    backgroundColor: theme.color.bg.card,
  },
  hide: {
    [theme.breakpoint.mobile]: {
      display: 'none',
    },
  },
  // On a phone pages run long, so the header sticks in reach: the brand and end
  // share the first row and the links take a second that scrolls sideways.
  scroll: {
    [theme.breakpoint.mobile]: {
      position: 'sticky',
      top: 0,
      zIndex: theme.zIndex.header,
      padding: 0,
      overflow: 'visible',
      borderBottom: `1px solid ${theme.color.border.default}`,
      '& $inner': {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) auto',
        gridTemplateAreas: '"brand end" "nav nav"',
        gap: `0 ${theme.space.md}`,
        padding: `0 ${theme.space.xxl}`,
      },
      '& $brand': {
        gridArea: 'brand',
        justifySelf: 'start',
        display: 'flex',
        alignItems: 'center',
        minHeight: TAP_TARGET,
      },
      '& $end': {
        gridArea: 'end',
        justifySelf: 'end',
      },
      '& $nav': {
        gridArea: 'nav',
        // Edge to edge, so the row scrolls under the column's gutters; the
        // first label still lines up with the brand above it.
        margin: `0 -${theme.space.xxl}`,
        padding: `0 calc(${theme.space.xxl} - ${theme.space.xs})`,
        overflowX: 'auto',
        scrollbarWidth: 'none',
      },
      // The links' own padding spaces them, so their hit areas touch.
      '& $list': {
        flexWrap: 'nowrap',
        justifyContent: 'flex-start',
        gap: 0,
      },
      '& $item': {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: TAP_TARGET,
        minWidth: TAP_TARGET,
        margin: 0,
        padding: `0 ${theme.space.xs}`,
        // Inset: the link fills the 44px row, which scrolls and so clips
        // anything drawn outside it.
        outlineOffset: '-2px',
      },
    },
  },
  inner: {},
  tabsInner: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    gap: theme.space.xxl,
  },
  // One row on a desktop, wrapping when narrow: brand and links on the left,
  // the end slot on the right.
  linksInner: {
    maxWidth: `calc(${theme.space.xxxxxl} * 37.5)`,
    margin: '0 auto',
    padding: `0 ${theme.space.xxl}`,
    boxSizing: 'border-box',
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.xl,
  },
  brand: {},
  tabsBrand: {
    gridColumn: 1,
    justifySelf: 'start',
  },
  linksBrand: {
    color: theme.color.text.primary,
    // A brand is usually a link home; it should not look like one.
    '& a': { color: 'inherit', textDecoration: 'none' },
  },
  end: {},
  tabsEnd: {
    gridColumn: 3,
    justifySelf: 'end',
  },
  nav: {},
  tabsNav: {
    gridColumn: 2,
    position: 'relative',
    zIndex: theme.zIndex.header,
    marginTop: '15px', // optical baseline tweak — geometry
  },
  linksNav: {
    marginRight: 'auto',
  },
  list: {
    display: 'flex',
    alignItems: 'center',
  },
  tabsList: {
    justifyContent: 'center',
    gap: theme.space.xxl,
  },
  linksList: {
    flexWrap: 'wrap',
    gap: theme.space.lg,
  },
  // Keyboard focus, in both variants.
  item: {
    ...theme.recipe.focusRing,
    outlineOffset: '3px',
    '&:focus-visible': { outlineColor: theme.color.border.focus },
  },
  tabsItem: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.md,
    color: theme.color.text.primary,
    textDecoration: 'none',
    fontSize: '0.80rem', // nav-specific size; not on the global fontSize scale
    cursor: 'pointer',
    userSelect: 'none',
    '-webkit-user-select': 'none',
    marginTop: '6px', // optical baseline tweak — geometry
    paddingBottom: '4px', // optical baseline tweak — geometry
    borderBottomStyle: 'solid',
    borderBottomWidth: '2px',
    borderBottomColor: 'transparent',
    transitionProperty: 'color, border-bottom-color',
    transitionDuration: '0.1s',
    transitionTimingFunction: 'ease-in',
    '&:hover': {
      transitionDuration: '0s',
      color: applyTransparency(theme.color.text.primary, 0.467), // matches old '#11111177'
    },
    '&$active': {
      color: theme.color.text.primary,
      borderBottomColor: theme.color.text.primary,
    },
  },
  // Inline, not flex: the label sits on the link's own line box, as running
  // text does, so the row's height and baseline match a plain text link.
  linksItem: {
    color: theme.color.text.secondary,
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    '& > * + *': { marginLeft: theme.space.sm },
    '&:hover': { color: theme.color.text.primary },
    '&$active': { color: theme.color.brand.default },
  },
  linksLabel: {
    fontSize: theme.fontSize.md,
  },
  active: {},
  // The positioning context for the badge. Wraps the icon alone, so the badge
  // lands on the ICON's corner rather than the nav item's — which, with the
  // label inside the item, would put it past the end of the text.
  iconWrap: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    verticalAlign: 'middle',
  },
}));
