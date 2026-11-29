import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `1px` inset ring on the value box in dark mode on a page only:
//   `bg.cardHeader` is 1.01:1 on `bg.page`, as CodeBlock;
// - `44px` tap target on a phone, an invisible `::after` so the look stays, as
//   CodeBlock's Copy button (which this field reuses for Copy);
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
  pageEdge: {
    boxShadow:
      theme.colorScheme === 'dark' ? `inset 0 0 0 1px ${theme.color.border.default}` : 'none',
  },
  action: {
    [theme.breakpoint.mobile]: {
      position: 'relative',
      '&::after': {
        content: '""',
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: 'max(100%, 44px)',
        height: 'max(100%, 44px)',
        transform: 'translate(-50%, -50%)',
      },
    },
  },
}));
