/** Long body
 * A body taller than the window scrolls on its own: the title and the footer stay
 * in view, and the dialog never grows past the viewport.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Modal } from '@korzun/design/control';
import { useState } from 'react';

const SECTIONS = Array.from({ length: 40 }, (_, i) => `Section ${i + 1}`);

export default function LongBody() {
  const [open, setOpen] = useState(false);
  const [kept, setKept] = useState(0);
  const keep = () => {
    setKept(SECTIONS.length);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Review sections</Button>
      <Text tone="muted">Kept: {kept}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Detected sections"
        footer={
          <>
            <Button type="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="primary" onClick={keep}>
              Keep all
            </Button>
          </>
        }
      >
        <Space direction="vertical">
          {SECTIONS.map((section) => (
            <Text key={section}>{section}</Text>
          ))}
        </Space>
      </Modal>
    </Space>
  );
}
