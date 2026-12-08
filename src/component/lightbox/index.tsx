import cx from 'classnames';
import {
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
} from 'react';

import { useModal } from '../../control/use-modal/index.js';
import { XIcon } from '../../icon/outline/index.js';
import { Text } from '../text/index.js';
import { useStyle } from './style.js';

export type LightboxProps = {
  /** Controls visibility. Keep the Lightbox mounted and toggle this; the picture loads on the first open. */
  open: boolean;
  /** Called on Escape, a backdrop click and the Close button; receives no event. Close the lightbox here. */
  onClose: () => void;
  /** URL of the picture to show at full size. */
  src: string;
  /** What the picture shows, for screen readers. Also names the dialog when there is no `caption`. */
  alt: string;
  /** Text or a node below the picture. When given, it names the dialog instead of `alt`. */
  caption?: ReactNode;
  /** Extra class on the `<dialog>` element. Win specificity with `'&&'`, never `!important`. */
  className?: string;
  /** Ref to the `<dialog>` element. */
  ref?: Ref<HTMLDialogElement>;
};

/**
 * A picture enlarged over a dark backdrop, on a native `<dialog>`. Always
 * mounted; controlled by `open`. The picture scales to fit the viewport and
 * keeps its aspect ratio.
 */
export function Lightbox({ open, onClose, src, alt, caption, className, ref }: LightboxProps) {
  const styles = useStyle();
  const captionId = useId();
  const hasCaption = caption != null && caption !== false && caption !== '';
  const dialogRef = useModal(open, onClose);
  useImperativeHandle(ref, () => dialogRef.current!, [dialogRef]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stopClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
  }, []);

  // After useModal's effect has shown the dialog, so the focus lands inside it.
  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  // Page scroll lock while open. Restores what was there, so a Lightbox over a
  // Modal or a page that already set overflow leaves it as it found it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={cx(styles.root, className)}
      aria-label={hasCaption ? undefined : alt}
      aria-labelledby={hasCaption ? captionId : undefined}
      onClick={stopClick}
    >
      {/* Rendered only while open: a closed lightbox loads nothing. */}
      {open && (
        <>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label="Close"
            onClick={onClose}
          >
            <XIcon aria-hidden />
          </button>
          <figure className={styles.figure}>
            <img className={styles.image} src={src} alt={alt} />
            {hasCaption && (
              <Text as="div" id={captionId} className={styles.caption}>
                {caption}
              </Text>
            )}
          </figure>
        </>
      )}
    </dialog>
  );
}
