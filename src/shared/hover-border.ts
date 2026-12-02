// Internal, not exported from any barrel. The hover border shared by Card and CardRow.
import type { Theme } from '../theme/index.js';

/**
 * Marks a clickable surface (a Card or CardRow with `onClick`, `to` or `href`), so a
 * clickable surface around it can tell when the pointer is on the inner one.
 */
export const HOVER_SURFACE_ATTR = 'data-hover-surface';

/** Spread on the root element of a clickable surface; on any other, nothing. */
export const hoverSurfaceProps = (clickable: boolean) =>
  clickable ? { [HOVER_SURFACE_ATTR]: '' } : {};

/**
 * Rules for a clickable surface, nested under its clickable classes:
 *
 * - On hover the border turns `border.hover`, so the surface shows it can be clicked.
 *   Nested under the root's own class plus `:hover`, so it outranks the shell's
 *   `borderColor` (one class) and the depth classes (one class, radius only).
 * - While the pointer is on a clickable surface inside (a link `CardRow` in an
 *   `onClick` Card), the outer border stays as it was: only the surface a click
 *   goes to lights up. A browser without `:has()` lights both.
 * - Keyboard focus is unchanged: a link surface keeps its focus ring
 *   (`stretchedLinkStyles`); hover adds no focus style.
 */
export const hoverBorderStyles = (theme: Theme) => ({
  transition: `border-color ${theme.transition.fast}`,
  '&:hover': { borderColor: theme.color.border.hover },
  [`&:hover:has([${HOVER_SURFACE_ATTR}]:hover)`]: {
    borderColor: String(theme.recipe.card.shell.borderColor),
  },
});
