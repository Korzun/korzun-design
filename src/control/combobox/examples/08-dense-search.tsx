/** Dense search list
 * A search bar's list at `size="sm"`: smaller rows that run edge to edge, under small capital group headers with a hairline between groups. Each option leads with a `Chip size="xs"` tag naming its kind, which is part of its accessible name ("Status Active"). A person's icon is 14px at this size, so its row is no taller than the rest. `match` marks every word of the text found in a label, as a server that matches by word would, not just the first literal substring. `maxHeight="none"` shows every quick pick with no scrolling. Each option carries its record in `data`, so `onSelect` gets it back typed, with no lookup by `value`.
 */
import { Chip, Space, Text, type ChipTone } from '@korzun/design/component';
import { Combobox, type ComboboxOption } from '@korzun/design/control';
import { SearchIcon, UserIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

type Kind = 'Status' | 'City' | 'Project' | 'Person' | 'File';
type Entry = { kind: Kind; name: string; group: 'Filter' | 'Go to' };

const TONES: Record<Kind, ChipTone> = {
  Status: 'stage',
  City: 'subject',
  Project: 'info',
  Person: 'user',
  File: 'neutral',
};

const ENTRIES: Entry[] = [
  ...['Active', 'Paused', 'Archived'].map((name) => ({ kind: 'Status' as const, name })),
  ...['Lisbon', 'Oslo', 'Kyoto'].map((name) => ({ kind: 'City' as const, name })),
].map((e): Entry => ({ ...e, group: 'Filter' }));

const TARGETS: Entry[] = [
  { kind: 'Project', name: 'Website redesign', group: 'Go to' },
  { kind: 'Project', name: 'New office in Oslo', group: 'Go to' },
  { kind: 'Person', name: 'Sam Rivera', group: 'Go to' },
  { kind: 'Person', name: 'Noor Haddad', group: 'Go to' },
  { kind: 'File', name: 'quarterly-report.pdf', group: 'Go to' },
  { kind: 'File', name: 'office-floor-plan.png', group: 'Go to' },
];

/** Where each word of the text starts in the label, as a word-matching server would report it. */
const wordRanges = (label: string, words: string[]) =>
  words
    .map((word) => ({ start: label.toLowerCase().indexOf(word), length: word.length }))
    .filter((range) => range.start >= 0);

const toOption = (entry: Entry, words: string[]): ComboboxOption<Entry> => ({
  value: `${entry.kind}:${entry.name}`,
  label: entry.name,
  group: entry.group,
  icon: entry.kind === 'Person' ? UserIcon : undefined,
  lead: (
    <Chip size="xs" tone={TONES[entry.kind]}>
      {entry.kind}
    </Chip>
  ),
  match: wordRanges(entry.name, words),
  data: entry,
});

export default function DenseSearch() {
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Entry | null>(null);

  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const all = [...ENTRIES, ...TARGETS];
  const options =
    words.length === 0
      ? all.map((entry) => toOption(entry, words))
      : all
          .filter((entry) => words.every((word) => entry.name.toLowerCase().includes(word)))
          .map((entry) => toOption(entry, words));

  return (
    <Space direction="vertical">
      <Combobox
        ariaLabel="Search the workspace"
        placeholder="Search projects, people, files…"
        prefix={SearchIcon}
        size="sm"
        maxHeight="none"
        fullWidth
        openOnFocus
        autoActivate={text !== ''}
        emptyText="Nothing matches"
        value={text}
        options={options}
        onChange={setText}
        onSelect={(option) => {
          setPicked(option.data ?? null);
          setText('');
        }}
      />
      <Text tone="muted">
        {picked ? `Picked: ${picked.kind} ${picked.name}` : 'Try “office” or “new oslo”'}
      </Text>
    </Space>
  );
}
