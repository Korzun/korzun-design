/** Preview */
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: 'overview', label: 'Overview' },
  { key: 'chapters', label: 'Chapters', badge: 3 },
  { key: 'notes', label: 'Notes' },
];

export default function Preview() {
  const [tab, setTab] = useState('overview');
  return <Tabs ariaLabel="Sections" items={ITEMS} value={tab} onChange={setTab} />;
}
