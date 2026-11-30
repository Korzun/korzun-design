/** Widths
 * `width` sets how wide the content column may grow: `'default'` is 800px,
 * `'wide'` 1400px for tables and dashboards, `'full'` has no limit. Below the
 * limit the column is as wide as the screen allows.
 */
import { Card, Page, Space, Text } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useState } from 'react';

const WIDTHS = [
  { value: 'default', label: 'Default' },
  { value: 'wide', label: 'Wide' },
  { value: 'full', label: 'Full' },
] as const;

export default function Widths() {
  const [width, setWidth] = useState<(typeof WIDTHS)[number]['value']>('wide');
  return (
    <Page width={width}>
      <Card title="Content width">
        <Space direction="vertical" align="start">
          <SegmentedControl label="Width" options={WIDTHS} value={width} onChange={setWidth} />
          <Text tone="muted">Width: {width}</Text>
        </Space>
      </Card>
    </Page>
  );
}
