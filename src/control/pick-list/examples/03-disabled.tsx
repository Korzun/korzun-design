/** Disabled rows
 * A disabled row is faded, cannot be picked and is skipped by the arrow keys, Home and End.
 */
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'archive', title: 'Archived project', description: 'Already closed', disabled: true },
  { key: 'mobile', title: 'Mobile app' },
];

export default function DisabledRows() {
  const [linked, setLinked] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PROJECTS} ariaLabel="Projects to link" onPick={setLinked} />
      <Text tone="muted">{linked ? `Linked to: ${linked}` : 'Pick a project to link'}</Text>
    </Space>
  );
}
