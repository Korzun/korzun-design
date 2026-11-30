/** Disabled
 * An item's `disabled` fades and blocks that tab, and the arrow keys skip it.
 */
import { Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: 'general', label: 'General', content: <Text>General settings.</Text> },
  { key: 'billing', label: 'Billing', content: <Text>Billing settings.</Text>, disabled: true },
  { key: 'members', label: 'Members', content: <Text>Who has access.</Text> },
];

export default function Disabled() {
  const [tab, setTab] = useState('general');
  return <Tabs ariaLabel="Settings" items={ITEMS} value={tab} onChange={setTab} />;
}
