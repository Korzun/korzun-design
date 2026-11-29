import { createUseStyles, type Theme } from '../../theme/index.js';

// No literals: spacing is a token.
export const useStyle = createUseStyles((theme: Theme) => ({
  icon: {
    height: '24px',
    display: 'inline',
    paddingRight: theme.space.md,
    '& svg': { position: 'relative', top: '5px' },
  },
  // Body and the phrase field stack with a gap.
  formBody: { display: 'flex', flexDirection: 'column', gap: theme.space.lg },
  iconDanger: {
    color: theme.color.danger.default,
  },
}));
