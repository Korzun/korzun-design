/** Badges
 * An item's `badge` draws a count after its label, capped at `9+` and left out for 0. A screen reader hears the count with the label ("Requests 3 new"). Choosing a tab here clears its count.
 */
import { Space, Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

export default function Badges() {
  const [tab, setTab] = useState('all');
  const [unread, setUnread] = useState({ requests: 3, mentions: 12 });
  const items = [
    { key: 'all', label: 'All' },
    { key: 'requests', label: 'Requests', badge: unread.requests },
    { key: 'mentions', label: 'Mentions', badge: unread.mentions },
  ];
  return (
    <Space direction="vertical" align="start">
      <Tabs
        ariaLabel="Inbox"
        items={items}
        value={tab}
        onChange={(key) => {
          setTab(key);
          if (key === 'requests' || key === 'mentions') setUnread((u) => ({ ...u, [key]: 0 }));
        }}
      />
      <Text tone="muted">Viewing {tab}</Text>
    </Space>
  );
}
