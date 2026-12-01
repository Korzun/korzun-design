// Internal, not exported from any barrel. The stretched link shared by Card and CardRow.
//
// Literals that stay in this file, each for its reason:
//   '""' / inset 0 — the overlay's empty content, covering the whole surface
import type { Theme } from '../theme/index.js';

/**
 * Styles for a surface whose whole area follows one link (`to` or `href`) without
 * wrapping its content in the `<a>`, so controls inside never nest in it:
 *
 * - `linked` on the surface: the containing block for the overlay, and the focus
 *   ring, drawn on the whole surface while the link has keyboard focus (not while a
 *   control inside has focus). A browser without `:has()` falls back to
 *   `:focus-within`.
 * - `link` on the `<a>`: its `::after` covers the surface, so a click anywhere
 *   follows it. It stays `position: static` so the overlay spans the surface,
 *   not the link text.
 *
 * Interactive elements inside are raised above the overlay (`position: relative`,
 * `z-index: base`) and keep their own clicks. The selector is wrapped in `:where()`
 * (no specificity), so an element whose own style positions it (a visually hidden
 * checkbox input, an absolute thumb) keeps that position.
 */
// One rule per selector: JSS's nesting splits a selector list at its commas and
// prefixes each part, which would break a list inside `:where()`.
const raised = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[tabindex]',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="radio"]',
  '[role="tab"]',
  '[role="combobox"]',
  '[role="slider"]',
];

export const stretchedLinkStyles = (theme: Theme) => ({
  linked: {
    position: 'relative',
    ...theme.recipe.focusRing,
    // A rule of its own: a browser without :has() drops the whole selector list.
    '&:has($link:focus-visible)': { outlineColor: theme.color.border.focus },
    '@supports not selector(:has(*))': {
      '&:focus-within': { outlineColor: theme.color.border.focus },
    },
    ...Object.fromEntries(
      raised.map((selector) => [
        `:where(&) :where(${selector})`,
        { position: 'relative', zIndex: theme.zIndex.base },
      ])
    ),
  },
  link: {
    position: 'static',
    color: 'inherit',
    textDecoration: 'none',
    outline: 'none',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
    },
  },
});
