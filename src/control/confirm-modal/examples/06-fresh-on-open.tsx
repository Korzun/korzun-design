/** Fresh state on every open
 * `keepMounted={false}` renders the body only while open, so the checkbox in it
 * starts unticked each time: Confirm waits for it again on every open.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Checkbox, ConfirmModal } from '@korzun/design/control';
import { useState } from 'react';

function Acknowledge({ onChange }: { onChange: (ticked: boolean) => void }) {
  const [ticked, setTicked] = useState(false);
  const toggle = (value: boolean) => {
    setTicked(value);
    onChange(value);
  };
  return <Checkbox checked={ticked} onChange={toggle} label="I have a backup of this project" />;
}

export default function FreshOnOpen() {
  const [isOpen, setIsOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [removed, setRemoved] = useState(0);
  const open = () => {
    setAcknowledged(false);
    setIsOpen(true);
  };
  const remove = () => {
    setRemoved((n) => n + 1);
    setIsOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={open}>Remove project</Button>
      <Text tone="muted">Removed: {removed}</Text>
      <ConfirmModal
        isOpen={isOpen}
        keepMounted={false}
        title="Remove this project?"
        confirmText="Remove"
        danger
        confirmDisabled={!acknowledged}
        onCancel={() => setIsOpen(false)}
        onConfirm={remove}
      >
        <Acknowledge onChange={setAcknowledged} />
      </ConfirmModal>
    </Space>
  );
}
