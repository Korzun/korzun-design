/** Search bar
 * A search bar over a catalogue of projects, people and tags. `openOnFocus`
 * shows quick picks while the text is empty; typed text gets suggestions
 * under `group` headers (Type, Status, Rating, Tag), with a rating `icon` and
 * a “+” `meta` on the tags, which add to the filters where the other groups
 * replace their own. `autoActivate` is on while there is text, so Enter picks
 * the first suggestion; Escape then Enter searches the text as typed. The
 * Clear `action` empties the text and the filters, and `fullWidth` stretches
 * the field across its row.
 */
import { Chip, Space, Text } from '@korzun/design/component';
import { Combobox, type ComboboxOption } from '@korzun/design/control';
import {
  HandLoveYouEmojiIcon,
  HandOkEmojiIcon,
  HandsClapEmojiIcon,
  ThumbDownEmojiIcon,
} from '@korzun/design/icon';
import { SearchIcon, XIcon } from '@korzun/design/icon/outline';
import { useState, type FormEvent } from 'react';

type Filter = Exclude<ComboboxOption, string>;

const TYPES: Filter[] = ['Project', 'Person', 'Tag'].map((label) => ({
  value: label.toLowerCase(),
  label,
  group: 'Type',
}));
const STATUSES: Filter[] = ['Active', 'Paused', 'Archived'].map((label) => ({
  value: label.toLowerCase(),
  label,
  group: 'Status',
}));
const RATINGS: Filter[] = [
  { value: 'loved', label: 'Loved', group: 'Rating', icon: HandLoveYouEmojiIcon },
  { value: 'liked', label: 'Liked', group: 'Rating', icon: HandsClapEmojiIcon },
  { value: 'okay', label: 'Okay', group: 'Rating', icon: HandOkEmojiIcon },
  { value: 'disliked', label: 'Disliked', group: 'Rating', icon: ThumbDownEmojiIcon },
];
const TAGS: Filter[] = ['Design', 'Research', 'Backend', 'Marketing', 'Hiring'].map((label) => ({
  value: label.toLowerCase(),
  label,
  group: 'Tag',
  meta: '+',
}));

const same = (a: Filter, b: Filter) => a.group === b.group && a.value === b.value;

export default function SearchBar() {
  const [text, setText] = useState('');
  const [filters, setFilters] = useState<Filter[]>([STATUSES[0]]);
  const [searched, setSearched] = useState<string | null>(null);

  const available = (list: Filter[]) => list.filter((o) => !filters.some((f) => same(f, o)));
  const q = text.trim().toLowerCase();
  const options =
    q === ''
      ? // Quick picks for an empty field.
        [...available(STATUSES), ...available(RATINGS)]
      : available([...TYPES, ...STATUSES, ...RATINGS, ...TAGS]).filter((o) =>
          o.label.toLowerCase().includes(q)
        );

  const pick = (option: Filter) => {
    // A tag adds to the filters; any other group replaces its own filter.
    const kept = option.group === 'Tag' ? filters : filters.filter((f) => f.group !== option.group);
    setFilters([...kept, option]);
    setText('');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSearched(text);
  };

  return (
    <Space as="form" direction="vertical" onSubmit={submit}>
      <Combobox
        name="q"
        ariaLabel="Search the catalogue"
        placeholder="Search projects, people, tags…"
        prefix={SearchIcon}
        fullWidth
        openOnFocus
        autoActivate={text !== ''}
        value={text}
        options={options}
        onChange={setText}
        onSelect={pick}
        action={
          text !== '' || filters.length > 0
            ? {
                icon: XIcon,
                ariaLabel: 'Clear search',
                action: () => {
                  setText('');
                  setFilters([]);
                  setSearched(null);
                },
              }
            : undefined
        }
      />
      {filters.length > 0 && (
        <Space wrap>
          {filters.map((f) => (
            <Chip
              key={`${f.group}:${f.value}`}
              size="sm"
              onRemove={() => setFilters(filters.filter((other) => !same(other, f)))}
            >
              {`${f.group}: ${f.label}`}
            </Chip>
          ))}
        </Space>
      )}
      <Text tone="muted">
        {searched === null ? 'Press Enter to search' : `Searched for “${searched}”`}
        {filters.length > 0 && ` · ${filters.length} filter${filters.length === 1 ? '' : 's'}`}
      </Text>
    </Space>
  );
}
