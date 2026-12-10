import { createUseStyles, type Theme } from '../../theme/index.js';

// No literal lengths, colours or durations. `isolation` and `image-rendering`
// are keywords, not values a token could carry.

export const useStyle = createUseStyles((theme: Theme) => ({
  // Its own stacking context, so the canvas at `zIndex.behind` stays inside the
  // box (above whatever is painted under it, such as the body's background) and
  // the children paint over it without needing a position of their own.
  root: {
    position: 'relative',
    isolation: 'isolate',
  },
  canvas: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    zIndex: theme.zIndex.behind,
    // The canvas matches the screen's pixels (up to 2x); `pixelated` keeps cells
    // crisp blocks if the browser scales it between resizes.
    imageRendering: 'pixelated',
    pointerEvents: 'none',
    // Shown while the first frame is drawn, and where no canvas is available.
    backgroundColor: theme.color.bg.page,
  },
  fixed: {
    position: 'fixed',
  },
}));
