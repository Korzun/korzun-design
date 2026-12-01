---
title: Combobox
description: A free-text field with suggestions in a list under it, which the caller fills for the current text, locally or from a server.
category: Inputs
---

# Combobox

<!-- generated:import -->

`import { Combobox, type ComboboxOption, type ComboboxProps } from '@korzun/design/control'`

<!-- /generated:import -->

A free-text field with suggestions in a list under it, which the caller fills
for the current text, locally or from a server. It follows the WAI-ARIA
combobox pattern with list autocomplete: the text is always the user's, and an
option is chosen only with Enter or a click. The field looks like a
`TextInput`; the list is a `Popover` as wide as the field, drawn like
`Select`'s, with the match in each label highlighted.

Use something else for: a value that must be one of the options (`Select`),
several values typed as chips (`ChipsInput`), plain text with no suggestions
(`TextInput`).

## Usage

### Filtering

`Combobox` does not filter: it shows `options` as given, whatever the text. Pass
the options for the current text: filter a local list in render, or fetch them
from a server and set `loading` while the request runs. Debounce server calls
yourself (wait until typing pauses, as [Server search](#server-search) does);
the field calls `onChange` on every keystroke.

`emptyText` shows when `options` is empty and the text is not; without it, an
empty result closes the list. While `loading`, the list shows a spinner row in
place of the options.

### Choosing an option

`onSelect` receives the option as an object, with its `group`, `icon` and
`meta` when it has them (a string option arrives as `{ value, label }`), and
the list closes. The
text does not change by itself: set it from `onSelect` (to the label, or to
`''` to clear it for the next pick, as [Filters as chips](#filters-as-chips)
does). Chosen filters shown as chips are the caller's: render a `Chip` with
`onRemove` for each beside the field.

### Keyboard

Typing opens the list when there is something to show; focus alone does not,
unless `openOnFocus` is set. No option is active until an arrow key moves to
one, unless `autoActivate` is set.

| Key                 | Does                                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ArrowDown / ArrowUp | Opens the list if it is closed, and moves the active option (wrapping), skipping disabled ones. Does nothing while `loading`                               |
| Enter               | Selects the active option. With no active option (or one that has turned disabled) it does nothing here, so it reaches the form (submitting a search, say) |
| Escape              | Closes the list and keeps the text. With the list closed it is left to an enclosing dialog                                                                 |
| Home / End          | Move the caret in the text; the list keeps no active option (with `autoActivate`, the first one is active again)                                           |
| Tab                 | Closes the list and moves on                                                                                                                               |

Focus stays in the field throughout: the active option is announced through
`aria-activedescendant`, and a click on an option selects it without taking
focus from the field. An option with `disabled: true` is skipped by the arrows,
and a click on it does nothing.

### Groups, icons and meta

An object option can carry a `group`, an `icon` and a `meta`:

- `group`: each run of consecutive options with the same `group` renders under
  a header, as an ARIA `group` inside the listbox, named by the header. The
  header is not an option: the arrows skip it. Options are not reordered, so
  pass them in group order; the same group split by another becomes two runs.
- `icon`: a decorative icon before the label, in the option's text colour,
  hidden from screen readers.
- `meta`: short content after the label, right-aligned (a `Chip size="sm"`, a
  “＋”). It is read as part of the option's name, so keep it textual. A `Chip`
  there is display-only unless you give it `onClick`; don't.

With groups, the header names the kind of thing, so don't repeat it as a badge
on every option. Two options may share a `value` only in different groups.

### As a search bar

A search bar is a `Combobox` in a `<form>`: picking an option applies it (a
filter, a page), and Enter with no option active submits the typed text.
[Search bar](#search-bar) shows the whole pattern.

- `openOnFocus` opens the list when the field takes focus, and on a click in it
  once Escape has closed it, if there is something to show. Pass quick picks as
  `options` while the text is empty, and suggestions once it is not.
- `autoActivate` makes the first enabled option active whenever the list opens
  or its options change, so Enter picks it. Escape closes the list, and Enter
  then submits the text as typed. While `loading` nothing is active, so Enter
  does nothing until the results arrive. Turn it on only while there is text
  (`autoActivate={text !== ''}`) if Enter in an empty field should not pick a
  quick pick.
- `action` puts an icon button in the field's right end, the same as
  `TextInput`'s: a Clear that empties the text and the filters, say. It does
  not move focus.
- `fullWidth` stretches the field across its row.

### Announcements

The `loadingText` (“Loading…” unless set) and `emptyText` are announced through a polite live region that
stays rendered, so each new state is read out.

### Inside a dialog

It works inside a `Modal`: the list opens inside the open dialog (see
[popover](popover.md)). The first Escape closes the list, the second the
dialog.

### Forms

The text submits under `name` with a surrounding `<form>`, like a native
input's, and not while `disabled`.

### Corners

The field follows the surface depth as `TextInput` does
([corners](../corners.md)): `lg` on a page, `md` in a card or dialog, `sm` two
or more surfaces deep.

### Styling

Takes `className`, added last on the root.

## Do / don't

- Do debounce server calls before setting `options`; `onChange` fires on every key.
- Don't use it when the value must be one of the options: use `Select`, whose value is always one.

<!-- generated:examples -->

## Examples

### Basic

Free text with suggestions. `Combobox` does not filter, so this filters the
fruit list by the text itself and passes the matches as `options`; the match
in each label is highlighted. Typing or ArrowDown opens the list, the arrows
move through it, and Enter or a click calls `onSelect`, which here puts the
label in the field.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useState } from 'react';

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Fig', 'Grape', 'Mango', 'Orange', 'Pear'];

export default function Basic() {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string | null>(null);
  const options = FRUITS.filter((f) => f.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical">
      <Combobox
        name="fruit"
        label="Fruit"
        placeholder="Type a fruit…"
        value={text}
        options={options}
        onChange={setText}
        onSelect={(option) => {
          setText(option.label);
          setChosen(option.value);
        }}
      />
      <Text tone="muted">Chosen: {chosen ?? 'nothing'}</Text>
    </Space>
  );
}
```

### Server search

Options from a server: wait until typing pauses (debounce it yourself),
set `loading` while the request runs, then pass the results. `emptyText`
shows when a search finds nothing. Enter with no option active is left to
the form, so it submits the typed text under `name`; picking a book opens it
instead.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Combobox, type SelectOption } from '@korzun/design/control';
import { SearchIcon } from '@korzun/design/icon';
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
```

### Loading and no results

Held here so both can be seen: with `loading` the list shows a spinner and
“Loading…” in place of the options; with no options for non-empty text it
shows `emptyText`. Both are also announced to screen readers. Type in a
field to open its list.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useState } from 'react';

export default function LoadingAndEmpty() {
  const [loadingText, setLoadingText] = useState('');
  const [emptyText, setEmptyText] = useState('');
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          loading
        </Text>
        <Combobox
          name="author"
          label="Author"
          value={loadingText}
          options={['Ursula K. Le Guin']}
          loading
          onChange={setLoadingText}
          // Never called: neither list has an option to pick.
          onSelect={() => {}}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          emptyText
        </Text>
        <Combobox
          name="series"
          label="Series"
          value={emptyText}
          options={[]}
          emptyText="No series found"
          onChange={setEmptyText}
          // Never called: neither list has an option to pick.
          onSelect={() => {}}
        />
      </Space>
      <Text tone="muted">
        Typed: {[loadingText, emptyText].filter(Boolean).join(', ') || 'nothing'}
      </Text>
    </Space>
  );
}
```

### Filters as chips

Picked filters are the caller's to show: here each pick becomes a `Chip`
with `onRemove` under the field, the text is cleared, and picked tags leave
the options. The field sits in a `Card` like any form field.

```tsx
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
```

### Disabled

`disabled` greys the field out, blocks typing and keeps the list closed. The
switch turns it on and off.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Combobox, Switch } from '@korzun/design/control';
import { useState } from 'react';

const CITIES = ['Berlin', 'Boston', 'Lisbon', 'London', 'Paris'];

export default function Disabled() {
  const [disabled, setDisabled] = useState(true);
  const [text, setText] = useState('Lisbon');
  const options = CITIES.filter((c) => c.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical">
      <Combobox
        name="city"
        label="City"
        value={text}
        options={options}
        disabled={disabled}
        onChange={setText}
        onSelect={(option) => setText(option.label)}
      />
      <Switch name="disabled" checked={disabled} onChange={setDisabled} label="Disabled" />
      <Text tone="muted">City: {text || 'none'}</Text>
    </Space>
  );
}
```

### In a dialog

The list opens inside the open dialog. Escape closes the list first and
keeps the text; a second Escape closes the dialog.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Combobox, Modal } from '@korzun/design/control';
import { useState } from 'react';

const FOLDERS = ['Archive', 'Drafts', 'In review', 'Published', 'Shared'];

export default function InDialog() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [folder, setFolder] = useState<string | null>(null);
  const options = FOLDERS.filter((s) => s.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Move document</Button>
      <Text tone="muted">Folder: {folder ?? 'none'}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Move to folder"
        footer={
          <Button type="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <Combobox
          name="folder"
          label="Folder"
          placeholder="Folder name…"
          value={text}
          options={options}
          onChange={setText}
          onSelect={(option) => {
            setText(option.label);
            setFolder(option.value);
          }}
        />
      </Modal>
    </Space>
  );
}
```

### Search bar

A search bar over a catalogue of projects, people and tags. `openOnFocus`
shows quick picks while the text is empty; typed text gets suggestions
under `group` headers (Type, Status, Rating, Tag), with a rating `icon` and
a “＋” `meta` on the tags, which add to the filters where the other groups
replace their own. `autoActivate` is on while there is text, so Enter picks
the first suggestion; Escape then Enter searches the text as typed. The
Clear `action` empties the text and the filters, and `fullWidth` stretches
the field across its row.

```tsx
import { Chip, Space, Text } from '@korzun/design/component';
import { Combobox, type ComboboxOption } from '@korzun/design/control';
import {
  HandLoveYouIcon,
  HandOkIcon,
  HandsClapIcon,
  SearchIcon,
  ThumbDownIcon,
  XIcon,
} from '@korzun/design/icon';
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
  { value: 'loved', label: 'Loved', group: 'Rating', icon: HandLoveYouIcon },
  { value: 'liked', label: 'Liked', group: 'Rating', icon: HandsClapIcon },
  { value: 'okay', label: 'Okay', group: 'Rating', icon: HandOkIcon },
  { value: 'disliked', label: 'Disliked', group: 'Rating', icon: ThumbDownIcon },
];
const TAGS: Filter[] = ['Design', 'Research', 'Backend', 'Marketing', 'Hiring'].map((label) => ({
  value: label.toLowerCase(),
  label,
  group: 'Tag',
  meta: '＋',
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
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `action` | [TextInputAction](../control/text-input.md#textinputaction) |  | An icon button inside the field's right end, such as a clear button, the same as [TextInput](text-input.md)'s. It does not move focus: give focus back to the field from `action` if you want it there. |
| `ariaLabel` | `string` |  | Accessible name of the field and its list when there is no visible `label`. With a `label`, the label names them and this is ignored. |
| `autoActivate` | `boolean` | `false` | Makes the first enabled option active whenever the list opens or its options change, so Enter picks it. Escape closes the list, and Enter then reaches the form. Nothing is active while `loading`. |
| `className` | `string` |  | Added last on the root. Override with `'&&'` specificity, never `!important`. |
| `disabled` | `boolean` | `false` | Greys the field out, blocks typing and keeps the list closed. A disabled field is not submitted, like a native one. |
| `emptyText` | `string` |  | Shown in the list, and announced, when `options` is empty and the text is not. Unset, an empty result closes the list. |
| `fullWidth` | `boolean` | `false` | Stretches the field to the full width of its row, as [TextInput](text-input.md)'s. |
| `label` | `string` |  | Visible label, linked to the field so it names it and the list. |
| `loading` | `boolean` | `false` | Shows a spinner and `loadingText` in the list in place of the options, and announces it. Set it while you fetch the options for the current text. The arrow keys do nothing meanwhile, since the options shown are stale. |
| `loadingText` | `string` | `'Loading…'` | The text shown, and announced, while `loading`. Translate it for a localised app. |
| `name` | `string` |  | The input's `name`, so the text submits with a surrounding `<form>`. |
| `onBlur` | `(event: FocusEvent<HTMLInputElement>) => void` |  | Called when the input loses focus, with the focus event, like [TextInput](text-input.md)'s. The list closes either way. |
| `onChange` (required) | `(text: string) => void` |  | Receives the text on every keystroke; not an event. Set `value` from it. |
| `onSelect` (required) | `(option: Exclude<`[ComboboxOption](#types)`, string>) => void` |  | Receives the chosen option when one is picked with Enter or a click, as an object with its `group`, `icon` and `meta` (a string option arrives as `{ value, label }`); the list then closes. The text is left as it is: set it here to change it. |
| `openOnFocus` | `boolean` | `false` | Opens the list when the field takes focus, and on a click in it while it is focused and closed, if there is something to show. Pass quick picks as `options` while the text is empty; see [As a search bar](#as-a-search-bar). |
| `options` (required) | [ComboboxOption](#types)`[]` |  | The suggestions for the current text, shown as given: the field does not filter them; see [Filtering](#filtering). Strings or objects; a string is its own value and label. |
| `placeholder` | `string` |  | Placeholder text for the input. |
| `prefix` | `ComponentType<IconProps>` |  | A decorative icon inside the field's left end (`prefix={SearchIcon}`), an icon component, not an element. It is hidden from screen readers, so name the field with `label` or `ariaLabel`. |
| `ref` | `Ref<HTMLInputElement>` |  | Ref to the `<input>` element, for focusing it or reading its selection. |
| `value` (required) | `string` |  | The text in the field. Controlled: the field shows this, so update it from `onChange`. |

### Types

```ts
/** An option of a `Combobox`: a string (its own value and label) or an object. */
type ComboboxOption = string | {
    /** What `onSelect` passes on. Two options may share a value only in different groups. */
    value: string;
    /** The text shown, with the match for the current text highlighted. */
    label: string;
    /** A second line under the label, in secondary text. */
    description?: string;
    /** Shown faint; the arrows skip it and a click on it does nothing. */
    disabled?: boolean;
    /** A header to show the option under: each run of consecutive options with the same `group` renders as one ARIA group named by it. Options are not reordered, so order them by group; see [Groups, icons and meta](#groups-icons-and-meta). */
    group?: string;
    /** A decorative icon before the label, an icon component, not an element. It takes the option's text colour and is hidden from screen readers. */
    icon?: ComponentType<IconProps>;
    /** Short content after the label, right-aligned: a `Chip size="sm"`, a “＋”. It is part of the option's accessible name, so keep it textual. */
    meta?: ReactNode;
};
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.bg.hover` | `rgba(0, 0, 0, 0.07)` | `rgba(255, 255, 255, 0.12)` |
| `theme.color.bg.selected` | `#dbeafe` | `rgba(23, 119, 255, 0.24)` |
| `theme.color.border.strong` | `#DDDDDD` | `#48494F` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.brand.light` | `#EFF6FF` | `rgba(23, 119, 255, 0.2)` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.danger` | `#B42318` | `#FF8E8E` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.fontFamily.body` | `system-ui, sans-serif` | `system-ui, sans-serif` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.fontSize.xs` | `0.7rem` | `0.7rem` |
| `theme.fontSize.xxs` | `0.6rem` | `0.6rem` |
| `theme.fontWeight.semibold` | `600` | `600` |
| `theme.layout.controlHeight` | `2.0625rem` | `2.0625rem` |
| `theme.lineHeight.body` | `1.3` | `1.3` |
| `theme.lineHeight.tight` | `1` | `1` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.input` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.label` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.shadow.cardStack` | `0px 2px 0px rgba(217, 217, 217, 0.2)` | `0px 2px 0px rgba(0, 0, 0, 0.4)` |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.space.xxs` | `0.125rem` | `0.125rem` |
| `theme.space.xxxxxl` | `2rem` | `2rem` |
| `theme.zIndex.base` | `1` | `1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): Search-bar props: `openOnFocus` (focus, or a click once Escape has closed it, opens the list when there is something to show), `autoActivate` (the first enabled option is active whenever the list opens or its options change, so Enter picks it; Escape then Enter submits the text; nothing is active while `loading`), `action` (an icon button in the field's right end, `TextInput`'s `action` shape) and `fullWidth`.
- **0.9.0** (2026-11-30): Options take `group` (each run of consecutive options with the same group renders under a header, as an ARIA `group` the arrows pass through), `icon` (decorative, before the label) and `meta` (right-aligned, part of the option's name), typed by the new `ComboboxOption` export. `onSelect` now receives the whole option object, `group`, `icon` and `meta` included (a superset of `{ value, label }`).
- **0.8.0** (2026-11-28): New `Combobox` (control): free text with suggestions, the WAI-ARIA combobox with list autocomplete. Takes `value`, `onChange(text)` on every key, `options` as `Select`'s (with `description` and `disabled`) shown as given, without filtering, and `onSelect({ value, label })` on Enter or a click; the match in each label is highlighted. Also `loading` (a spinner row saying `loadingText`, “Loading…” by default; the arrow keys do nothing while it shows), `emptyText`, `label`/`ariaLabel`, `placeholder`, `prefix`, `name` (the text submits with a form) and `disabled`. Escape closes the list and keeps the text; Enter with no active option is left to the form. Takes a `ref` to the input and `onBlur(event)` like `TextInput`'s (the list closes either way).

<!-- /generated:changelog -->
