import { createUseStyles, type Theme } from '../../theme/index.js';
import type { ChipTone } from '../chip/index.js';

// Literals, each with its reason (the connector follows Aviary's RendersTimeline and
// Bookplate's lineage row: a dot, a 2px line down to the next dot):
// - `0.625em` dot and `1.25em` icon node: they track the title's text size, as
//   Checkbox's box does; the dot is the lineage row's 10px at a 16px font;
// - `1.25em` rail: wide enough for the icon node; the main line runs down its
//   centre, `0.625em` in from the item's edge;
// - `lineHeight.body` em node cell height: one title line tall, so the dot or
//   icon centres on the title's first line however long the item grows;
// - `2px` connector width, as in the lineage row, centred in the rail with
//   `50%` and a `-1px` margin (half its width);
// - `calc(...)` connector ends: it starts `space.xs` under this node and stops
//   `space.xs` above the next one, whose node sits half a cell below the item's
//   edge, so the line reaches the next node at any item height;
// - the branch elbow follows Bookplate's lineage merge row: a 2px line that leaves
//   the main line and turns, on a `radius.md` curve, into the branch's dot. It
//   starts `space.md` above its branch (the gap the branch list leaves) and its
//   horizontal stroke centres on the dot (`+ 1px`, half the stroke), stopping
//   `space.xs` short of the dot as the main line does;
// - `overflowWrap: anywhere` lets a long unbroken
//   word (a hash, a URL) wrap instead of widening the page at phone width.
// The connector is decorative: `border.default` is about 1.3:1 on the page, far below
// the 3:1 a meaningful graphic needs. It carries no information (the order is the list's)
// and the whole rail is `aria-hidden`; do not lean on it to say anything.
// The dot is a circle (`radius.circle`): a glyph smaller than a line of text,
// so it does not follow surface depth.

const nodeCell = (theme: Theme) => `${theme.lineHeight.body}em`;

// Where a line leaves a node: `space.xs` under the node, which centres in its cell.
const nodeGap = (theme: Theme) =>
  `calc(${nodeCell(theme)} / 2 + var(--timeline-node) / 2 + ${theme.space.xs})`;

const line = (theme: Theme) => ({
  position: 'absolute',
  left: '50%',
  marginLeft: '-1px',
  width: '2px',
  backgroundColor: theme.color.border.default,
});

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
    position: 'relative',
    paddingBottom: theme.space.xxl,
    '&$last': { paddingBottom: 0 },
  },
  branch: {
    '--timeline-node': '0.625em',
  },
  // After `item` and `branch`, so an icon entry's node size wins.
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
  // To the next item, past this item's branches.
  connector: {
    ...line(theme),
    left: '0.625em',
    top: nodeGap(theme),
    bottom: `calc((var(--timeline-node) - ${nodeCell(theme)}) / 2 + ${theme.space.xs})`,
  },
  // The last item's line down to its branches.
  stem: {
    ...line(theme),
    top: nodeGap(theme),
    bottom: 0,
  },
  branches: {
    margin: 0,
    marginTop: theme.space.md,
    padding: 0,
    listStyle: 'none',
  },
  elbow: {
    position: 'absolute',
    boxSizing: 'border-box',
    left: '50%',
    marginLeft: '-1px',
    top: `calc(-1 * ${theme.space.md})`,
    height: `calc(${theme.space.md} + ${nodeCell(theme)} / 2 + 1px)`,
    width: `calc(1.25em + ${theme.space.md} - var(--timeline-node) / 2 - ${theme.space.xs} + 1px)`,
    borderLeft: `2px solid ${theme.color.border.default}`,
    borderBottom: `2px solid ${theme.color.border.default}`,
    borderBottomLeftRadius: theme.radius.md,
  },
  // The last item's line on past a branch to the next one.
  through: {
    ...line(theme),
    top: `calc(-1 * ${theme.space.md})`,
    bottom: 0,
  },
  content: {
    flex: 1,
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
  last: {},
  ...toneRules(theme),
}));
