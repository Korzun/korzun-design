/** Filters as chips
 * Picked filters are the caller's to show: here each pick becomes a `Chip`
 * with `onRemove` under the field, the text is cleared, and picked tags leave
 * the options. The field sits in a `Card` like any form field.
 */
import { Card, Chip, Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useState } from 'react';

const TAGS = ['Classic', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Science fiction', 'Thriller'];

export default function FilterChips() {
  const [text, setText] = useState('');
  const [tags, setTags] = useState<string[]>(['Fantasy']);
  const options = TAGS.filter(
    (t) => !tags.includes(t) && t.toLowerCase().includes(text.toLowerCase())
  );
  return (
    <Card title="Filter books">
      <Space direction="vertical">
        <Combobox
          name="tag"
          label="Tag"
          placeholder="Add a tag…"
          value={text}
          options={options}
          onChange={setText}
          onSelect={(option) => {
            setTags([...tags, option.value]);
            setText('');
          }}
        />
        <Space wrap>
          {tags.map((tag) => (
            <Chip key={tag} onRemove={() => setTags(tags.filter((t) => t !== tag))}>
              {tag}
            </Chip>
          ))}
        </Space>
        <Text tone="muted">{tags.length === 0 ? 'No filters' : `Showing: ${tags.join(', ')}`}</Text>
      </Space>
    </Card>
  );
}
