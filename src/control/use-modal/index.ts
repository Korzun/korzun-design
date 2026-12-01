import { type RefObject, useEffect, useRef } from 'react';

import { useLayer } from '../layer-stack/index.js';

/**
 * Drives a native `<dialog>` from an `isOpen` flag and wires up ESC-to-dismiss.
 *
 * The dialog stays fully controlled: pressing Escape fires the `cancel` event,
 * which we intercept — calling `preventDefault()` so the browser never closes
 * the dialog behind React's back — and route through `onDismiss` so the
 * `isOpen` prop remains the single source of truth.
 *
 * When `canDismiss` is false the Escape press is swallowed, so a modal whose
 * only exit is gated (a countdown, an in-flight request) can't be escaped —
 * matching a disabled confirm/done button.
 *
 * Backdrop clicks are handled here too — a modal `<dialog>` shown via
 * `showModal()` never light-dismisses on its own. A click only counts as a
 * backdrop click when the press AND the release both landed on the `<dialog>`
 * element itself (the backdrop is the dialog's own box; its content sits in a
 * child). The browser fires `click` on the common ancestor of the mousedown
 * and mouseup targets, so a text selection dragged out of an input and
 * released over the backdrop also clicks the `<dialog>` — and must not close
 * it. Modals keep their own `onClick` only to stop the click bubbling to a
 * clickable ancestor; they no longer decide dismissal.
 *
 * While open, the dialog is a layer on the layer stack: a popover opened
 * beneath it neither takes its Escape nor closes on a press inside it.
 *
 * Where the dialog methods are missing (jsdom), the hook sets and removes the
 * `open` attribute instead and gives focus back to the element that had it
 * before opening, so tests need no `showModal`/`close` stubs.
 *
 * @param isOpen The single source of truth: `true` calls `showModal()`, `false` calls `close()`.
 * @param onDismiss Called on Escape and a backdrop click; receives no event and closes nothing itself.
 * @param canDismiss When `false`, Escape and backdrop clicks are swallowed; pass `!loading`.
 * @returns A ref to attach to a `<dialog>` that stays mounted.
 */
export function useModal(
  isOpen: boolean,
  onDismiss: () => void,
  canDismiss = true
): RefObject<HTMLDialogElement | null> {
  const ref = useRef<HTMLDialogElement>(null);

  // A pass-through layer: Escape stays with the native cancel below, and it
  // stops the outside-click walk, so a press inside never closes a popover beneath.
  useLayer(isOpen, { contains: (node) => ref.current?.contains(node) ?? false });

  // Where focus was before a fallback open, to give it back on close as close() does.
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    // Without the native methods (jsdom), toggle the `open` attribute ourselves,
    // so the content is visible to queries and focus comes back on close.
    if (isOpen) {
      if (typeof element.showModal === 'function') {
        element.showModal();
      } else if (!element.hasAttribute('open')) {
        const active = element.ownerDocument.activeElement;
        returnFocusRef.current = active instanceof HTMLElement ? active : null;
        element.setAttribute('open', '');
      }
    } else if (typeof element.close === 'function') {
      element.close();
    } else if (element.hasAttribute('open')) {
      element.removeAttribute('open');
      const returnTo = returnFocusRef.current;
      returnFocusRef.current = null;
      const active = element.ownerDocument.activeElement;
      const focusLeft =
        !active || active === element.ownerDocument.body || element.contains(active);
      if (returnTo?.isConnected && focusLeft) {
        returnTo.focus();
      }
    }
  }, [isOpen]);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }
    const handleCancel = (event: Event) => {
      // Keep React in control of open/closed; never let the UA close it for us.
      event.preventDefault();
      if (canDismiss) {
        onDismiss();
      }
    };
    let pressedOnBackdrop = false;
    const handleMouseDown = (event: MouseEvent) => {
      pressedOnBackdrop = event.target === element;
    };
    const handleClick = (event: MouseEvent) => {
      const releasedOnBackdrop = event.target === element;
      const isBackdropClick = pressedOnBackdrop && releasedOnBackdrop;
      pressedOnBackdrop = false;
      if (isBackdropClick && canDismiss) {
        onDismiss();
      }
    };
    element.addEventListener('cancel', handleCancel);
    element.addEventListener('mousedown', handleMouseDown);
    element.addEventListener('click', handleClick);
    return () => {
      element.removeEventListener('cancel', handleCancel);
      element.removeEventListener('mousedown', handleMouseDown);
      element.removeEventListener('click', handleClick);
    };
  }, [onDismiss, canDismiss]);

  return ref;
}
