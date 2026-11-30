/** In a dialog
 * The list opens inside the open dialog. Escape closes the list first and
 * keeps the text; a second Escape closes the dialog.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Combobox, Modal } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = ['Favourites', 'Finished', 'Reading', 'To read', 'Wish list'];

export default function InDialog() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [shelf, setShelf] = useState<string | null>(null);
  const options = SHELVES.filter((s) => s.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Move book</Button>
      <Text tone="muted">Shelf: {shelf ?? 'none'}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Move to shelf"
        footer={
          <Button type="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <Combobox
          name="shelf"
          label="Shelf"
          placeholder="Shelf name…"
          value={text}
          options={options}
          onChange={setText}
          onSelect={(option) => {
            setText(option.label);
            setShelf(option.value);
          }}
        />
      </Modal>
    </Space>
  );
}
