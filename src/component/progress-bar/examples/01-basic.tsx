/** Basic
 * An upload in progress. By default `value` is a fraction from 0 to 1, not a percentage: `0.4` shows "40%". `ariaLabel` names the progress for assistive tech. The width of the fill follows the value and animates (not under reduced motion). The buttons step the value by a tenth.
 */
import { ProgressBar, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [value, setValue] = useState(0.4);
  return (
    <Space direction="vertical">
      <ProgressBar value={value} ariaLabel="Uploading cover.jpg" />
      <Space>
        <Button onClick={() => setValue((v) => Math.max(0, Math.round((v - 0.1) * 10) / 10))}>
          Less
        </Button>
        <Button onClick={() => setValue((v) => Math.min(1, Math.round((v + 0.1) * 10) / 10))}>
          More
        </Button>
      </Space>
      <Text tone="muted">value: {value}</Text>
    </Space>
  );
}
