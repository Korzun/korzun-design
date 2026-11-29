import { createUseStyles, type Theme } from '../../theme/index.js';
import { applyTransparency } from '../../utils.js';

export type ChipTone = keyof Theme['color']['chip'];

// Literals that stay in this file, each for its reason:
//   '2.75rem'          — the remove button's touch target on a coarse pointer (44px, the
//                        usual minimum), drawn as an invisible overlay so the chip does not grow
//   '(pointer: coarse)' — gates that overlay to touch devices
//   '50%' / 'translate(-50%, -50%)' — centres the overlay on the icon
//   '0.5' / 1          — the remove icon's resting and hover opacity
//   '""'               — the overlay's empty content

// One static rule per chip token, so a tone is a class swap rather than a
// dynamic (per-instance) style sheet. Hover deepens the tone's own colour: for
// `subject` in light mode this reproduces the old hard-coded amber exactly.
const toneRules = (theme: Theme) =>
  Object.fromEntries(
    (Object.keys(theme.color.chip) as ChipTone[]).map((tone) => {
      const chip = theme.color.chip[tone];
      return [
        `tone-${tone}`,
        {
          background: chip.bg,
          color: chip.text,
          borderColor: chip.border,
          '&$clickable:hover': {
            background: applyTransparency(chip.text, 0.15),
            borderColor: applyTransparency(chip.text, 0.4),
          },
        },
      ];
    })
  ) as Record<`tone-${ChipTone}`, object>;

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    padding: `${theme.space.xs} ${theme.space.md}`,
    borderRadius: theme.radius.md,
    fontSize: theme.fontSize.sm,
    fontWeight: theme.fontWeight.medium,
    border: '1px solid transparent',
  },
  // Compact variant: minimal vertical padding + tight line height so the chip
  // fits inside a normal text line, keeping fix rows the same height whether or
  // not they contain chips (no row min-height needed).
  sm: {
    padding: `${theme.space.xxxs} ${theme.space.sm}`,
    fontSize: theme.fontSize.xs,
    lineHeight: theme.lineHeight.tight,
  },
  clickable: {
    cursor: 'pointer',
  },
  // Room for a remove button: the label and the × share a line. The tight line
  // height keeps the chip as tall as one with no button.
  removable: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: theme.space.xxs,
    lineHeight: theme.lineHeight.tight,
  },
  remove: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    background: 'none',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    color: 'inherit',
    opacity: 0.5,
    lineHeight: 1,
    touchAction: 'manipulation',
    ...theme.recipe.focusRing,
    '&:hover': {
      opacity: 1,
      color: theme.color.danger.default,
    },
    '&:focus-visible': {
      opacity: 1,
      outlineColor: theme.color.border.focus,
    },
    '& > svg': {
      height: theme.fontSize.sm,
      width: theme.fontSize.sm,
    },
    // A touch hit area: the icon is ~14px, so on a coarse pointer an invisible
    // overlay grows the tappable area without growing the chip.
    '@media (pointer: coarse)': {
      '&::after': {
        content: '""',
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: '2.75rem',
        height: '2.75rem',
        transform: 'translate(-50%, -50%)',
      },
    },
  },
  ...toneRules(theme),
  // Corners follow surface depth: md (the default) in a card, a step rounder
  // on the page, a step squarer inside a row, inset box or popover.
  depth0: { borderRadius: theme.radius.lg },
  depth1: {},
  depth2: { borderRadius: theme.radius.sm },
}));
