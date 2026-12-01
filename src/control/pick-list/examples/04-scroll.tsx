/** Long list
 * `maxHeight` is a CSS length: the list grows to it, then scrolls. It is applied inline as `max-height`, one of the few sanctioned dynamic values. Keyboard focus scrolls the focused row into view.
 */
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PEOPLE = Array.from({ length: 30 }, (_, index) => ({
  key: `person-${index + 1}`,
  title: `Person ${index + 1}`,
  description: `person${index + 1}@example.com`,
}));

export default function Scroll() {
  const [person, setPerson] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PEOPLE} ariaLabel="People" maxHeight="14rem" onPick={setPerson} />
      <Text tone="muted">{person ? `Picked ${person}` : 'Pick a person'}</Text>
    </Space>
  );
}
