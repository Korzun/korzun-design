import { createUseStyles, Theme } from '../../theme/index.js';

/** Width and height of a `prefix` icon, in px: the same size as the action's icon. */
export const PREFIX_SIZE = 20;

/** Input padding that clears a prefix icon sitting `inset` from the field's left edge. */
const clearPrefix = (theme: Theme, inset: string) =>
  `calc(${inset} + ${PREFIX_SIZE}px + ${theme.space.sm})`;

// Literals: message `width: 0` with `minWidth: 100%` makes it as wide as the field
// without adding its text to an inline field's shrink-to-fit width; `opacity: 0.5`
// greys a disabled field's label and control, as Select does, but not its
// message (opacity cannot be undone on a child, so it is not set on the root); `width: 100%` is fullWidth; the
// input's `minWidth: 0` lets it shrink in a narrow row.

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    overflow: 'hidden',
    borderRadius: theme.radius.md,
    '&$horizontal': {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'start',
      gap: theme.space.md,
      backgroundColor: theme.color.bg.cardHeader,
      '& $label': {
        marginTop: theme.space.md,
        marginLeft: theme.space.sm,
        minWidth: '6rem',
        textAlign: 'left',
      },
      '& $input': { flexGrow: 1 },
    },
    '&$vertical': {
      display: 'flex',
      flexDirection: 'column',
      gap: theme.space.xs,
      backgroundColor: theme.color.bg.cardHeader,
      '& $label': {
        marginTop: theme.space.xs,
        marginLeft: theme.space.md,
      },
      '& $input': { flexGrow: 1 },
    },
    '&$inline': {
      display: 'inline-flex',
      alignItems: 'baseline',
      gap: theme.space.md,
    },
  },
  label: {
    ...theme.recipe.label,
    // Text-grade red: the recipe's `danger.default` is about 2.8:1 on the shaded row.
    '&$danger': { color: theme.color.text.danger },
  },
  inputContainer: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    minWidth: 0,
  },
  // The field itself: the positioning box of the prefix, action and counter, so
  // the message below it cannot move them.
  control: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  message: {
    // Empty (no message) it stays rendered, so it remains a live region, but takes no room.
    '&:empty': { padding: 0, height: 0, overflow: 'hidden' },
    width: 0,
    minWidth: '100%',
    boxSizing: 'border-box',
    padding: `${theme.space.xs} ${theme.space.md}`,
    fontSize: theme.fontSize.xs,
    lineHeight: theme.lineHeight.body,
    color: theme.color.text.secondary,
    overflowWrap: 'anywhere',
  },
  error: {
    // Text-grade red (`text.danger`, 4.5:1 on every surface): `danger.default` is ~2.8:1 on the shaded row at this size.
    color: theme.color.text.danger,
  },
  input: {
    ...theme.recipe.input,
    // Shared single-line control height so inputs/select/chips line up on one row.
    height: theme.layout.controlHeight,
    flexGrow: 1,
    // Shrinks with its row: a native input is otherwise as wide as its `size`,
    // which overflows a phone-width row.
    minWidth: 0,
    zIndex: theme.zIndex.base,
    '&$isAction': { paddingRight: theme.space.xxxxxl },
    '&$isPrefix': { paddingLeft: clearPrefix(theme, theme.space.md) },
  },
  // Drawn over the input's left padding (after it in the DOM, so on top);
  // clicks pass through to the field.
  prefix: {
    position: 'absolute',
    left: theme.space.md,
    top: '50%',
    transform: 'translateY(-50%)',
    display: 'flex',
    color: theme.color.text.muted,
    pointerEvents: 'none',
    zIndex: theme.zIndex.base,
  },
  action: {
    paddingBottom: '2px',
    paddingTop: '6px',
    position: 'absolute',
    right: theme.space.md,
    zIndex: theme.zIndex.base,
  },
  counter: {
    flexShrink: 0,
    fontSize: theme.fontSize.xxs,
    color: theme.color.text.faint,
    padding: `0 ${theme.space.sm}`,
    lineHeight: theme.lineHeight.tight,
    userSelect: 'none',
    zIndex: theme.zIndex.base,
  },
  counterDanger: {
    color: theme.color.danger.default,
  },
  danger: {},
  fullWidth: {
    width: '100%',
    // Block-level, so the row spans its container.
    '&$inline': { display: 'flex' },
  },
  disabled: {
    // The label and the field fade; the error or help message stays at full
    // strength, since a disabled field can still carry one that must be read.
    '& $label, & $control': { opacity: 0.5 },
    // The shaded row faded with the whole root before; keep that half-tint.
    '&&$horizontal, &&$vertical': {
      backgroundColor: `color-mix(in srgb, ${theme.color.bg.cardHeader} 50%, transparent)`,
    },
    '& $input': { cursor: 'not-allowed' },
  },
  horizontal: {},
  vertical: {},
  inline: {},
  isAction: {},
  isPrefix: {},
  // Corners follow surface depth: the shaded row and the field inside it are
  // flush, so both take the depth radius (md, the default, is depth 1).
  // On the page (lg) the corner curve is twice as deep, so the text and the
  // label move in to clear it: the 16px inset a Button keeps at the same radius.
  depth0: {
    '&, & $input': { borderRadius: theme.radius.lg },
    '&& $input': { paddingLeft: theme.space.xxl, paddingRight: theme.space.xxl },
    '&& $input$isAction': { paddingRight: theme.space.xxxxxl },
    '&& $input$isPrefix': { paddingLeft: clearPrefix(theme, theme.space.xl) },
    '& $prefix': { left: theme.space.xl },
    '&& $label': { marginLeft: theme.space.xxl },
    '& $action': { right: theme.space.xl },
    '& $message': { paddingLeft: theme.space.xxl, paddingRight: theme.space.xxl },
  },
  depth1: {},
  depth2: { '&, & $input': { borderRadius: theme.radius.sm } },
}));
