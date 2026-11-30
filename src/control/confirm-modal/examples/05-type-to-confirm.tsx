/** Type to confirm
 * `confirmPhrase` adds a field labelled `Type "DELETE" to confirm`. Confirm stays disabled until
 * it holds exactly that text, and Enter in the field confirms. The field is focused on open and
 * cleared on close. `form` alone does the same Enter-to-confirm for your own fields.
 */
import { Button, ConfirmModal } from '@korzun/design/control';
import { useState } from 'react';

export default function TypeToConfirm() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button danger onClick={() => setIsOpen(true)}>
        Delete library
      </Button>
      <ConfirmModal
        isOpen={isOpen}
        title="Delete library?"
        confirmText="Delete"
        confirmPhrase="DELETE"
        danger
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      >
        This removes every book and cannot be undone.
      </ConfirmModal>
    </>
  );
}
