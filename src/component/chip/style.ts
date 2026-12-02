import { createUseStyles, type Theme } from '../../theme/index.js';
import { applyTransparency } from '../../utils.js';

export type ChipTone = keyof Theme['color']['chip'];

// Literals that stay in this file, each for its reason:
//   '1.5rem'           — the remove button's touch target on a coarse pointer (24px, the WCAG
//                        2.5.8 minimum), drawn as an invisible overlay so the chip does not grow
//   '(pointer: coarse)' — gates that overlay to touch devices
//   '50%' / 'translateY(-50%)' — centres the overlay on the icon
//   '1px'              — the xs tag's vertical padding, a hairline under the smallest space step
//   'uppercase'        — the xs tag's text-transform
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
          // A rule of its own: a browser without :has() drops the whole selector
          // list, and the plain chip above must keep its hover.
          '&:has($label$clickable:hover)': {
            background: applyTransparency(chip.text, 0.15),
            borderColor: applyTransparency(chip.text, 0.4),
          },
        },
      ];
    })
  ) as Record<`tone-${ChipTone}`, object>;

export const useStyle = createUseStyles((theme: Theme) => ({
  // An inline box of its own, never an inline span: a span's content flows with the
  // line around it, so a block-level child (a `Space`, a `div`) broke the chip across
  // lines. `normal` line height keeps the md chip's height wherever it sits, the same
  // as the text-only chip had in a flex row.
  root: {
    display: 'inline-block',
    lineHeight: 'normal',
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
  // A tag: the smallest chip, for a kind or status label that leads a row (a
  // Combobox option's tag). Small bold caps with no visible border, so it reads as
  // a label rather than a control; the border stays transparent so the box keeps
  // the same size as a bordered chip. It keeps `radius.sm` at every surface depth
  // (a larger radius on a ~13px tag makes a pill), so Chip skips the depth class for it.
  xs: {
    padding: `1px ${theme.space.sm}`,
    borderRadius: theme.radius.sm,
    fontSize: theme.fontSize.xxs,
    fontWeight: theme.fontWeight.bold,
    lineHeight: theme.lineHeight.tight,
    letterSpacing: theme.letterSpacing.caps,
    textTransform: 'uppercase',
    ...Object.fromEntries(
      (Object.keys(theme.color.chip) as ChipTone[]).flatMap((tone) => [
        [`&$tone-${tone}`, { borderColor: 'transparent' }],
        // The tone's hover rules (see `toneRules`) tint the border; a tag has none, so
        // these out-rank them with the extra `xs` class.
        [`&$tone-${tone}$clickable:hover`, { borderColor: 'transparent' }],
        [`&$tone-${tone}:has($label$clickable:hover)`, { borderColor: 'transparent' }],
      ])
    ),
  },
  // On a plain chip the root; on a removable one only the label, so the pointer,
  // hover highlight and focus ring never cover the ×. (The root still deepens
  // its tone while the label is hovered: see `toneRules`.)
  clickable: {
    cursor: 'pointer',
    ...theme.recipe.focusRing,
    '&:focus-visible': {
      outlineColor: theme.color.border.focus,
    },
  },
  // A link chip (`to` or `href`): an <a> with the chip look, never the browser's
  // link underline or colour. The tone colour comes from the root, so a link label
  // inside a removable chip inherits it.
  link: {
    textDecoration: 'none',
    '&$label': { color: 'inherit' },
  },
  // A removable chip: one non-wrapping flex row of the label and the ×, so the ×
  // stays on the label's line whatever the label holds. The chip's baseline is the
  // label's first line, so it sits in text like a plain chip.
  removable: {
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: theme.space.xxs,
    maxWidth: '100%',
  },
  // The label of a removable chip: a flex item, so a block container, and any
  // children (text, a `Space`, an icon) lay out inside it as they would in a plain chip.
  // Padding and an equal negative margin give the focus ring room around the text
  // without moving the label.
  label: {
    minWidth: 0,
    borderRadius: theme.radius.sm,
    padding: `0 ${theme.space.xxs}`,
    margin: `0 -${theme.space.xxs}`,
  },
  remove: {
    position: 'relative',
    display: 'inline-flex',
    flexShrink: 0,
    alignItems: 'center',
    // Negative block margins: the × (taller than an sm or xs line) is centred on the
    // label without ever making the chip taller than a plain one. The chip's gap
    // spaces it from the label.
    margin: '-1em 0',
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
        // 24x24px (WCAG 2.5.8), starting at the × and growing only right, into the
        // chip's padding and edge, so it never covers a clickable label beside it.
        top: '50%',
        left: 0,
        width: '1.5rem',
        height: '1.5rem',
        transform: 'translateY(-50%)',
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
