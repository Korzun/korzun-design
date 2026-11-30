/** Clickable and removable
 * A chip can have both: `onClick` acts on the label alone (the pointer, the hover tint and the focus ring stop at the ×), and the × removes. Beside a plain chip, a removable one is the same height and sits on the same baseline, at both sizes and inside a line of text.
 */
import { Chip, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

const initial = ['Fantasy', 'Science fiction', 'Mystery'];

export default function ClickableRemovable() {
  const [genres, setGenres] = useState(initial);
  const [picked, setPicked] = useState<string | undefined>(undefined);
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        <Chip>Plain</Chip>
        {genres.map((genre) => (
          <Chip
            key={genre}
            onClick={() => setPicked(genre)}
            onRemove={() => setGenres(genres.filter((g) => g !== genre))}
          >
            {genre}
          </Chip>
        ))}
      </Space>
      <Text>
        A line with <Chip size="sm">plain</Chip> chips
      </Text>
      <Text>
        A line with{' '}
        <Chip size="sm" onRemove={() => {}}>
          removable
        </Chip>{' '}
        chips
      </Text>
      <Space wrap>
        <Chip size="sm">Plain sm</Chip>
        <Chip size="sm" onRemove={() => {}}>
          Removable sm
        </Chip>
      </Space>
      <Text tone="muted">Picked: {picked ?? 'none'}</Text>
    </Space>
  );
}
