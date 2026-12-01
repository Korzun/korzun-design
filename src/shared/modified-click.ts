// Internal, not exported from any barrel. Shared by Button's link modes and TextLink.
import type { MouseEvent } from 'react';

/**
 * Whether a click on a link is a modified or non-primary one (Ctrl, Cmd, Shift,
 * Alt, or a button other than the main one): open in a new tab or window,
 * download. The browser owns it, so a handler leaves the event alone (no
 * `stopPropagation`), as react-router's `Link` does.
 */
export const isModifiedClick = (event: MouseEvent): boolean =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
