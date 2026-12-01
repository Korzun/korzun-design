import { touchHitArea } from '../../shared/copy-button-style.js';
import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `1px` inset ring on the boxed value on a page only (both schemes): the box
//   is barely distinct from `bg.page` (CodeBlock rings dark mode only);
// - the 44px phone tap target comes from the shared copy button's `touchHitArea`;
// - `1.5` line height of the value, as `recipe.codeBlock`;
// - `anywhere`, `pre-wrap`: a long value wraps inside the box instead of
//   widening the page;
// - `0` reset values;
// - `nowrap`, `hidden`, `ellipsis`, `rtl`, `left`: the inline value's one line,
//   its ellipsis and start truncation;
// - `1 / -1`, `1`, `2`, `3`, `subgrid`, `end`, `max-content`: grid lines,
//   tracks, and the actions' alignment and width in a CopyFieldList;
// - `0 1 auto`, `1 1 auto`: the inline label shrinks after the value, and a
//   stacked prefixed box grows to fill its row.
// The value box draws a text surface, so it sets font family, size and text
// colour from the theme tokens, which the skill normally leaves to `Text`.
export const useStyle = createUseStyles((theme: Theme) => ({
  // Copy's visually hidden status region is absolutely positioned inside the root.
  root: { position: 'relative', minWidth: 0 },
  // Inline: one row that never wraps, on a phone too. The value shrinks first.
  inlineRoot: { flexWrap: 'nowrap', alignItems: 'center' },
  // The value is plain mono text; `box` adds the filled box.
  value: {
    margin: 0,
    boxSizing: 'border-box',
    minWidth: 0,
    color: theme.color.text.primary,
    fontFamily: theme.fontFamily.mono,
    fontSize: theme.fontSize.md,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
  box: {
    padding: `${theme.space.md} ${theme.space.lg}`,
    backgroundColor: theme.color.bg.cardHeader,
  },
  // `flex: 1 1 0` lets the value shrink, so the row never wraps.
  inlineValue: {
    flex: '1 1 0',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    overflowWrap: 'normal',
  },
  // The label shrinks only once the value (basis 0) has, ending in an ellipsis.
  inlineLabel: {
    flex: '0 1 auto',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // The ellipsis then sits at the left; the bdi keeps the text's own order.
  truncateStart: { direction: 'rtl', textAlign: 'left' },
  multiline: { whiteSpace: 'pre-wrap' },
  // The prefix icon and the value side by side.
  valueRow: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.space.sm,
    minWidth: 0,
  },
  inlineValueRow: { flex: '1 1 0' },
  // Stacked with a prefix: the box fills the rest of the row, not its text's width.
  stackedPrefixValue: { flex: '1 1 auto', minWidth: 0 },
  prefix: { display: 'flex', flexShrink: 0, color: theme.color.text.faint },
  // Corners follow the depth the field sits at (lg, md, sm).
  depth0: { borderRadius: theme.radius.lg },
  depth1: { borderRadius: theme.radius.md },
  depth2: { borderRadius: theme.radius.sm },
  // A hairline ring directly on a page, in both schemes: `bg.cardHeader` is
  // 1.01:1 on the dark page and barely distinct on the light one.
  pageEdge: { boxShadow: `inset 0 0 0 1px ${theme.color.border.default}` },
  // Show and Download: the 44px phone hit area, as Copy has.
  action: touchHitArea(theme),
  // Inside a CopyFieldList: every field spans the list's columns; an inline one
  // joins them through subgrid (label, value, actions) and a stacked one stays
  // a block across all of them. `&&` beats Space's own `display: flex`.
  inList: { gridColumn: '1 / -1' },
  // Without subgrid support the row goes back to Space's flex row: label, value, actions.
  inListInline: {
    '&&': {
      display: 'grid',
      gridTemplateColumns: 'subgrid',
      '@supports not (grid-template-columns: subgrid)': { display: 'flex' },
    },
  },
  listLabel: { gridColumn: 1 },
  listValue: { gridColumn: 2 },
  // `end`: a row with one button lines it up with the last button of a wider row.
  // `max-content`: the buttons never squeeze into the label's column.
  listActions: { gridColumn: 3, justifySelf: 'end', minWidth: 'max-content' },
}));
