/** Basic
 * Tabs that switch a panel. Give each item `content` and `Tabs` shows the current one's panel under the row. Arrow keys move focus and open the tab as they go; Home and End jump to the ends.
 */
import { Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: 'overview', label: 'Overview', content: <Text>A summary of the book.</Text> },
  { key: 'chapters', label: 'Chapters', content: <Text>Twelve chapters, one per month.</Text> },
  { key: 'notes', label: 'Notes', content: <Text>Your highlights and notes.</Text> },
];

export default function Basic() {
  const [tab, setTab] = useState('overview');
  return <Tabs ariaLabel="Book sections" items={ITEMS} value={tab} onChange={setTab} />;
}
