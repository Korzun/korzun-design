/** Preview */
import { Space } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useOpenKey } from '@korzun/design/hooks';
import { useState } from 'react';

// The counter the hook returns, bumped by each open.
export default function Preview() {
  const [open, setOpen] = useState(false);
  const key = useOpenKey(open);
  return (
    <Space>
      <Button onClick={() => setOpen(!open)}>{open ? 'Close' : 'Open'}</Button>
      <code>key = {key}</code>
    </Space>
  );
}
