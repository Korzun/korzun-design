import { createContext, useContext, type PropsWithChildren, type ReactNode } from 'react';

import { useTheme } from '../../theme/index.js';
import type { Theme } from '../../theme/theme.js';

const SurfaceDepthContext = createContext<number | undefined>(undefined);

/** The surface depth above this point: 0 on the page, 1 in a Card or Modal, and so on. `undefined` with no Page, Modal, Card, CardRow, Alert or Surface above it. */
export const useSurfaceDepth = (): number | undefined => useContext(SurfaceDepthContext);

/** Internal. Marks everything inside as sitting at `depth`. */
export const SurfaceDepthProvider = ({ depth, children }: PropsWithChildren<{ depth: number }>) => (
  <SurfaceDepthContext.Provider value={depth}>{children}</SurfaceDepthContext.Provider>
);

/** The corner radius for a depth: 0 is `lg`, 1 is `md`, 2 and deeper are `sm`. */
export const radiusForDepth = (radius: Theme['radius'], depth: number): string =>
  depth <= 0 ? radius.lg : depth === 1 ? radius.md : radius.sm;

/** Clamps a depth to the 0, 1, 2 range used to look up style classes. */
export const depthClass = (depth: number): 0 | 1 | 2 => Math.min(depth, 2) as 0 | 1 | 2;

/**
 * Internal. The style class key for the current depth (`depth0`, `depth1`,
 * `depth2`), or `undefined` with no surface above, where a component keeps its
 * own default corners.
 */
export const useDepthClassKey = (): 'depth0' | 'depth1' | 'depth2' | undefined => {
  const depth = useSurfaceDepth();
  return depth === undefined ? undefined : `depth${depthClass(depth)}`;
};

export interface SurfaceProps {
  /** The hand-made box's contents, not the box itself. They sit one level deeper than the surface around it, so a Button or Select inside takes the next corner radius down. */
  children?: ReactNode;
  /** An absolute depth for the contents instead of one level deeper than the surface around: `0` is page level (corners `lg`), `1` a card, `2` and more a row in a card. Use it for a box that sits on the page whatever is above it, such as a popover-like panel in a nav bar. Unset keeps one level deeper. */
  depth?: number;
}

/**
 * A hand-made box that holds library controls: everything inside sits one
 * level deeper than the surface around it, or at the absolute `depth` you give.
 */
export const Surface = ({ children, depth }: SurfaceProps) => {
  const parent = useSurfaceDepth() ?? 0;
  return <SurfaceDepthProvider depth={depth ?? parent + 1}>{children}</SurfaceDepthProvider>;
};

/** The corner radius that matches the current depth, for a box at the current depth. Call it from the component that draws the box, outside that box's own `Surface`. */
export const useSurfaceRadius = (): string => {
  const theme = useTheme();
  return radiusForDepth(theme.radius, useSurfaceDepth() ?? 0);
};
