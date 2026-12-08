import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import { IconProps } from '../../icon/index.js';
import { Button } from '../button/index.js';
import { Modal } from '../modal/index.js';
import { TextInput } from '../text-input/index.js';
import { useStyle } from './style.js';

export type ConfirmModalProps = {
  /** Cancel button label. */
  cancelText?: string;
  /** Body content, in secondary text colour. */
  children?: ReactNode;
  /** Disables only the Confirm button (e.g. until a checkbox is ticked). With `confirmPhrase`, Confirm also waits for the phrase. */
  confirmDisabled?: boolean;
  /** Type-to-confirm (an empty string counts as unset): shows a field labelled `Type "<phrase>" to confirm` under the body and keeps Confirm disabled until it holds exactly this text (case-sensitive). The field is focused when the modal opens and cleared when it closes. Implies `form`. */
  confirmPhrase?: string;
  /** Confirm button label. */
  confirmText?: string;
  /** Red Confirm button; also tints `icon` red. */
  danger?: boolean;
  /** Wraps the body in a `<form>` and makes Confirm its submit button, so Enter in a field confirms (once, and not while Confirm is disabled or `loading`). Confirm stays `aria-disabled` and out of the tab order, as in plain mode. */
  form?: boolean;
  /** Icon component shown before the title (`icon={AlertOctagonFilledIcon}`), not an element. */
  icon?: React.ComponentType<IconProps>;
  /** Controls visibility. Keep the modal mounted and toggle this; for a fresh body on every open use `keepMounted={false}`. */
  isOpen?: boolean;
  /** When `false`, the title, body and buttons render only while `isOpen` (the `<dialog>` itself stays mounted), so state in the body starts fresh on every open and a query in a child starts on open. */
  keepMounted?: boolean;
  /** Spinner on Confirm; disables both buttons and blocks Escape and backdrop dismissal. */
  loading?: boolean;
  /** Called by Cancel, Escape, and a backdrop click; receives no event. Close the modal here. */
  onCancel?: () => void;
  /** Receives no event and does not close the modal: set `isOpen` to `false` yourself. */
  onConfirm?: () => void;
  /** Header text. */
  title?: string;
};

/**
 * Ready-made yes/no modal on a native `<dialog>`: title, body (`children`),
 * Cancel and Confirm. Always mounted; controlled by `isOpen`.
 */
export function ConfirmModal({
  cancelText = 'Cancel',
  children,
  confirmDisabled = false,
  confirmText = 'Confirm',
  confirmPhrase,
  danger = false,
  form = false,
  icon: Icon,
  isOpen = false,
  keepMounted = true,
  loading = false,
  onCancel = () => {},
  onConfirm = () => {},
  title = 'Confirm action',
}: ConfirmModalProps) {
  const styles = useStyle();
  const formId = useId();
  const bodyRef = useRef<HTMLDivElement>(null);
  const [phrase, setPhrase] = useState<string | undefined>(undefined);
  // An empty phrase would show a field that cannot be wrong: treat it as unset.
  const hasPhrase = confirmPhrase !== undefined && confirmPhrase !== '';
  const asForm = form || hasPhrase;

  // Start every opening from an empty field.
  if (!isOpen && phrase !== undefined) {
    setPhrase(undefined);
  }

  // The dialog's own focus step lands on the first focusable thing in the
  // body, which may be a field the caller put there; this effect runs after Modal's
  // showModal() and moves focus to the field.
  useEffect(() => {
    if (isOpen && hasPhrase) {
      bodyRef.current?.querySelector<HTMLInputElement>('input[name="confirm-phrase"]')?.focus();
    }
  }, [isOpen, hasPhrase]);

  const blocked = confirmDisabled || loading || (hasPhrase && phrase !== confirmPhrase);

  const handleCancel = useCallback(() => {
    onCancel();
  }, [onCancel]);
  const handleConfirm = useCallback(() => {
    onConfirm();
  }, [onConfirm]);
  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!blocked) {
        onConfirm();
      }
    },
    [blocked, onConfirm]
  );

  return (
    <Modal
      open={isOpen}
      onClose={handleCancel}
      canDismiss={!loading}
      keepMounted={keepMounted}
      title={
        <>
          {Icon && (
            <div className={styles.icon}>
              <Icon className={danger ? styles.iconDanger : undefined} />
            </div>
          )}
          {title}
        </>
      }
      footer={
        <>
          <Button onClick={handleCancel} disabled={loading} type="text">
            {cancelText}
          </Button>
          <Button
            onClick={handleConfirm}
            submit={asForm}
            form={asForm ? formId : undefined}
            disabled={blocked}
            loading={loading}
            type="primary"
            danger={danger}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      {asForm ? (
        <form id={formId} onSubmit={handleSubmit} noValidate>
          <div ref={bodyRef} className={hasPhrase ? styles.formBody : undefined}>
            {children}
            {hasPhrase && (
              <TextInput
                name="confirm-phrase"
                label={`Type "${confirmPhrase}" to confirm`}
                layout="vertical"
                fullWidth
                autoComplete="off"
                // Read-only, not disabled, so focus survives the Enter that started the
                // request (a disabled field drops it).
                readOnly={loading}
                value={phrase}
                onChange={setPhrase}
              />
            )}
          </div>
        </form>
      ) : (
        children
      )}
    </Modal>
  );
}
