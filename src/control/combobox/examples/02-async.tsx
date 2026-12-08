/** Server search
 * Options from a server: wait until typing pauses (debounce it yourself),
 * set `loading` while the request runs, then pass the results. `emptyText`
 * shows when a search finds nothing. Enter with no option active is left to
 * the form, so it submits the typed text under `name`; picking a book opens it
 * instead.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, Combobox, type SelectOption } from '@korzun/design/control';
import { SearchIcon } from '@korzun/design/icon/outline';
import { useEffect, useRef, useState } from 'react';

const BOOKS = [
  { label: 'Dune', value: 'dune', description: 'Frank Herbert' },
  { label: 'Dune Messiah', value: 'dune-messiah', description: 'Frank Herbert' },
  { label: 'The Left Hand of Darkness', value: 'left-hand', description: 'Ursula K. Le Guin' },
  { label: 'The Dispossessed', value: 'dispossessed', description: 'Ursula K. Le Guin' },
  { label: 'Hyperion', value: 'hyperion', description: 'Dan Simmons' },
];

/** Stands in for a server call. */
const search = (query: string): Promise<SelectOption[]> =>
  new Promise((resolve) => {
    setTimeout(() => {
      const q = query.toLowerCase();
      resolve(BOOKS.filter((b) => `${b.label} ${b.description}`.toLowerCase().includes(q)));
    }, 600);
  });

export default function Async() {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  // The pending debounce, and the latest request, so a slow older answer is dropped.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (next: string) => {
    setText(next);
    clearTimeout(timer.current);
    const request = ++latest.current;
    if (next.trim() === '') {
      setOptions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    // Debounce: search 300ms after the last keystroke.
    timer.current = setTimeout(() => {
      search(next).then((found) => {
        if (request !== latest.current) return;
        setOptions(found);
        setLoading(false);
      });
    }, 300);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const q = new FormData(e.currentTarget).get('q');
        setResult(`Searched for “${q}”`);
      }}
    >
      <Space direction="vertical">
        <Combobox
          name="q"
          ariaLabel="Search books"
          placeholder="Title or author…"
          prefix={SearchIcon}
          value={text}
          options={options}
          loading={loading}
          emptyText="No books found"
          onChange={change}
          onSelect={(option) => {
            clearTimeout(timer.current);
            latest.current += 1;
            setText(option.label);
            setLoading(false);
            setResult(`Opened ${option.label}`);
          }}
        />
        <Space>
          <Button submit>Search</Button>
        </Space>
        <Text tone="muted">{result ?? 'Nothing searched yet'}</Text>
      </Space>
    </form>
  );
}
