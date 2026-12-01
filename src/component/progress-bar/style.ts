import { createUseStyles, type Theme } from '../../theme/index.js';
import { type ProgressCircleTone, toneColour } from '../progress-circle/style.js';

// Literals, each with its reason:
// - `1 1 auto` flex and `stretch` self-alignment on the root: the bar fills the
//   rest of a row beside a label, and the width of a column aligned to start,
//   instead of collapsing to its content (the track has no width of its own);
// - `100%` fill height, and the fill's width set inline from the value (one
//   of the few sanctioned dynamic values);
// - `* 2` on the track's min-width: a floor of two `space.xxxxxl`, so in a row
//   too narrow to grow into, the track still shows next to its label;
// - `hidden` overflow and `inherit` radius: the fill is clipped to, and takes,
//   the track's corner.
// Corners follow surface depth like a field: md with no surface and in a card,
// lg on the page, sm two levels in.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: { flex: '1 1 auto', alignSelf: 'stretch' },
  track: {
    flex: '1 1 auto',
    minWidth: `calc(${theme.space.xxxxxl} * 2)`,
    height: theme.space.md,
    overflow: 'hidden',
    backgroundColor: theme.color.border.light,
    borderRadius: theme.radius.md,
  },
  // Digits keep their width, so the label does not jitter as the value counts up.
  label: { fontVariantNumeric: 'tabular-nums', flexShrink: 0 },
  depth0: { borderRadius: theme.radius.lg },
  depth1: {},
  depth2: { borderRadius: theme.radius.sm },
  fill: {
    height: '100%',
    borderRadius: 'inherit',
    transition: `width ${theme.transition.medium}`,
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  },
  ...(Object.fromEntries(
    Object.entries(toneColour(theme)).map(([tone, colour]) => [
      `tone-${tone}`,
      { backgroundColor: colour },
    ])
  ) as Record<`tone-${ProgressCircleTone}`, object>),
}));
