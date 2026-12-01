// Internal, not exported from any barrel. The dropdown and option styles of
// Select and Combobox, so a list reads the same in both. Select spreads the
// rules into its own sheet; Combobox uses them through `useStyle`.
import { createUseStyles, type Theme } from '../theme/index.js';

/** The rules, with their empty modifier classes, for a sheet that spreads them in. */
export const listboxRules = (theme: Theme) => ({
  dropdown: {
    border: `1px solid ${theme.color.border.strong}`,
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.bg.card,
    // The list matches Menu's: the flat `cardStack` shadow, a 4px inset pad,
    // 4px-rounded items with a small gap, 14px text and the `bg.hover` scrim.
    boxShadow: theme.shadow.cardStack,
    overflow: 'hidden',
  },
  optionList: {
    listStyle: 'none',
    margin: 0,
    padding: theme.space.xs,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space.xxs,
    // The default cap; Combobox's `maxHeight` overrides it inline.
    maxHeight: '12.5rem',
    overflowY: 'auto',
  },
  option: {
    fontFamily: theme.fontFamily.body,
    fontSize: theme.fontSize.md,
    // Menu's item padding, optical 1px included (see menu/style.ts).
    padding: `${theme.space.md} calc(${theme.space.lg} + 1px) calc(${theme.space.md} + 1px)`,
    borderRadius: theme.radius.sm,
    flexShrink: 0,
    cursor: 'pointer',
    color: theme.color.text.primary,
    '&:hover': { backgroundColor: theme.color.bg.hover },
    '&$highlighted': { backgroundColor: theme.color.brand.light },
    '&$selected': { fontWeight: theme.fontWeight.semibold },
    '&$optionDisabled': {
      color: theme.color.text.faint,
      // Faint like the label (disabled text is exempt from contrast); an enabled
      // option's description is text.secondary.
      '& $optionDescription': { color: theme.color.text.faint },
      cursor: 'not-allowed',
      '&:hover': { backgroundColor: 'transparent' },
    },
    '&$emptyOption': {
      color: theme.color.text.faint,
      fontStyle: 'italic',
      cursor: 'default',
      '&:hover': { backgroundColor: 'transparent' },
    },
  },
  optionDescription: {
    marginTop: theme.space.xxs,
    fontSize: theme.fontSize.sm,
    fontWeight: 400,
    color: theme.color.text.secondary,
    whiteSpace: 'normal',
  },
  // Bold, no box: it reads at every size and in both modes.
  matchHighlight: {
    fontWeight: theme.fontWeight.bold,
  },
  // A run of grouped options (Combobox `group`): the header, then a nested list
  // laid out as the outer one, so the options keep their gap and padding.
  // The header is a small uppercase caption. Its DOM text stays as written, so
  // the group's accessible name is not read letter by letter. It is
  // `text.muted`, not `text.faint`: faint is under 4.5:1 on `bg.card`.
  groupHeader: {
    fontFamily: theme.fontFamily.body,
    fontSize: theme.fontSize.xxs,
    fontWeight: theme.fontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: theme.letterSpacing.caps,
    color: theme.color.text.muted,
    // The option's left padding, so the header lines up with the labels.
    padding: `${theme.space.xs} calc(${theme.space.lg} + 1px) ${theme.space.xxxs}`,
    cursor: 'default',
    userSelect: 'none',
  },
  group: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: theme.space.xxs,
  },
  createOption: {
    color: theme.color.brand.default,
    fontStyle: 'italic',
  },
  // Empty modifier classes, referenced as $name in the compound selectors above
  highlighted: {},
  selected: {},
  emptyOption: {},
  optionDisabled: {},
});

export const useStyle = createUseStyles((theme: Theme) => listboxRules(theme));
