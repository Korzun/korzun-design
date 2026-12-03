/** Back label
 * `backLabel` names where `back` goes. On desktop it is the button's label, and
 * the accessible name is "Back to Library". The back button is the same Button
 * as the primary action and "More…" beside it, so all three are one height.
 */
import { Card, Page, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function BackLabel() {
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      back="/library"
      backLabel="Library"
      headerActions={[
        { label: 'Edit metadata', onClick: () => setLast('Edit metadata'), primary: true },
        { label: 'Download', onClick: () => setLast('Download') },
        { label: 'Delete', onClick: () => setLast('Delete'), danger: true, separatorBefore: true },
      ]}
    >
      <Card title="Dune">
        <Space direction="vertical">
          <Text>Frank Herbert, 1965.</Text>
          <Text tone="muted">Last action: {last}</Text>
        </Space>
      </Card>
    </Page>
  );
}
