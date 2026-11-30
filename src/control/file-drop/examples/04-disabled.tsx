/** Disabled
 * A disabled zone fades, opens no picker and ignores drops. It is announced as disabled and leaves the tab order, and a focused zone keeps focus.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, FileDrop } from '@korzun/design/control';
import { useState } from 'react';

export default function Disabled() {
  const [disabled, setDisabled] = useState(true);
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop a file here or click to browse"
        hint={disabled ? 'Uploads are paused' : 'Uploads are on'}
        disabled={disabled}
        onFiles={() => setDisabled(true)}
      />
      <Space>
        <Button onClick={() => setDisabled((on) => !on)}>
          {disabled ? 'Enable uploads' : 'Pause uploads'}
        </Button>
        <Text tone="muted">{disabled ? 'Disabled' : 'Enabled: a drop pauses uploads again'}</Text>
      </Space>
    </Space>
  );
}
