/** Removable
 * `onRemove` adds a small × button after the label. It is named `Remove <label>` for a text label (set `removeLabel` for other children or another language), and pressing it does not trigger the chip's `onClick`. For a whole editable list, use `ChipsInput`, which builds on this.
 */
import { Chip, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

const initial = ['Fantasy', 'Science fiction', 'Mystery'];

export default function Removable() {
  const [genres, setGenres] = useState(initial);
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        {genres.map((genre) => (
          <Chip key={genre} onRemove={() => setGenres(genres.filter((g) => g !== genre))}>
            {genre}
          </Chip>
        ))}
      </Space>
      <Text tone="muted">{genres.length === 0 ? 'All removed' : `${genres.length} left`}</Text>
    </Space>
  );
}
