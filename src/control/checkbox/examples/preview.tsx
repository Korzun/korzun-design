/** Preview */
import { Space } from '@korzun/design/component';
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

export default function Preview() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <Space direction="vertical" gap="xs" align="start">
      <Checkbox label="Weekly digest" checked={a} onChange={setA} />
      <Checkbox label="Sale alerts" checked={b} onChange={setB} />
      <Checkbox label="All shelves" checked={false} indeterminate onChange={() => {}} />
    </Space>
  );
}
