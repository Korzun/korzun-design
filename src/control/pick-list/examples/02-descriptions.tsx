/** Descriptions
 * A row's `description` is a muted second line under its title, for telling similar rows apart.
 */
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PEOPLE = [
  { key: 'ada', title: 'Ada Lovelace', description: 'ada@example.com' },
  { key: 'grace', title: 'Grace Hopper', description: 'grace@example.com' },
  { key: 'alan', title: 'Alan Turing', description: 'alan@example.com' },
];

export default function Descriptions() {
  const [person, setPerson] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PEOPLE} ariaLabel="People" onPick={setPerson} />
      <Text tone="muted">{person ? `Assigned to ${person}` : 'Pick a person'}</Text>
    </Space>
  );
}
