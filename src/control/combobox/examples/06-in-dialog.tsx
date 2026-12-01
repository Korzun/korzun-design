/** In a dialog
 * The list opens inside the open dialog. Escape closes the list first and
 * keeps the text; a second Escape closes the dialog.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Combobox, Modal } from '@korzun/design/control';
import { useState } from 'react';

const FOLDERS = ['Archive', 'Drafts', 'In review', 'Published', 'Shared'];

export default function InDialog() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [folder, setFolder] = useState<string | null>(null);
  const options = FOLDERS.filter((s) => s.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Move document</Button>
      <Text tone="muted">Folder: {folder ?? 'none'}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Move to folder"
        footer={
          <Button type="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <Combobox
          name="folder"
          label="Folder"
          placeholder="Folder name…"
          value={text}
          options={options}
          onChange={setText}
          onSelect={(option) => {
            setText(option.label);
            setFolder(option.value);
          }}
        />
      </Modal>
    </Space>
  );
}
