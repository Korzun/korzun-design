/** Basic
 * Choosing a row acts at once: click it, or press Enter or Space on it, and `onPick` gets its `key`. Tab enters the list at one row; Up, Down, Home and End move between rows without picking.
 */
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'mobile', title: 'Mobile app' },
  { key: 'docs', title: 'Documentation' },
];

export default function Basic() {
  const [linked, setLinked] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PROJECTS} ariaLabel="Projects to link" onPick={setLinked} />
      <Text tone="muted">{linked ? `Linked to: ${linked}` : 'Pick a project to link'}</Text>
    </Space>
  );
}
