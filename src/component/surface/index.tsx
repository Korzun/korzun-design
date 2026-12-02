import { createContext, useContext, useMemo, type PropsWithChildren, type ReactNode } from 'react';

import { useTheme } from '../../theme/index.js';
import type { Theme } from '../../theme/theme.js';

const SurfaceDepthContext = createContext<number | undefined>(undefined);

/** A surface's own corner: its radius, and its inset (border plus padding) from its outer edge to its content. */
type SurfaceCorner = { radius: string; inset: string };

/** `undefined` with no surface above; `null` when the nearest surface does not say where its content sits. */
const SurfaceCornerContext = createContext<SurfaceCorner | null | undefined>(undefined);

/** The surface depth above this point: 0 on the page, 1 in a Card or Modal, and so on. `undefined` with no Page, Modal, Card, CardRow, Alert or Surface above it. */
export const useSurfaceDepth = (): number | undefined => useContext(SurfaceDepthContext);

/**
 * Internal. Marks everything inside as sitting at `depth`. A surface that draws
 * a box around the contents also passes its own `cornerRadius` and `cornerInset`
 * (border plus padding), for `useCornerRadius`; without them the contents see a
 * surface with no known corner, so an outer surface's corner never leaks through.
 */
export const SurfaceDepthProvider = ({
  depth,
  cornerRadius,
  cornerInset,
  children,
}: PropsWithChildren<{ depth: number; cornerRadius?: string; cornerInset?: string }>) => {
  const corner = useMemo(
    () =>
      cornerRadius !== undefined && cornerInset !== undefined
        ? { radius: cornerRadius, inset: cornerInset }
        : null,
    [cornerRadius, cornerInset]
  );
  return (
    <SurfaceDepthContext.Provider value={depth}>
      <SurfaceCornerContext.Provider value={corner}>{children}</SurfaceCornerContext.Provider>
    </SurfaceDepthContext.Provider>
  );
};

const PX = /^(\d+(?:\.\d+)?)px$/;

/** Internal. Adds CSS lengths: a plain px sum when every part is px (`'7px'`), else a `calc()`. */
export const sumLengths = (...parts: string[]): string => {
  const px = parts.map((part) => PX.exec(part));
  if (px.every((match) => match !== null)) {
    return `${px.reduce((total, match) => total + Number(match![1]), 0)}px`;
  }
  return `calc(${parts.join(' + ')})`;
};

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

/** The corner radius that matches the current depth, for a box at the current depth. Call it from the component that draws the box, outside that box's own `Surface`. For content in a surface's corner, use `useCornerRadius()`. */
export const useSurfaceRadius = (): string => {
  const theme = useTheme();
  return radiusForDepth(theme.radius, useSurfaceDepth() ?? 0);
};

/**
 * The radius for content that sits in the corner of the surface around it,
 * against its padding on both sides of the corner (a cover, thumbnail, avatar
 * or media block): the surface's radius minus its inset (border plus padding),
 * as a CSS length, never below `0px`. In a `CardRow` on the page that is
 * 16px − 7px = `'9px'`, so the content's curve follows the row's. See
 * [corners](../corners.md#content-in-a-corner).
 *
 * Call it inside the surface, from the content. `useSurfaceRadius()` is the
 * other way round: called outside a box, it gives the box's own radius.
 *
 * `Card`, `CardRow` and `Alert` provide their corner, and the nearest one wins.
 * Inside a surface that does not (`Page`, `Modal`, `Popover`, `Surface`), it
 * returns the radius for the current depth, as the step-down rule gives. With
 * no surface above, it returns `radius.md`.
 */
export const useCornerRadius = (): string => {
  const theme = useTheme();
  const depth = useSurfaceDepth();
  const corner = useContext(SurfaceCornerContext);
  if (corner) {
    const radius = PX.exec(corner.radius);
    const inset = PX.exec(corner.inset);
    if (radius && inset) return `${Math.max(0, Number(radius[1]) - Number(inset[1]))}px`;
    return `max(0px, ${corner.radius} - ${corner.inset})`;
  }
  if (depth === undefined) return theme.radius.md;
  return radiusForDepth(theme.radius, depth);
};
