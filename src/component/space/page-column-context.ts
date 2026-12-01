import { createContext, useContext } from 'react';

import type { Theme } from '../../theme/index.js';

/** Internal. Which Page column a Space sits directly in: a default Page's column, a `type="form"` Page's body, or none. */
export type PageColumn = 'default' | 'form' | null;

const PageColumnContext = createContext<PageColumn>(null);

/** Internal. Provided by Page around its children; a Space resets it for its own children. Not exported from the barrel. */
export const PageColumnProvider = PageColumnContext.Provider;

/** Internal. The Page column a Space sits directly in, or null. */
export const usePageColumn = (): PageColumn => useContext(PageColumnContext);

/** The gap between a Page's direct children, per column: one source for Page and for a page-level `Space as="form"`. */
export const pageColumnGap = (theme: Theme) => ({
  default: theme.fontSize.md, // historical: 0.875rem flexbox gap
  form: theme.space.xxl,
});
