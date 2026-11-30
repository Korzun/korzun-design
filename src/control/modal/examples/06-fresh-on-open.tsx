/** Fresh state on every open
 * `keepMounted={false}` renders the title, body and footer only while open, so the
 * note field inside starts empty each time. The `<dialog>` stays mounted, so focus
 * still returns to Add note on close.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Modal, TextInput } from '@korzun/design/control';
import { useState } from 'react';

function NoteForm({ onSave }: { onSave: (note: string) => void }) {
  const [note, setNote] = useState<string | undefined>('');
  return (
    <Space direction="vertical">
      <TextInput name="note" label="Note" layout="vertical" value={note} onChange={setNote} />
      <Button type="primary" onClick={() => onSave(note ?? '')}>
        Save note
      </Button>
    </Space>
  );
}

export default function FreshOnOpen() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState('nothing yet');
  const save = (note: string) => {
    setSaved(`“${note}”`);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Add note</Button>
      <Text tone="muted">Saved: {saved}</Text>
      <Modal open={open} onClose={() => setOpen(false)} title="Add a note" keepMounted={false}>
        <NoteForm onSave={save} />
      </Modal>
    </Space>
  );
}
