/** Basic
 * A controlled group where exactly one option is chosen. `onChange` gets the option's `value`. Tab enters the group at the chosen option; the arrow keys move to and choose the next enabled one, wrapping.
 */
import { Space, Text } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const SORTS = [
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
  { value: 'added', label: 'Date added' },
];

export default function Basic() {
  const [sort, setSort] = useState<string | undefined>('title');
  return (
    <Space direction="vertical">
      <RadioGroup label="Sort by" options={SORTS} value={sort} onChange={setSort} />
      <Text tone="muted">Sorting by {sort}</Text>
    </Space>
  );
}
