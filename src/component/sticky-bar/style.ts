import { createUseStyles, type Theme } from '../../theme/index.js';
import { PAGE_MAX_WIDTH } from '../../shared/page-width.js';

// Literals, with reasons:
// - 100%: translate by the root's own height, so the closed bar clears the viewport edge
//   whatever its inset and content.
// - 0 / auto: edge pinning and horizontal centring of a fixed box.

export const useStyle = createUseStyles((theme: Theme) => {
  // How far the bar floats above the bottom edge, and the phone's home-indicator inset
  // on top of it (as NavMobile does).
  const inset = `calc(${theme.space.xl} + env(safe-area-inset-bottom))`;

  const depth = (radius: string) => ({ borderRadius: radius });

  return {
    // The root is an invisible, click-through frame of the full footprint (inset
    // included), so its measured height is exactly the room the page must keep clear.
    root: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      margin: '0 auto',
      maxWidth: PAGE_MAX_WIDTH.default,
      zIndex: theme.zIndex.sticky,
      boxSizing: 'border-box',
      // The page's own gutter, so the bar lines up with the column of content.
      padding: `0 ${theme.space.xxl} ${inset}`,
      pointerEvents: 'none',
      transform: 'translateY(0)',
      visibility: 'visible',
      // `visibility` animates as visible until the slide ends, so a closing bar stays
      // drawn while it leaves and is then out of the accessibility tree.
      transition: `transform ${theme.transition.medium}, visibility ${theme.transition.medium}`,
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    },
    closed: {
      transform: 'translateY(100%)',
      visibility: 'hidden',
    },
    // Above the floating NavMobile on phones.
    aboveNav: {
      [theme.breakpoint.mobile]: {
        paddingBottom: `calc(${theme.layout.navHeightMobile} + env(safe-area-inset-bottom))`,
      },
    },
    wide: { maxWidth: PAGE_MAX_WIDTH.wide },
    full: { maxWidth: 'none' },
    box: {
      ...theme.recipe.glass,
      boxSizing: 'border-box',
      padding: theme.space.md,
      pointerEvents: 'auto',
    },
    depth0: depth(theme.radius.lg),
    depth1: depth(theme.radius.md),
    depth2: depth(theme.radius.sm),
  };
});
