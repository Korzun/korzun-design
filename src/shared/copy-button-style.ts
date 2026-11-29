// Internal, not exported from any barrel. Shared by CodeBlock (its Copy button)
// and CopyField (its Copy button, and the hit area of its Show and Download
// buttons).
import { createUseStyles, type Theme } from '../theme/index.js';

// Literals: `44px` (the phone tap target); `1`, `50%`, `inset(50%)`, `nowrap`
// are the visually hidden status region's clip rules.

/**
 * Grows a small button's hit area to 44px on a phone with an invisible
 * `::after`, so the look stays as it is.
 */
export const touchHitArea = (theme: Theme) => ({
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
});

export const useStyle = createUseStyles((theme: Theme) => ({
  // A 32px text button: on a phone its hit area grows to 44px.
  copy: touchHitArea(theme),
  status: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
  },
}));
