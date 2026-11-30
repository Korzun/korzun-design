import { createUseStyles, type Theme } from '../../theme/index.js';
import type { ChipTone } from '../chip/index.js';

// Literals, each with its reason (the connector follows Aviary's RendersTimeline and
// Bookplate's lineage row: a dot, a 2px line down to the next dot):
// - `0.625em` dot and `1.25em` icon node: they track the title's text size, as
//   Checkbox's box does; the dot is the lineage row's 10px at a 16px font;
// - `lineHeight.body` em node cell height: one title line tall, so the dot or
//   icon centres on the title's first line however long the item grows;
// - `2px` connector width, as in the lineage row, centred in the rail with
//   `50%` and a `-1px` margin (half its width);
// - `calc(...)` connector ends: it starts `space.xs` under this node and stops
//   `space.xs` above the next one, whose node sits half a cell below the item's
//   edge, so the line reaches the next node at any item height;
// - `overflowWrap: anywhere` lets a long unbroken
//   word (a hash, a URL) wrap instead of widening the page at phone width.
// The connector is decorative: `border.default` is about 1.3:1 on the page, far below
// the 3:1 a meaningful graphic needs. It carries no information (the order is the list's)
// and the whole rail is `aria-hidden`; do not lean on it to say anything.
// The dot is a circle (`radius.circle`): a glyph smaller than a line of text,
// so it does not follow surface depth.

const nodeCell = (theme: Theme) => `${theme.lineHeight.body}em`;

const toneRules = (theme: Theme) =>
  Object.fromEntries(
    (Object.keys(theme.color.chip) as ChipTone[]).map((tone) => [
      `tone-${tone}`,
      { color: theme.color.chip[tone].text },
    ])
  ) as Record<`tone-${ChipTone}`, object>;

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {},
  item: {
    '--timeline-node': '0.625em',
  },
  iconItem: {
    '--timeline-node': '1.25em',
  },
  rail: {
    position: 'relative',
    flexShrink: 0,
    width: '1.25em',
  },
  node: {
    height: nodeCell(theme),
  },
  dot: {
    width: '0.625em',
    height: '0.625em',
    borderRadius: theme.radius.circle,
    backgroundColor: 'currentColor',
  },
  icon: {
    width: '1.25em',
    height: '1.25em',
  },
  connector: {
    position: 'absolute',
    left: '50%',
    marginLeft: '-1px',
    width: '2px',
    top: `calc(${nodeCell(theme)} / 2 + var(--timeline-node) / 2 + ${theme.space.xs})`,
    bottom: `calc((var(--timeline-node) - ${nodeCell(theme)}) / 2 + ${theme.space.xs})`,
    backgroundColor: theme.color.border.default,
  },
  content: {
    flex: 1,
    paddingBottom: theme.space.xxl,
    overflowWrap: 'anywhere',
    '&$last': { paddingBottom: 0 },
  },
  last: {},
  ...toneRules(theme),
}));
