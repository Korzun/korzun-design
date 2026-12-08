---
title: Chip
description: A small coloured chip for a category, status or value, optionally clickable, a link, or removable.
category: Data display
---
# Chip

<!-- generated:import -->

`import { Chip, type ChipProps, type ChipTone } from '@korzun/design/component'`

<!-- /generated:import -->

A small coloured chip (an inline-block `<span>`) for a category, status, or value:
an author, a subject, "Read only". Optionally clickable, in which case it
becomes `role="button"` with `tabIndex=0` and Enter/Space. With `to` (a route)
or `href` (any other URL, `external` for a new tab) it is an `<a>` with the
same clickable look, so middle-click and open-in-new-tab work. `onRemove` adds a
small × button after the label (named `Remove <label>`; set `removeLabel` for
non-text children), and pressing it does not fire the chip's `onClick`. On a chip that has both, the pointer, hover tint and focus ring belong to the label alone (the `<a>` on a link chip, a sibling of the ×) and stop at the ×; the × click is a normal click event that bubbles (it only does not call `onClick`).

Use something else for: an editable list of chips (`ChipsInput` in
`@korzun/design/control`, which builds on `onRemove`), an action (`Button`), a count on a nav tab
(`NavItem.badge`).

## Usage

### Choosing a tone

`ChipTone` is `keyof ChipTones`, the keys of `theme.color.chip`. There are two groups: label tones
are **domain names** (what kind of thing the tag names) and status tones are
**meanings** (what state it reports). Neither group is a set of colour names:
never pick a tone for its colour. Pick by what the tag *is*:

Status tones report a state:

| Tone | Use for |
|---|---|
| `success` | Something went well (Published, Paid). |
| `warning` | Needs attention soon (Overdue, Expiring). |
| `danger` | Something failed or is blocked (Failed, Rejected). |
| `info` | Neutral news (Scheduled, New). |
| `neutral` | A state with no category ("no change"): quiet grey. |

Label tones name a kind of thing:

| Tone | Use for |
|---|---|
| `stage` | Where an item is in a workflow the user moves it through (draft, in review, published). Not a health state. `status` is its deprecated alias, same colours, removed in 1.0. |
| `author` | A person who wrote something. |
| `series` | A series name. |
| `subject` | A subject / genre / keyword. The default. |
| `collection` | A named, ordered list a thing has a place in (a reading list such as "The 100 Best Novels"), not a series and not a keyword. |
| `book` | A book or title. |
| `entryType` | The kind of an entry or record. |
| `user` | An app user / account. |
| `rating` | A rating value. |

Note the old name clash: `status` (now `stage`) is a label tone, not a health state; for a health state use `success`/`warning`/`danger`/`info`, or `neutral` when it carries no meaning.

Each tone has its own `text`, `bg`, and `border` in both light and dark themes.

### A kind of thing with no tone

When the app tags a kind of thing that no label tone fits, give it a tone of its own rather than borrowing one: a borrowed tone makes two kinds of thing look the same, and they often sit side by side (in one suggestion list or one row of filter chips). Build it with `labelTone(hue)` from `@korzun/design/theme`, which follows the rule the library's own tones are checked against (text 4.5:1 on its tint over every surface, light and dark), add it to `color.chip` through `ThemeProvider extend`, and type it by augmenting `ChipTones`; see [Adding a label tone](../theme.md#adding-a-label-tone). Pick a hue at least 25° from the label tones in use. If the kind is general enough for other apps, ask for it in the library instead, as `collection` was.

### What a chip can hold

The children can be any content: text, a `Space`, an icon, even a block. A chip is
its own inline box (a removable one is an inline flex row of the label and the ×), so
it stays one line, the × stays beside the label, and its height and baseline match a
text-only chip of the same size, inline in text or in a `Space`.

- **Key value** (a filter): `<Space as="span" gap="xs"><Text weight="bold">Subject</Text>Adventure</Space>`. Set `removeLabel`, since the children are not a string.
- **Icon and text**: an icon 14px square before the text, with a class that lowers it by `space.xxs` and gives it `-space.xxs` block margins (`verticalAlign` and `marginBlock`), so it sits on the text and never makes the line taller. Icons take a `className`, not a `style`. An `xs` tag takes text only: its line is too short for an icon on every font.

A larger icon, or a second line of text, makes the chip taller. The Rich labels example shows both patterns.

### Styling

No `className`, no `ariaLabel`. `data-*` and `aria-*` attributes are passed to the root element: the `<span>`, or the `<a>` of a link chip without `onRemove`.

### Corners

At `md` and `sm` the corners follow surface depth: `md` in a Card or modal, `lg`
directly on a `Page`, `sm` one more level in (a `CardRow` in a Card, a Popover);
see [corners](../corners.md). `xs` keeps `sm` corners (4px) at every depth: a larger radius on a tag that small makes a pill.

## Do / don't

- Do choose `tone` by meaning, so the same kind of thing is the same colour
  everywhere.
- Do use `tone="warning"` for "Overdue".
- Do use `size="sm"` inside text rows and lists.
- Don't use `neutral` just to make a tag grey when it has a category.
- Don't use `subject` or `author` to mean warning or success.
- Don't use `info` to look like a link (it shares a hue with links; use
  `Button type="link"` for actions).
- Don't use `status` (deprecated, use `stage`); and don't use `stage` for health: use a status tone.
- Do navigate with `to` (or `href`), never `onClick` with `navigate()`, so the chip is a real link.
- Don't nest a clickable Chip inside another clickable element (Button, a
  clickable Card); both would fire.

<!-- generated:examples -->

## Examples

### Basic

Chips beside a title: the label is the child. An author chip names a person; a subject or keyword chip needs no `tone`.

```tsx
import { Space, Chip, Text } from '@korzun/design/component';

export default function Basic() {
  return (
    <Space>
      <Text weight="semibold">Middlemarch</Text>
      <Chip tone="author">George Eliot</Chip>
      <Chip>Fiction</Chip>
    </Space>
  );
}
```

### Status tones

Status tones report a state: `success`, `warning`, `danger`, `info`, and `neutral` for a state with no meaning to signal. Each tag is labelled with its tone.

```tsx
import { Chip, Text } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { Fragment } from 'react';

// Two columns, so every caption starts at the same x whatever its tag's width.
const useStyles = createUseStyles((theme: Theme) => ({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'max-content 1fr',
    alignItems: 'center',
    gap: `${theme.space.sm} ${theme.space.lg}`,
  },
}));

const TONES = [
  { tone: 'success', label: 'Published', note: 'something went well' },
  { tone: 'warning', label: 'Overdue', note: 'needs attention soon' },
  { tone: 'danger', label: 'Failed', note: 'something failed or is blocked' },
  { tone: 'info', label: 'Scheduled', note: 'neutral news' },
  { tone: 'neutral', label: 'No change', note: 'a state with no category' },
] as const;

export default function StatusTones() {
  const styles = useStyles();
  return (
    <div className={styles.grid}>
      {TONES.map(({ tone, label, note }) => (
        <Fragment key={tone}>
          <Chip tone={tone}>{label}</Chip>
          <Text tone="muted">
            {tone}: {note}
          </Text>
        </Fragment>
      ))}
    </div>
  );
}
```

### Label tones

Label tones name a kind of thing, so the same kind of thing is the same colour everywhere. `stage` is for where an item is in a workflow the user moves it through; for health use a status tone. Each tag is labelled with its tone.

```tsx
import { Chip, Text } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { Fragment } from 'react';

// Two columns, so every caption starts at the same x whatever its tag's width.
const useStyles = createUseStyles((theme: Theme) => ({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'max-content 1fr',
    alignItems: 'center',
    gap: `${theme.space.sm} ${theme.space.lg}`,
  },
}));

const TONES = [
  { tone: 'author', label: 'George Eliot', note: 'a person who wrote something' },
  { tone: 'series', label: 'Discworld', note: 'a series name' },
  { tone: 'subject', label: 'Fiction', note: 'a subject, genre or keyword' },
  {
    tone: 'collection',
    label: '100 Best Novels',
    note: 'a named, ordered list a thing has a place in',
  },
  { tone: 'book', label: 'Annual report', note: 'a document or title' },
  { tone: 'entryType', label: 'Essay', note: 'the kind of an entry or record' },
  { tone: 'user', label: 'simon', note: 'an app user or account' },
  { tone: 'rating', label: '4.5', note: 'a rating value' },
  { tone: 'stage', label: 'In review', note: 'where an item is in a workflow' },
] as const;

export default function LabelTones() {
  const styles = useStyles();
  return (
    <div className={styles.grid}>
      {TONES.map(({ tone, label, note }) => (
        <Fragment key={tone}>
          <Chip tone={tone}>{label}</Chip>
          <Text tone="muted">
            {tone}: {note}
          </Text>
        </Fragment>
      ))}
    </div>
  );
}
```

### Sizes

`md` is the regular chip and `sm` the compact one. `sm` sits inside a line of text without making the row taller.

```tsx
import { Space, Chip, Text } from '@korzun/design/component';

export default function Sizes() {
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space>
        <Chip size="md">Medium</Chip>
        <Text tone="muted">md</Text>
      </Space>
      <Space>
        <Chip size="sm">Small</Chip>
        <Text tone="muted">sm</Text>
      </Space>
      <Text>
        Chapter 12 <Chip size="sm">Fiction</Chip> <Chip size="sm">Classic</Chip> in a line of text
      </Text>
    </Space>
  );
}
```

### Clickable

`onClick` makes a tag a button: focusable, Enter and Space activate it, and hover deepens the tone. It receives no event. Here an author chip filters the list, and clearing the filter is an action, so it is a link `Button`.

```tsx
import { Space, Chip, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const authors = ['George Eliot', 'Terry Pratchett', 'Ursula K. Le Guin'];

export default function Clickable() {
  const [author, setAuthor] = useState<string | undefined>(undefined);
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        {authors.map((name) => (
          <Chip key={name} tone="author" onClick={() => setAuthor(name)}>
            {name}
          </Chip>
        ))}
        <Button type="link" onClick={() => setAuthor(undefined)}>
          Clear
        </Button>
      </Space>
      <Text tone="muted">Filter: {author ?? 'none'}</Text>
    </Space>
  );
}
```

### In a card

Compact `sm` chips in rows inside a `Card`. A kind of thing keeps its own tone; a state with no meaning to signal is `neutral`.

```tsx
import { Card, Space, Chip, Text } from '@korzun/design/component';

export default function InCard() {
  return (
    <Card title="Metadata fixes">
      <Space direction="vertical" gap="sm">
        <Space wrap gap="xs">
          <Text>Middlemarch</Text>
          <Chip size="sm" tone="author">
            George Eliot
          </Chip>
          <Chip size="sm">Fiction</Chip>
          <Chip size="sm">Classic</Chip>
        </Space>
        <Space gap="xs">
          <Text>Access</Text>
          <Chip size="sm" tone="neutral">
            Read only
          </Chip>
        </Space>
      </Space>
    </Card>
  );
}
```

### Removable

`onRemove` adds a small × button after the label. It is named `Remove <label>` for a text label (set `removeLabel` for other children or another language), and pressing it does not trigger the chip's `onClick`. For a whole editable list, use `ChipsInput`, which builds on this.

```tsx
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
```

### Clickable and removable

A chip can have both: `onClick` acts on the label alone (the pointer, the hover tint and the focus ring stop at the ×), and the × removes. Beside a plain chip, a removable one is the same height and sits on the same baseline, at both sizes and inside a line of text.

```tsx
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
```

### Tag

`size="xs"` is a tag: the smallest chip, in bold capitals with no visible border. Use it for the kind or status that leads a row, such as the type of each result.

```tsx
import { Space, Chip, Text } from '@korzun/design/component';

export default function Tag() {
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space>
        <Chip size="xs" tone="info">
          Project
        </Chip>
        <Text>Website redesign</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="user">
          Person
        </Chip>
        <Text>Sam Rivera</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="stage">
          Draft
        </Chip>
        <Text>Quarterly report</Text>
      </Space>
    </Space>
  );
}
```

### Links

`to` makes a chip a router link and `href` a plain one; `external` opens it in a new tab. Either
way it is an `<a>` with the clickable look, so middle-click and open-in-new-tab work. With
`onRemove` the link and the × are siblings, never one inside the other.

```tsx
import { Chip, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

const initial = ['Lisbon', 'Oslo', 'Kyoto'];

export default function Links() {
  const [cities, setCities] = useState(initial);
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        <Chip tone="user" to="/people/ada-lovelace">
          Ada Lovelace
        </Chip>
        <Chip tone="neutral" href="https://example.com/brief.pdf" external>
          brief.pdf
        </Chip>
      </Space>
      <Space wrap>
        {cities.map((city) => (
          <Chip
            key={city}
            to={`/cities/${city.toLowerCase()}`}
            onRemove={() => setCities(cities.filter((c) => c !== city))}
          >
            {city}
          </Chip>
        ))}
      </Space>
      <Text tone="muted">{cities.length === 0 ? 'All removed' : `${cities.length} cities`}</Text>
    </Space>
  );
}
```

### Rich labels

A chip takes any children and stays one line, with the × beside the label. A "Key value" filter is a `<Space as="span" gap="xs">` of a bold `Text` and the value. An icon in the label is 14px, lowered by `space.xxs` with `-space.xxs` block margins, so it sits on the text without making the chip taller. Icons take a `className`, not a `style`. An `xs` tag takes text only.

```tsx
import { Chip, Space, Text } from '@korzun/design/component';
import { Book2Icon, UserIcon } from '@korzun/design/icon/outline';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyles = createUseStyles((theme: Theme) => ({
  icon: {
    verticalAlign: `-${theme.space.xxs}`,
    marginBlock: `-${theme.space.xxs}`,
  },
}));

const initial = [
  { key: 'Subject', value: 'Adventure' },
  { key: 'Author', value: 'Ursula K. Le Guin' },
  { key: 'Series', value: 'Earthsea' },
];

export default function RichLabels() {
  const classes = useStyles();
  const [filters, setFilters] = useState(initial);
  const [last, setLast] = useState('none');
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        {filters.map(({ key, value }) => (
          <Chip
            key={key}
            removeLabel={`Remove ${key.toLowerCase()} filter`}
            onRemove={() => setFilters(filters.filter((f) => f.key !== key))}
          >
            <Space as="span" gap="xs">
              <Text weight="bold">{key}</Text>
              {value}
            </Space>
          </Chip>
        ))}
      </Space>
      <Space wrap>
        <Chip tone="book" onClick={() => setLast('opened the book')}>
          <Book2Icon aria-hidden width={14} height={14} className={classes.icon} /> A Wizard of
          Earthsea
        </Chip>
        <Chip
          size="sm"
          tone="author"
          onClick={() => setLast('opened the author')}
          removeLabel="Remove author"
          onRemove={() => setLast('removed the author')}
        >
          <UserIcon aria-hidden width={14} height={14} className={classes.icon} /> Ursula K. Le Guin
        </Chip>
      </Space>
      <Text tone="muted">
        {filters.length} filters · Last action: {last}
      </Text>
    </Space>
  );
}
```

### Kinds side by side

A search that mixes kinds of thing: each suggestion leads with a tag naming its kind, and each picked filter is a removable chip in that kind's tone. `collection` (a named, ordered list a book has a place in), `series` and `subject` are different kinds, so they never share a colour, even in one row.

```tsx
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
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

At most one of `onClick` (a button), `to` (a route in the app) or `href` (any other URL). A link chip is an `<a>` with the clickable look.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` |  | The label: any content, such as text, a `Space` or an icon. The chip stays one line tall with the × beside it. See [What a chip can hold](#what-a-chip-can-hold). |
| `external` | `boolean` | `false` | With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). |
| `href` | `string` |  | Render a plain `<a href>` with the clickable look, for a URL outside the app's router (a file, another site). Works without a router. |
| `onClick` | `() => void` |  | Makes it a button: `role="button"`, focusable, pointer cursor, Enter/Space activate it, and hover deepens the tone. Receives no event. Excluded with `to` and `href`. |
| `onRemove` | `() => void` |  | Adds a small × button after the label that calls this when pressed (click, Enter or Space). It does not trigger `onClick` or follow the link. The button is named by `removeLabel`. Leave it off for a read-only chip, as `ChipsInput` does while disabled. |
| `removeLabel` | `string` |  | The remove button's accessible name. Defaults to `Remove <label>` when the children are a string; set it for any other children, or in a language other than English. In development a missing one logs a console warning naming the children, once per kind of children. |
| `size` | `'xs' \| 'sm' \| 'md'` | `'md'` | `sm` is compact (tight line height) and fits inside a normal text line, so rows keep the same height with or without chips. `xs` is a tag: the smallest size, bold uppercase caps with a transparent border, for a kind or status label that leads a row (an option in a Combobox, say). |
| `to` | `string` |  | Render a react-router `<Link>` to this path with the clickable look. Needs a router above it. A modified click (Ctrl, Cmd, Shift, Alt or a non-primary button) is left to the browser. |
| `tone` | `'stage' \| 'status' \| 'author' \| 'series' \| 'subject' \| 'collection' \| 'book' \| 'entryType' \| 'user' \| 'rating' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'subject'` | Colour, from the theme's `color.chip` tokens. Status tones report a state; label tones name a kind of thing. `stage` is the label tone for where an item is in a workflow the user moves it through (draft, in review, published); `status` is its deprecated alias, same colours, removed in 1.0. See [Choosing a tone](#choosing-a-tone). |

Also accepts: `AriaAttributes`.

### Types

```ts
type ChipTone = 'stage' | 'status' | 'author' | 'series' | 'subject' | 'collection' | 'book' | 'entryType' | 'user' | 'rating' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.chip.author.bg` | `rgba(26,122,82,0.08)` | `rgba(52,211,153,0.16)` |
| `theme.color.chip.author.border` | `rgba(26,122,82,0.22)` | `rgba(52,211,153,0.30)` |
| `theme.color.chip.author.text` | `#1a7a52` | `#7EE6B4` |
| `theme.color.chip.book.bg` | `rgba(14, 107, 125, 0.08)` | `rgba(45, 170, 190, 0.18)` |
| `theme.color.chip.book.border` | `rgba(14, 107, 125, 0.22)` | `rgba(45, 170, 190, 0.32)` |
| `theme.color.chip.book.text` | `#0e6b7d` | `#7FD0DE` |
| `theme.color.chip.collection.bg` | `rgba(91, 108, 2, 0.08)` | `rgba(132, 155, 17, 0.16)` |
| `theme.color.chip.collection.border` | `rgba(91, 108, 2, 0.22)` | `rgba(132, 155, 17, 0.3)` |
| `theme.color.chip.collection.text` | `#5b6c02` | `#b5c87d` |
| `theme.color.chip.danger.bg` | `rgba(255, 77, 79, 0.08)` | `rgba(255, 77, 79, 0.16)` |
| `theme.color.chip.danger.border` | `rgba(255, 77, 79, 0.22)` | `rgba(255, 77, 79, 0.3)` |
| `theme.color.chip.danger.text` | `#D9373e` | `#FF8E8E` |
| `theme.color.chip.entryType.bg` | `rgba(192, 65, 94, 0.08)` | `rgba(192, 65, 94, 0.18)` |
| `theme.color.chip.entryType.border` | `rgba(192, 65, 94, 0.22)` | `rgba(192, 65, 94, 0.32)` |
| `theme.color.chip.entryType.text` | `#c0415e` | `#E89BAC` |
| `theme.color.chip.info.bg` | `rgba(23, 119, 255, 0.08)` | `rgba(54, 150, 254, 0.18)` |
| `theme.color.chip.info.border` | `rgba(23, 119, 255, 0.24)` | `rgba(54, 150, 254, 0.36)` |
| `theme.color.chip.info.text` | `#0758d9` | `#87BAFF` |
| `theme.color.chip.neutral.bg` | `rgba(110, 110, 110, 0.08)` | `rgba(156, 161, 171, 0.16)` |
| `theme.color.chip.neutral.border` | `rgba(110, 110, 110, 0.22)` | `rgba(156, 161, 171, 0.3)` |
| `theme.color.chip.neutral.text` | `#5E5E5E` | `#A8ADB6` |
| `theme.color.chip.rating.bg` | `rgba(181,69,27,0.08)` | `rgba(181,69,27,0.18)` |
| `theme.color.chip.rating.border` | `rgba(181,69,27,0.22)` | `rgba(181,69,27,0.32)` |
| `theme.color.chip.rating.text` | `#b5451b` | `#F2A07B` |
| `theme.color.chip.series.bg` | `rgba(26,95,168,0.08)` | `rgba(96,165,250,0.16)` |
| `theme.color.chip.series.border` | `rgba(26,95,168,0.22)` | `rgba(96,165,250,0.30)` |
| `theme.color.chip.series.text` | `#1a5fa8` | `#8EC3F5` |
| `theme.color.chip.stage.bg` | `rgba(109,63,192,0.08)` | `rgba(167,139,250,0.16)` |
| `theme.color.chip.stage.border` | `rgba(109,63,192,0.22)` | `rgba(167,139,250,0.30)` |
| `theme.color.chip.stage.text` | `#6d3fc0` | `#C9B0F2` |
| `theme.color.chip.status.bg` | `rgba(109,63,192,0.08)` | `rgba(167,139,250,0.16)` |
| `theme.color.chip.status.border` | `rgba(109,63,192,0.22)` | `rgba(167,139,250,0.30)` |
| `theme.color.chip.status.text` | `#6d3fc0` | `#C9B0F2` |
| `theme.color.chip.subject.bg` | `rgba(138,94,0,0.08)` | `rgba(217,168,67,0.16)` |
| `theme.color.chip.subject.border` | `rgba(138,94,0,0.22)` | `rgba(217,168,67,0.30)` |
| `theme.color.chip.subject.text` | `#8a5e00` | `#E8C879` |
| `theme.color.chip.success.bg` | `rgba(22, 163, 74, 0.08)` | `rgba(34, 197, 94, 0.16)` |
| `theme.color.chip.success.border` | `rgba(22, 163, 74, 0.22)` | `rgba(34, 197, 94, 0.3)` |
| `theme.color.chip.success.text` | `#15803d` | `#86EFAC` |
| `theme.color.chip.user.bg` | `rgba(162,58,149,0.08)` | `rgba(162,58,149,0.16)` |
| `theme.color.chip.user.border` | `rgba(162,58,149,0.22)` | `rgba(162,58,149,0.30)` |
| `theme.color.chip.user.text` | `#a23a95` | `#E7A6DA` |
| `theme.color.chip.warning.bg` | `rgba(234,179,8,0.16)` | `rgba(234,179,8,0.20)` |
| `theme.color.chip.warning.border` | `rgba(202,138,4,0.40)` | `rgba(234,179,8,0.42)` |
| `theme.color.chip.warning.text` | `#854d0e` | `#FDE047` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.fontSize.xs` | `0.7rem` | `0.7rem` |
| `theme.fontSize.xxs` | `0.6rem` | `0.6rem` |
| `theme.fontWeight.bold` | `700` | `700` |
| `theme.fontWeight.medium` | `500` | `500` |
| `theme.letterSpacing.caps` | `0.06em` | `0.06em` |
| `theme.lineHeight.tight` | `1` | `1` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxs` | `0.125rem` | `0.125rem` |
| `theme.space.xxxs` | `0.1rem` | `0.1rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.16.0** (2026-12-04): New label tone `collection`, for a named, ordered list a thing has a place in (a reading list such as "The 100 Best Novels"), so it no longer has to borrow `subject` and look like a keyword. Olive (light text `#5b6c02`, dark `#b5c87d`), in the widest gap between the label hues: between `subject`'s amber and `author`'s green, far from `series`' blue, so the three read as different kinds in one suggestion list or row of filter chips. Text holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader` in both modes. No existing tone changes colour.
- **0.12.0** (2026-12-02): A chip takes any children and stays one line. Before, a chip was an inline `<span>` built on inline flow, so a block-level child (a `<Space as="span">`, which is `display: flex`, or a `div`) broke it across lines and a removable chip's × dropped under the label (Bookplate's library search bar). Now a plain chip is `inline-block` and a removable one an `inline-flex` row of the label and the × (`gap: space.xxs` in place of the ×'s left margin). Pointer, hover, focus rings, the touch overlay and the depth radii are unchanged. A real-browser test (`chip.layout.test.tsx`) checks every size and kind with a "Key value" `Space` label and with key + icon + value. The docs now show both patterns, including the inline icon (14px, lowered by `space.xxs` with `-space.xxs` block margins; an `xs` tag takes text only).
  - Geometry, in a flex row (`Space`, the usual place): unchanged at the default line height. Under an inherited line height other than `normal` an md chip used to grow with it (29px at 1.6); it is now 23px everywhere, since the root sets `line-height: normal` (sm and xs keep `lineHeight.tight`).
  - Geometry, inline in running text: a chip is now one inline box, so its padding and border count in the line's height. An md chip makes its line 23px (before, the chip was 22px and its padding overlapped the lines above and below); sm and xs add under 1px to a 16px line at `normal` line height and nothing at 1.3. Chip heights are now the same inline and in a row (md 23px, sm 16.4px, xs 13.6px; inline they were 22, 16.2 and 14px).
- **0.10.0** (2026-12-01): **Breaking (TypeScript):** `ChipProps`, `CardProps` and `CardRowProps` are now union types (was an interface for Chip, object types for Card and CardRow), so `interface X extends ChipProps` no longer compiles (TS2312); write a `type` intersection instead (`type X = ChipProps & { … }`). Runtime behaviour is unchanged.
- **0.10.0** (2026-12-01): New `size="xs"`, a tag: `fontSize.xxs`, bold, uppercase with `letterSpacing.caps`, `radius.sm`, padding `1px` by `space.sm`, tight line height and a transparent border on every tone. For a kind or status label that leads a row, such as a Combobox option. Light-mode `entryType`, `success` and `danger` text is under 4.5:1 on `bg.card` at this size; their colours are unchanged.
- **0.10.0** (2026-12-01): New `to` (a router path) and `href` (with `external`, which adds `target="_blank" rel="noopener noreferrer"`): the chip renders an `<a>` with the clickable look (pointer, hover tint, focus ring). Both exclude `onClick` in the types. `ChipProps` is now a union type. A plain click stops propagation; a modified click is left to the browser. With `onRemove`, the `<a>` and the × are siblings inside the chip's `<span>`.
- **0.9.0** (2026-11-30): Passes `data-*` and `aria-*` attributes to its root element. New tone `stage` (where an item is in a workflow the user moves it through: draft, in review, published), the same colours as `status`; `status` still works but is deprecated and goes in 1.0. New token `color.chip.stage`; `color.chip.status` is the same object.
- **0.8.0** (2026-11-28): New `Chip` `onRemove` and `removeLabel`: a × button after the label, named `Remove <label>` for a text label (a development warning asks for `removeLabel` otherwise), with the theme focus ring and a larger touch target on touch screens. A removable chip is the same height and sits on the same baseline as a plain one, at both sizes and inside a line of text (a plain chip is unchanged), and on a touch screen its × has a 24x24px hit area that starts at the × and grows right into the chip's edge, so it never covers a clickable label. A chip with `onClick` shows the theme focus ring on keyboard focus; with `onRemove` too, the pointer, hover tint and ring belong to the label and stop at the ×. The development warning names the children (for example `<b>`) and is logged once per kind of children, from an effect. `ChipsInput` now draws its chips with it; they look and behave as before.
- **0.7.0** (2026-11-28): **Breaking:** `Tag` is renamed `Chip` (`TagProps` → `ChipProps`, `TagTone` → `ChipTone`), so it shares a name with `ChipsInput` and the `color.chip` tokens it draws from. Props and look are unchanged.
- **0.7.0** (2026-11-28): **Breaking:** `chipColor` is renamed `tone` and takes a `ChipTone`, as `Chip` does; the `ChipColor` type is removed (use `ChipTone` from `@korzun/design/component`).
- **0.7.0** (2026-11-28): Corners follow surface depth, like `Button` and `Select`: `lg` directly on a `Page`, `md` in a Card or Dialog (unchanged), `sm` two or more levels in (a nested Card, a `CardRow` or `Surface` in a Card, a Popover). A field's shaded row and the field in it take the same radius; `ChipsInput` chips and a horizontal `Switch`'s `inset` track are a step squarer than their box. With no surface above, each keeps its 0.6.0 look. **Visible changes:** fields and Tags placed directly on a Page get 16px corners, and Tags inside a `CardRow` in a Card get 4px. A text field, `ChipsInput` box or field label directly on a Page also moves its text 16px in from the edge (8px elsewhere), the inset `Button` keeps, so it clears the deeper corner.
- **0.7.0** (2026-11-28): `color.chip.neutral` text is a step stronger, so a neutral Tag or chip holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader`: light `#5E5E5E` (was `#6E6E6E`, 4.0:1 over `cardHeader`), dark `#A8ADB6`, the mode's `text.description` (was `#9CA1AB`, 4.47:1 over `page`). Fill and border are unchanged.
- **0.1.0** (2026-11-21): `Tag` status tones: `success`, `warning` (yellow, stronger fill), `danger`, `info` (brand blue). New `color.warning` and `color.info` solid colours. Status tones report state; label tones name things. No visual change to existing tags.
- **0.0.3** (2026-11-21): `Tag` takes a `tone` prop that picks any `theme.color.chip` token (`status`, `author`, `series`, `subject`, `book`, `entryType`, `user`, `rating`, `neutral`) for text, background and border. It defaults to `subject`, so existing tags look the same. The clickable hover now comes from the tone too; with `subject` in light mode it matches the old amber.
- **0.0.3** (2026-11-21): New `color.chip.neutral` token: a quiet grey built from each mode's muted text colour (light 0.08 / 0.22 alphas, dark 0.16 / 0.30, matching the other chips in each mode).
- **0.0.3** (2026-11-21): `TagTone` type exported from the package root and `/component`.

<!-- /generated:changelog -->
