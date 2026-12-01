import { createUseStyles, type Theme } from '../../theme/index.js';

/** The body padding to cancel, or null to stay inside the container; and whether
 * a bare line drops the reserved label height (`compact`). */
type StyleProps = { bleed: string | null; compact: boolean };

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    // Bleed: cancel the Card or Modal body padding so the rule meets the box edges.
    marginLeft: ({ bleed }: StyleProps) => (bleed ? `-${bleed}` : 0),
    marginRight: ({ bleed }: StyleProps) => (bleed ? `-${bleed}` : 0),
    display: 'flex',
    alignItems: 'center',
    // Reserve the label's line height so the divider takes the same vertical space
    // with or without a label; a compact bare line takes only its own 1px.
    minHeight: ({ compact }: StyleProps) =>
      compact ? 0 : `calc(${theme.fontSize.md} * ${theme.lineHeight.body})`,
  },
  line: {
    // Grows by default (fills a side / the whole width when there's no content).
    flexGrow: 1,
    height: '1px',
    backgroundColor: theme.color.border.strong,
  },
  // A line segment that hugs an edge: a short fixed stub instead of growing, so
  // content pinned to that side pokes past it toward the border.
  stub: {
    flexGrow: 0,
    flexShrink: 0,
    width: theme.space.md,
  },
  // Wraps the content at a position (label and/or actions). Padding separates it
  // from the flanking lines; the gap spaces stacked label + actions.
  group: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.space.md,
    padding: `0 ${theme.space.md}`,
    flexShrink: 0,
  },
  label: {
    // Same colour as the toggle helper text, a step larger so it reads as a heading.
    fontSize: theme.fontSize.md,
    lineHeight: theme.lineHeight.body,
    color: theme.color.text.faint,
    whiteSpace: 'nowrap',
  },
  actions: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.space.md,
  },
}));
