// Internal, not exported from any barrel. Page's column widths, which StickyBar
// lines up with.

// Literals, with reasons:
// - 800: the default content column, Bookplate's reading width (no token).
// - 1400: the `wide` column, Context's widest page (no token).

/** The content column's max width per page `width`; `StickyBar` lines up with it. `full` has none. */
export const PAGE_MAX_WIDTH = { default: 800, wide: 1400 } as const;
