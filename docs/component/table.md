---
title: Table
description: A generic data table that scrolls in its own box on a wide screen and stacks each row, labelled, on a phone.
category: Data display
---
# Table

<!-- generated:import -->

`import { Table, type TableColumn, type TableProps } from '@korzun/design/component'`

<!-- /generated:import -->

A generic data table: pass `columns` and `rows` and it draws a box
with a header row and a row per item. On a wide screen it scrolls sideways
inside its own box when it is too wide; on a phone each row stacks, with every
value labelled by its column title.

Use something else for: a short list of items with actions (`CardRow`), a
list of name and value pairs (`MetaLine`), a layout grid (`Space`). A table is for data with the same fields in every row.

## Usage

### Columns and rows

Each column has a `key` and a `title`. By default a cell shows the row's field
named by `key`; `render(row, index)` draws it instead, for a `Chip` or a
`Button`. A missing value (`null` or `undefined`) shows a dash; `0`, `false`
and `''` show as themselves. Type the table with its row type
(`<Table<Book> … />`) to check `render` and `rowKey`.

### `rowKey`

Name the field that identifies a row (`rowKey="id"`), or pass a function that
returns a unique string (`rowKey={(row, i) => row.isbn}`). It must be unique
and stable, as a React key is.

### Phone layout, `label` and `wide`

Below the mobile breakpoint the header is hidden for sighted users and each
row becomes a block: short cells share a line, each prefixed by its column
`title` and a colon. `label` renames that prefix, and `label: false` shows the
value bare (for a button). `wide: true` gives a cell the full width of the
stacked row, for a long description. Pass `ariaLabel` to name the table for
screen readers.

### Empty

With no rows the header stays. `empty` fills one row across all columns; omit
it and the table shows the header only.

### Scrolling and `minWidth`

The table never widens the page: it scrolls inside its box. `minWidth`
(`'40rem'`) keeps columns readable by making the table that wide on a wide
screen before it scrolls. A phone ignores it, because rows stack there.
`width` on a column sets its heading's width, `nowrap` keeps a value on one
line and `align: 'end'` right-aligns numbers.

### Frame and corners

On the page the table is framed: a `border.default` hairline, `bg.card` and
corners that follow where it sits (`radius.lg` on the page, `md` in a
Surface, `sm` deeper). Inside a Card, Modal or other surface it is bare: no
border, no background, square corners, so the card is the only box. `framed`
overrides either way: `framed` draws the frame in a Card, `framed={false}`
removes it on the page. A control in a cell sits one level deeper than the
table. See [corners](../corners.md).

### Tiles

`variant="tiles"` draws each row as a shaded tile (`bg.cardHeader`, the padding
of a Switch row) with `space.sm` between them, and quiet column headings with
no shade, sitting `space.sm` over the first tile. A tile's corners follow
depth ([corners](../corners.md)): `radius.md` on the page or in a card, `sm`
two levels in and deeper. It is for a settings matrix of toggles: use
`rowHeader` on the column naming the row, `align: 'end'` on the toggle
columns, and give each Switch an `ariaLabel` of "row (column)". Tiles are
never framed (`framed` is ignored) and never stack: `stack` is ignored, the
header row stays on a phone and the table scrolls sideways when it must.

## Do / don't

- Do use one table per dataset, with the same fields in every row.
- Do right-align numeric columns with `align: 'end'`.
- Don't use a table for layout; use `Space`.

<!-- generated:examples -->

## Examples

### Basic

Columns name a field of each row; `rowKey` names the field that identifies a row. Values show as text, and a missing one shows a dash.

```tsx
import { Table } from '@korzun/design/component';

const books = [
  { id: 1, title: 'Middlemarch', author: 'George Eliot', year: 1871 },
  { id: 2, title: 'Persuasion', author: 'Jane Austen', year: 1817 },
  { id: 3, title: 'Villette', author: 'Charlotte Brontë', year: 1853 },
  { id: 4, title: 'Anonymous pamphlet', author: null, year: 1790 },
];

export default function Basic() {
  return (
    <Table
      ariaLabel="Books"
      rowKey="id"
      rows={books}
      columns={[
        { key: 'title', title: 'Title' },
        { key: 'author', title: 'Author' },
        { key: 'year', title: 'Year' },
      ]}
    />
  );
}
```

### Custom cells

`render` draws a cell from its row. A `Chip` shows a status, and a link `Button` in a cell sits one surface level deeper than the table, so its corners step down.

```tsx
import { Table, Chip } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

type Book = { id: number; title: string; status: 'reading' | 'finished' | 'unread' };

const books: Book[] = [
  { id: 1, title: 'Middlemarch', status: 'reading' },
  { id: 2, title: 'Persuasion', status: 'finished' },
  { id: 3, title: 'Villette', status: 'unread' },
];

export default function CustomCells() {
  return (
    <Table<Book>
      ariaLabel="Reading list"
      rowKey="id"
      rows={books}
      columns={[
        { key: 'title', title: 'Title', wide: true },
        {
          key: 'status',
          title: 'Status',
          render: (book) => (
            <Chip tone={book.status === 'finished' ? 'success' : 'neutral'} size="sm">
              {book.status}
            </Chip>
          ),
        },
        {
          key: 'open',
          title: 'Open',
          label: false,
          render: (book) => (
            <Button type="link" onClick={() => undefined}>
              {`Open ${book.title}`}
            </Button>
          ),
        },
      ]}
    />
  );
}
```

### Empty

With no rows the header stays and `empty` fills one full-width row. Without `empty` the table shows its header only.

```tsx
import { Table } from '@korzun/design/component';

type Book = { id: number; title: string; author: string };

export default function Empty() {
  return (
    <Table<Book>
      ariaLabel="Books"
      rowKey="id"
      rows={[]}
      empty="No books yet. Upload an EPUB to start your library."
      columns={[
        { key: 'title', title: 'Title' },
        { key: 'author', title: 'Author' },
      ]}
    />
  );
}
```

### Inside a card

A table in a `Card` has no frame of its own: it sits on the card's surface with no border, no background and square corners, so the card is the only box. Pass `framed` to draw the frame again, with corners one step down (`md`).

```tsx
import { Card, Space, Table } from '@korzun/design/component';

const projects = [
  { id: 1, name: 'Website redesign', owner: 'Ada Lovelace' },
  { id: 2, name: 'Mobile app', owner: 'Grace Hopper' },
];

const columns = [
  { key: 'name', title: 'Project' },
  { key: 'owner', title: 'Owner' },
];

export default function InsideACard() {
  return (
    <Space direction="vertical">
      <Card title="Active projects">
        <Table ariaLabel="Active projects" rowKey="id" rows={projects} columns={columns} />
      </Card>
      <Card title="Framed">
        <Table ariaLabel="Framed projects" rowKey="id" rows={projects} columns={columns} framed />
      </Card>
    </Space>
  );
}
```

### Numbers

`align: 'end'` right-aligns a numeric column, header included, so digits line up. `nowrap` keeps a value on one line.

```tsx
import { Table } from '@korzun/design/component';

const books = [
  { id: 1, title: 'Middlemarch', pages: 880, chapters: 86 },
  { id: 2, title: 'Persuasion', pages: 249, chapters: 24 },
  { id: 3, title: 'Villette', pages: 560, chapters: 42 },
];

export default function Numbers() {
  return (
    <Table
      ariaLabel="Book lengths"
      rowKey="id"
      rows={books}
      columns={[
        { key: 'title', title: 'Title', wide: true },
        { key: 'pages', title: 'Pages', align: 'end', nowrap: true },
        { key: 'chapters', title: 'Chapters', align: 'end', nowrap: true },
      ]}
    />
  );
}
```

### Settings matrix

`variant="tiles"` draws each row as a shaded tile with a gap between, the way a Switch sits in a card, and quiet column headings above. It has no frame and never stacks, so the headings stay over their toggles on a phone and the table scrolls sideways if it must. `rowHeader` makes the event column `<th scope="row">` and `hideTitle` keeps its "Event" heading for screen readers only, since each tile names itself, `align: 'end'` puts the headings over the toggles, and each Switch is named "event (channel)", so a screen reader hears both.

```tsx
import { Card, Table } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

const events = ['Comment on my post', 'New follower', 'Weekly digest'] as const;
const channels = ['Email', 'Push'] as const;
type Event = (typeof events)[number];
type Channel = (typeof channels)[number];
type Row = { event: Event };

export default function SettingsMatrix() {
  const [on, setOn] = useState<Record<string, boolean>>({
    'Comment on my post:Email': true,
    'Comment on my post:Push': true,
    'New follower:Push': true,
    'Weekly digest:Email': true,
  });
  const toggle = (event: Event, channel: Channel, value: boolean) =>
    setOn((prev) => ({ ...prev, [`${event}:${channel}`]: value }));

  return (
    <Card title="Notifications">
      <Table<Row>
        ariaLabel="Notification settings"
        variant="tiles"
        rowKey="event"
        rows={events.map((event) => ({ event }))}
        columns={[
          { key: 'event', title: 'Event', rowHeader: true, hideTitle: true },
          ...channels.map((channel) => ({
            key: channel,
            title: channel,
            align: 'end' as const,
            render: ({ event }: Row) => (
              <Switch
                name={`${event}-${channel}`}
                ariaLabel={`${event} (${channel})`}
                checked={on[`${event}:${channel}`] ?? false}
                onChange={(value) => toggle(event, channel, value)}
              />
            ),
          })),
        ]}
      />
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` |  | The table's accessible name, announced by screen readers. |
| `className` | `string` |  | Extra class on the scrolling box, merged after the component's own. |
| `columns` (required) | [TableColumn](#tablecolumn)`<Row>[]` |  | The columns, in order. |
| `empty` | `ReactNode` |  | Shown in one full-width row when `rows` is empty. Without it the table shows its header only. |
| `framed` | `boolean` |  | Draws the box: a `border.default` hairline, `bg.card` and corners that follow depth. Defaults to on the page and off inside a Card, Modal or Surface, where the table sits on the surface around it; `framed` brings the frame back there. Ignored by `variant="tiles"`, which is never framed. |
| `minWidth` | `string` |  | A CSS minimum width for the table; feed it from tokens, as ``minWidth={`calc(${theme.layout.controlHeight} * 12)`}`` with `useTheme()`. It scrolls inside its box when narrower. A phone ignores it unless `stack={false}`. |
| `rowKey` (required) | `keyof Row \| ((row: Row, index: number) => string)` |  | What identifies a row: one of its fields, or a function returning a unique string. |
| `rows` (required) | `readonly Row[]` |  | The data, one row each. |
| `stack` | `boolean` | `true` | Stack each row on a phone (the default). `false` keeps the grid and the visible header row on a phone and scrolls sideways when it must, for a matrix of toggles. @default true |
| `variant` | `'grid' \| 'tiles'` | `'grid'` | `'grid'` is a ruled table. `'tiles'` draws each row as a shaded tile with a gap between, for a settings matrix of toggles: tile corners that follow depth (`md` on the page or in a card, `sm` deeper), quiet column headings close over the first tile, no frame, and it never stacks, so `stack` is ignored and the header row stays on a phone (the table scrolls sideways when it must). @default 'grid' |

### TableColumn

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `align` | `'start' \| 'end'` |  | Where the cell's content sits; `'end'` right-aligns numbers. Defaults to `'start'`. |
| `hideTitle` | `boolean` |  | Keeps the heading for screen readers but draws none, for a column whose cells name themselves, such as a `rowHeader` column in a settings matrix. The column keeps its place. |
| `key` (required) | `string` |  | The field of the row this column shows by default, and the column's identity. |
| `label` | `string \| false` |  | What names a value on a phone, where the headings are hidden. Defaults to `title`; `false` shows the value bare. |
| `nowrap` | `boolean` |  | Keeps the cell's text on one line. |
| `render` | `(row: Row, index: number) => ReactNode` |  | Draws the cell instead of the row's `key` field. Receives the row and its index. |
| `rowHeader` | `boolean` |  | Renders this column's cells as `<th scope="row">`, so a control in another column is announced with its row. Use on one column, the one naming the row. |
| `title` (required) | `string` |  | The column heading. On a phone it also labels each value, unless `label` says otherwise. |
| `wide` | `boolean` |  | Takes a stacked row's full width on a phone, for a long description. |
| `width` | `string` |  | A CSS width for the heading cell (`'35%'`, `'8rem'`), on a wide screen. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.breakpoint.normal` | `@media (min-width: 641px)` | `@media (min-width: 641px)` |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.light` | `#e5e7eb` | `#333439` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.fontWeight.medium` | `500` | `500` |
| `theme.fontWeight.semibold` | `600` | `600` |
| `theme.lineHeight.body` | `1.3` | `1.3` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.10.0** (2026-12-01): **Breaking:** the frame follows depth. Before, every Table drew a `border.default` border, `bg.card` and rounded corners. Now it does only on the page (no surface above, or depth 0); inside a Card, Modal or Surface it has no border, no background and `border-radius: 0`. New `framed` (`boolean`, default `depth === 0`): `framed` restores the frame inside a surface and `framed={false}` removes it on the page.
- **0.10.0** (2026-12-01): New `variant` (`'grid' | 'tiles'`, default `'grid'`). `tiles` draws each row as a `bg.cardHeader` tile, `space.sm` apart, whose ends follow depth (`radius.md` at depth 0 and 1, `sm` deeper), and quiet column headings (`fontSize.sm`, `text.secondary`, medium weight, no background, no bottom padding, so they sit `space.sm` over the first tile) with the same horizontal padding as the cells, for a settings matrix of Switches. A `rowHeader` cell takes the label recipe's size and colour. Tile cells are centred and a control in one sits mid-line, so a tile is its Switch plus padding, with no baseline gap under it. Tiles are never framed and never stack, so `stack` is ignored.
- **0.10.0** (2026-12-01): New column field `hideTitle`: the heading stays for screen readers but is not drawn, and the column keeps its place. For a column whose cells name themselves, such as the `rowHeader` column of a settings matrix.
- **0.9.0** (2026-11-30): New `stack` (default `true`): `stack={false}` keeps the grid and the visible header row on a phone and scrolls sideways when it must, for a settings matrix, instead of stacking each row. New `TableColumn.rowHeader`: that column's cells render as `<th scope="row">`, so a control in another column is announced with its row and column. Existing tables are unchanged.
- **0.7.0** (2026-11-28): New `Table` (component): a generic data table. `columns` name a row field or `render` a cell, `rowKey` is a field name or a function, and `empty` shows one full-width row when there are no rows. It scrolls inside its own bordered box on a wide screen (`minWidth` sets a minimum width there only), and on a phone each row stacks with every value labelled by its column title (`label`, `wide`). `nowrap`, `align: 'end'` and `width` shape the cells. Its corners follow surface depth, and a control in a cell sits one level deeper. Falsy values (`0`, `false`, `''`) show as themselves; only `null` and `undefined` show a dash.

<!-- /generated:changelog -->
