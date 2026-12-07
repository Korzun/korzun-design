import type { MenuActionItem, MenuIntentProps, MenuLinkItem } from '../menu/index.js';

/**
 * Hover, focus and touch handlers spread onto a menu item; see
 * `MenuIntentProps`. Not applied to `PageActionsBar`'s primary items: its
 * `Button`s take no pointer handlers.
 */
export type PageActionIntentProps = MenuIntentProps;

/**
 * One page action, shared by `PageActionsBar` and `PageActionsMenu`: an action (`onClick`) or a link (`to`, a router path; the two exclude each other, so `to` and `submit`-style behaviour never mix). A link renders a link Button in the bar's primary row and a menu link in a menu. Needs a router above it.
 *
 * @member Icon Shown in the menus; `PageActionsBar`'s primary Buttons ignore it.
 * @member intentProps Applied to menu items; `PageActionsBar`'s primary Buttons ignore it.
 */
export type PageActionItem = (MenuActionItem | MenuLinkItem) & {
  /** `PageActionsBar` only: render as an inline Button instead of in the overflow menu; `PageActionsMenu` ignores it. */
  primary?: boolean;
  /** `PageActionsBar` primary items only: side of the bar; anything but `'leading'` is trailing. `PageActionsMenu` ignores it. */
  align?: 'leading' | 'trailing';
  /** `PageActionsBar` primary items only: the warning chip's yellow, for an item that reports a state (see Button `warning`). Menus ignore it. */
  warning?: boolean;
};
