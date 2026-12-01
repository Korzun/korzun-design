import { createUseStyles, type Theme } from '../../theme/index.js';
import { type ProgressCircleTone, toneColour } from '../progress-circle/style.js';

// Literals, each with its reason:
// - `100%` fill and track widths: the track spans the row beside its label and
//   the fill's width is set inline from the value (the one dynamic value);
// - `0` min-width: lets the track shrink inside a narrow flex row;
// - `hidden` overflow and `inherit` radius: the fill is clipped to, and takes,
//   the track's corner.
// Corners follow surface depth like a field: md with no surface and in a card,
// lg on the page, sm two levels in.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {},
  track: {
    flex: '1 1 auto',
    minWidth: 0,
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
