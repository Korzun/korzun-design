import { createUseStyles, type Theme } from '../../theme/index.js';

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    ...theme.recipe.modal.dialog,
    // The recipe scrolls a hand-made dialog as a whole; here only the body scrolls.
    overflowY: 'hidden',
  },
  dialog: {
    display: 'flex',
    flexDirection: 'column',
    // The column is as tall as the dialog's cap allows, so the body can shrink.
    maxHeight: 'inherit',
    backgroundColor: theme.color.bg.card,
  },
  header: {
    ...theme.recipe.modal.header,
    flexShrink: 0,
  },
  body: {
    paddingLeft: theme.space.xxl,
    paddingRight: theme.space.xxl,
    paddingBottom: theme.space.xxxxl,
    color: theme.color.text.secondary,
    overflowY: 'auto',
    minHeight: 0,
  },
  footer: {
    ...theme.recipe.modal.footer,
    flexShrink: 0,
  },
}));
