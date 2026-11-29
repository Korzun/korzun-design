import { touchHitArea } from '../../shared/copy-button-style.js';
import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `1px` inset ring on the value box on a page only (both schemes): the box
//   is barely distinct from `bg.page` (CodeBlock rings dark mode only);
// - the 44px phone tap target comes from the shared copy button's `touchHitArea`;
// - `1.5` line height of the value, as `recipe.codeBlock`;
// - `anywhere`, `pre-wrap`: a long value wraps inside the box instead of
//   widening the page;
// - `0` reset values.
// The value box draws a text surface, so it sets font family, size and text
// colour from the theme tokens, which the skill normally leaves to `Text`.
export const useStyle = createUseStyles((theme: Theme) => ({
  // Copy's visually hidden status region is absolutely positioned inside the root.
  root: { position: 'relative', minWidth: 0 },
  value: {
    margin: 0,
    boxSizing: 'border-box',
    minWidth: 0,
    padding: `${theme.space.md} ${theme.space.lg}`,
    backgroundColor: theme.color.bg.cardHeader,
    color: theme.color.text.primary,
    fontFamily: theme.fontFamily.mono,
    fontSize: theme.fontSize.md,
    lineHeight: 1.5,
    overflowWrap: 'anywhere',
  },
  multiline: { whiteSpace: 'pre-wrap' },
  // Corners follow the depth the field sits at (lg, md, sm).
  depth0: { borderRadius: theme.radius.lg },
  depth1: { borderRadius: theme.radius.md },
  depth2: { borderRadius: theme.radius.sm },
  // A hairline ring directly on a page, in both schemes: `bg.cardHeader` is
  // 1.01:1 on the dark page and barely distinct on the light one.
  pageEdge: { boxShadow: `inset 0 0 0 1px ${theme.color.border.default}` },
  // Show and Download: the 44px phone hit area, as Copy has.
  action: touchHitArea(theme),
}));
