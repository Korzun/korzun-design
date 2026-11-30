import { createContext, useContext } from 'react';

import type { PageWidthValue } from './style.js';

/** What a `Page` tells a `StickyBar` inside it, and how the bar tells the page it needs room. */
export type StickyBarContextValue = {
  /** The page's column width, so the bar lines up with the content. */
  width: PageWidthValue;
  /** Whether a floating `NavMobile` sits under the page, so the bar lifts above it. */
  bottomNav: boolean;
  /** Reports the height the open bar `id` occupies (its footprint above the viewport bottom), or `null` once it closes or unmounts. The page reserves the largest height among the bars that have reported. */
  reserve: (id: string, height: number | null) => void;
};

const StickyBarContext = createContext<StickyBarContextValue | undefined>(undefined);

/** Internal. Provided by `Page`; `undefined` outside one. */
export const StickyBarProvider = StickyBarContext.Provider;

/** Internal. The page's side of the `StickyBar` hand-shake, or `undefined` outside a `Page`. */
export const useStickyBarContext = (): StickyBarContextValue | undefined =>
  useContext(StickyBarContext);
