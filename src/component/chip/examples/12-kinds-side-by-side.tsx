/** Kinds side by side
 * A search that mixes kinds of thing: each suggestion leads with a tag naming its kind, and each picked filter is a removable chip in that kind's tone. `collection` (a named, ordered list a book has a place in), `series` and `subject` are different kinds, so they never share a colour, even in one row.
 */
import { Chip, Space, Text, type ChipTone } from '@korzun/design/component';
import { useState } from 'react';

type Kind = 'Collection' | 'Series' | 'Subject';

const TONES: Record<Kind, ChipTone> = {
  Collection: 'collection',
  Series: 'series',
  Subject: 'subject',
};

const SUGGESTIONS: { kind: Kind; name: string }[] = [
  { kind: 'Collection', name: 'The 100 Best Novels' },
  { kind: 'Series', name: 'The Barchester Chronicles' },
  { kind: 'Subject', name: 'Victorian fiction' },
];

export default function KindsSideBySide() {
  const [filters, setFilters] = useState(SUGGESTIONS);
  return (
    <Space direction="vertical" gap="lg" align="start">
      <Space direction="vertical" gap="sm">
        {SUGGESTIONS.map(({ kind, name }) => (
          <Space key={name}>
            <Chip size="xs" tone={TONES[kind]}>
              {kind}
            </Chip>
            <Text>{name}</Text>
          </Space>
        ))}
      </Space>
      <Space wrap>
        {filters.map(({ kind, name }) => (
          <Chip
            key={name}
            tone={TONES[kind]}
            removeLabel={`Remove ${kind} ${name}`}
            onRemove={() => setFilters(filters.filter((f) => f.name !== name))}
          >
            <Space as="span" gap="xs">
              <Text weight="bold">{kind}</Text>
              {name}
            </Space>
          </Chip>
        ))}
      </Space>
    </Space>
  );
}
