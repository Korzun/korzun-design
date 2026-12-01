/** useOpenKey
 * The dialog's state lives in `EditDialog`, which renders both the body and the footer.
 * Keyed by `useOpenKey(open)`, it starts empty on every open, and focus still returns to
 * Add task on close. Type something, close and open again.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Modal, TextInput } from '@korzun/design/control';
import { useOpenKey } from '@korzun/design/hooks';
import { useState } from 'react';

function EditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [task, setTask] = useState<string | undefined>('');
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a task"
      footer={
        <Button type="primary" disabled={!task} onClick={onClose}>
          Add “{task}”
        </Button>
      }
    >
      <TextInput name="task" label="Task" layout="vertical" value={task} onChange={setTask} />
    </Modal>
  );
}

export default function UseOpenKey() {
  const [open, setOpen] = useState(false);
  const key = useOpenKey(open);
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Add task</Button>
      <Text tone="muted">Opened {key} times</Text>
      <EditDialog key={key} open={open} onClose={() => setOpen(false)} />
    </Space>
  );
}
