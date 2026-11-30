/** Route tabs
 * Items without `content` mark the current page of a set of routes: the tabs are buttons, no panel is rendered and you show the page yourself. Arrow keys only move focus here; Enter or Space opens the tab. In an app, `onChange` calls `navigate(key)` and `value` comes from the location (see Usage); here a state stands in for the location.
 */
import { Space, Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: '/library', label: 'Library' },
  { key: '/shelves', label: 'Shelves' },
  { key: '/series', label: 'Series' },
];

export default function RouteTabs() {
  const [path, setPath] = useState('/library');
  return (
    <Space direction="vertical" align="start">
      <Tabs ariaLabel="Browse" items={ITEMS} value={path} onChange={setPath} />
      <Text tone="muted">Showing the page at {path}</Text>
    </Space>
  );
}
