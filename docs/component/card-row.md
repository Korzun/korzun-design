---
title: CardRow
description: A compact card-shell row for a stack of list items, optionally clickable or a link.
category: Layout
---
# CardRow

<!-- generated:import -->

`import { CardRow, type CardRowProps } from '@korzun/design/component'`

<!-- /generated:import -->

A card-shell row (card background, border, stacked shadow, compact 6px
padding, or `space.xl` with `size="large"`) that sits on the page or in a Card, for a stack of list items. Optionally
clickable, or a link (`to` or `href` with a `linkLabel`).

Use something else for: a shaded row inside a `Card` body (a row built on
`theme.recipe.row`), a section split (`Divider`), a key/value line
(`MetaLine` with labelled pairs). Bookplate's book and series rows are link `CardRow`s with a cover in the corner.

## Usage

### Styling

No `className`, no `ariaLabel`, no `role`.

A clickable row (`onClick`, `to` or `href`) shows a `border.hover` border under the pointer; a plain row does not, and in a clickable `Card` only the row lights up.

### Size

`size` sets the padding. `small`, the default, is a compact 6px, for a row with a cover or
thumbnail in its corner, whose curve follows the row's (see
[A cover in the corner](#a-cover-in-the-corner)). `large` is `space.xl`, a large `Card`'s
body padding, for a row of text only, so its text has room and lines up with the cards
beside it. `useCornerRadius()` inside a large row subtracts the larger inset.


### Surprising behaviour

- **Not keyboard-reachable.** With `onClick` it still gets no `role="button"`
  and no `tabIndex`, so it cannot be focused; the Enter/Space handler only
  fires for keys bubbling from a focused child, and Space is not
  `preventDefault`ed (the page scrolls). For a keyboard-accessible clickable
  row, put a real control (`Button type="link"`) inside it.

### Link rows

`to` (a route) or `href` (any other URL, `external` for a new tab) puts an `<a>`
first in the row, with no visible text: `linkLabel` is its accessible name, and
is a type error to leave out. The link's `::after` overlay covers the row, so a
click anywhere follows it, but the row is never wrapped in the `<a>`: controls
in it are raised above the overlay (`position: relative`, `z-index:
zIndex.base`) and keep their own clicks. Tab reaches the link first, then the
controls. The focus ring is drawn on the whole row while the link has
keyboard focus (`:focus-within` where `:has()` is unsupported). `onClick` is a type error with `to` or `href`.

### Corners

Follows depth: 16px (`radius.lg`) on the page, 8px (`md`) in a Card, `sm`
deeper. Content inside it steps down one level. See [corners](../corners.md).

Content in the row's corner, against its padding on both sides (a cover, the
tallest thing in the row), takes `useCornerRadius()` instead, called inside the
row: the row's radius minus its 7px inset (1px border, 6px padding), so 9px on
the page, 1px in a Card and 0 deeper. See [A cover in the corner](#a-cover-in-the-corner).

## Do / don't

- Place it on the page or inside a `Card`; its corners follow.
- Do give a cover or thumbnail in the row's corner `useCornerRadius()`; don't subtract the row's padding yourself.
- Don't rely on `onClick` as the only way to reach an action from the keyboard.
- Do make a row that opens a page a link row (`to` or `href`), never `onClick` with `navigate()`: it is focusable and middle-click works.

<!-- generated:examples -->

## Examples

### Basic

A stack of compact rows on the page. With `onClick` a row gets a pointer cursor and a
`border.hover` border under the pointer, and fires on click, but it cannot be focused, so each row also holds a link `Button` with an `ariaLabel`:
the keyboard-reachable way to the same action. A row without `onClick` is plain content.

```tsx
import { CardRow, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const uploads = ['middlemarch.epub', 'persuasion.epub', 'villette.epub'];

export default function Basic() {
  const [opened, setOpened] = useState<string | undefined>();
  return (
    <Space direction="vertical">
      {uploads.map((fileName) => (
        <CardRow key={fileName} onClick={() => setOpened(fileName)}>
          <Space justify="between">
            <Text>{fileName}</Text>
            <Button type="link" ariaLabel={`Open ${fileName}`} onClick={() => setOpened(fileName)}>
              Open
            </Button>
          </Space>
        </CardRow>
      ))}
      <CardRow>
        <Text>Not clickable</Text>
      </CardRow>
      <Text tone="muted">Opened: {opened ?? 'nothing yet'}</Text>
    </Space>
  );
}
```

### On the page and in a Card

A row's corner follows where it sits: `lg` (16px) on the page, `md` (8px) inside a Card. The
content inside a row steps down one level too.

```tsx
import { Card, CardRow, Space, Text } from '@korzun/design/component';

export default function Depth() {
  return (
    <Space direction="vertical">
      <CardRow>
        <Text>On the page (16px)</Text>
      </CardRow>
      <Card title="Card">
        <CardRow>
          <Text>In a Card (8px)</Text>
        </CardRow>
      </Card>
    </Space>
  );
}
```

### Link rows

`to` (or `href`) with a `linkLabel` makes the whole row a link: the `<a>` has no visible text,
so `linkLabel` names it, and its overlay covers the row; the border turns `border.hover` under
the pointer. A `Button` in the row sits above the overlay and keeps its own click. Tab reaches
the row's link first, then the Button.

```tsx
import { CardRow, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const files = ['roadmap.pdf', 'budget.xlsx', 'minutes.docx'];

export default function LinkRows() {
  const [shared, setShared] = useState<string | undefined>();
  return (
    <Space direction="vertical">
      {files.map((fileName) => (
        <CardRow key={fileName} to={`/files/${fileName}`} linkLabel={`Open ${fileName}`}>
          <Space justify="between">
            <Text>{fileName}</Text>
            <Button type="link" ariaLabel={`Share ${fileName}`} onClick={() => setShared(fileName)}>
              Share
            </Button>
          </Space>
        </CardRow>
      ))}
      <Text tone="muted">Shared: {shared ?? 'nothing yet'}</Text>
    </Space>
  );
}
```

### A cover in the corner

A cover is the tallest thing in its row, so it sits against the row's padding on three sides, in
the row's corners. It takes `useCornerRadius()`, called inside the row: the row's radius minus
its 7px inset, so its curve follows the row's. That is 9px on the page and 1px in a Card.

```tsx
import { Card, CardRow, Space, Text, useCornerRadius } from '@korzun/design/component';
import { createUseStyles } from '@korzun/design/theme';

const useStyle = createUseStyles({
  cover: {
    display: 'block',
    width: 48,
    height: 72,
    objectFit: 'cover',
    borderRadius: ({ radius }: { radius: string }) => radius,
  },
});

const coverOf = (hue: number) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="144"><rect width="96" height="144" fill="hsl(${hue} 45% 40%)"/><rect x="12" y="24" width="72" height="4" fill="hsl(${hue} 60% 85%)"/><rect x="12" y="34" width="48" height="4" fill="hsl(${hue} 60% 85%)"/></svg>`
  );

/** Rendered inside a CardRow, so the hook reads that row's corner. */
const Cover = ({ hue, title }: { hue: number; title: string }) => {
  const styles = useStyle({ radius: useCornerRadius() });
  return <img className={styles.cover} src={coverOf(hue)} alt={`Cover of ${title}`} />;
};

const Book = ({ hue, title, author }: { hue: number; title: string; author: string }) => (
  <CardRow>
    <Space align="start">
      <Cover hue={hue} title={title} />
      <Space direction="vertical" gap="xxs">
        <Text>{title}</Text>
        <Text size="sm" tone="muted">
          {author}
        </Text>
      </Space>
    </Space>
  </CardRow>
);

export default function CoverInCorner() {
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          On the page: 16px row, 9px cover
        </Text>
        <Book hue={20} title="Middlemarch" author="George Eliot" />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          In a Card: 8px row, 1px cover
        </Text>
        <Card title="Shelf">
          <Book hue={210} title="Villette" author="Charlotte Brontë" />
        </Card>
      </Space>
    </Space>
  );
}
```

### Rows of text

`size="large"` pads a row like a large card's body (`space.xl`), for rows of text
with nothing in the corner: a list of link rows on the page, each a name and a
line of detail. The default compact padding is for a row with a cover in its corner.

```tsx
import { CardRow, MetaLine, Space, Text } from '@korzun/design/component';

const assistants = [
  { id: 'claude', name: 'Claude', detail: ['Last used 4 hours ago', '9 calls this week'] },
  { id: 'code', name: 'Claude Code', detail: ['Last used 2 hours ago', '4 calls this week'] },
];

export default function TextRows() {
  return (
    <Space direction="vertical" gap="sm">
      {assistants.map((a) => (
        <CardRow key={a.id} size="large" to={`/assistants/${a.id}`} linkLabel={`Open ${a.name}`}>
          <Space direction="vertical" gap="xs">
            <Text weight="medium">{a.name}</Text>
            <Text size="sm" tone="muted">
              <MetaLine separator="·" items={a.detail} />
            </Text>
          </Space>
        </CardRow>
      ))}
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

A row is plain, clickable (`onClick`), or a link (`to` or `href`, which need a `linkLabel`). See [Link rows](#link-rows).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | Row content. It sits one surface level deeper than the row. Controls in it stay above a link row's overlay and keep their own clicks. |
| `external` | `boolean` | `false` | With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). |
| `href` | `string` |  | Render a plain `<a href>` whose overlay covers the row, for a URL outside the app's router. Works without a router. |
| `linkLabel` | `string` |  | The link's accessible name, required with `to` or `href`: the link has no visible text of its own, so name where it goes ("Open Atlas"). |
| `onClick` | `() => void` |  | Adds a pointer cursor and a `border.hover` border on hover; fires on click and Enter/Space. The row has no `role` or `tabIndex`, so keys only reach it from a focused child, and Space still scrolls the page. For a keyboard-reachable action, put a real control such as a link `Button` inside; for navigation use `to` instead. |
| `size` | `'small' \| 'large'` | `'small'` | `small` (default): compact 6px padding, for a row with a cover or thumbnail in its corner. `large`: `space.xl`, a large card's body padding, for a row of text only, so it lines up with the cards beside it and the text has room. |
| `to` | `string` |  | Render a react-router `<Link>` to this path whose overlay covers the row, so a click anywhere follows it. Needs a router above it. Tab reaches the link before any control in the row. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.border.hover` | `#91CAFF` | `#1D4ED8` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.pill` | `999px` | `999px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.card.shell` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.shell.borderColor` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.shell.borderWidth` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |
| `theme.zIndex.base` | `1` | `1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.18.0** (2026-12-06): New `size` prop. `small`, the default and unchanged, is the compact 6px padding a cover in the corner needs. `large` pads like a large `Card`'s body (`space.xl`), for rows of text only: on the page their text has room and lines up with the cards beside it. `useCornerRadius()` inside a large row subtracts its larger inset. New gallery example, "Rows of text". The `CardRowSize` type is exported. The doc no longer says Bookplate does not use `CardRow`.
- **0.14.0** (2026-12-02): A clickable surface shows it can be clicked: under the pointer its border turns `border.hover` (with a `transition.fast` border-colour fade, as on `FileDrop`). That means a `CardRow` with `onClick`, `to` or `href`, and a `Card` with `onClick`, `to` or `href`. A plain row or card, and a card with only `onClickHeader` or `isCollapsible`, are unchanged. The rule outranks the shell's `borderColor` at every depth. While the pointer is on a clickable row or card inside a clickable card, only the inner one lights up (`:has()`; a browser without it lights both). Keyboard focus is unchanged: a link surface keeps its focus ring, and hover adds no focus style. Apps that drew this hover themselves (a wrapper `<div>` around a `CardRow`) can drop it. Visual only, no API change.
- **0.11.0** (2026-12-02): New `useCornerRadius()` (`@korzun/design/component`): called inside a surface, it returns the radius for content in that surface's corner, against its padding on both sides (a cover or thumbnail in a `CardRow`): the surface's radius minus its inset (border plus padding), as a CSS length clamped at `0px`. In a `CardRow` that is `9px` on the page, `1px` in a Card and `0px` deeper. `CardRow`, `Card` (by `size`) and `Alert` now provide their radius and inset to the content, defined once beside the padding that creates them; the nearest surface wins. Inside `Page`, `Modal`, `Popover` or `Surface` it returns the depth radius, and with no surface `radius.md`. No visual change, and no token or padding changes.
- **0.10.0** (2026-12-01): **Breaking (TypeScript):** `ChipProps`, `CardProps` and `CardRowProps` are now union types (was an interface for Chip, object types for Card and CardRow), so `interface X extends ChipProps` no longer compiles (TS2312); write a `type` intersection instead (`type X = ChipProps & { … }`). Runtime behaviour is unchanged.
- **0.10.0** (2026-12-01): New `to` and `href` (with `external`), plus `linkLabel`, required with either: an `<a>` named by `linkLabel` comes first in the row, its `::after` overlay covers the row, controls inside are raised above it and keep their own clicks, and the row draws the focus ring while the link has keyboard focus. Excludes `onClick` in the types. `CardRowProps` is now a union type.
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): **Visible changes:**
  - Buttons in a Card default to 8px (they were 16px unless `radius="card"` was set), and Buttons in a Dialog body are 8px.
  - Selects directly on a Page get the page look (16px and the card shadow); in a Card or Dialog they stay 8px. This includes Selects in your own boxes on a Page (a `useModalDialog` modal, a `recipe.card.shell` or `recipe.row` box), because depth cannot see hand-drawn boxes: wrap their contents in `Surface`, or pass `surface="card"`.
  - Without a Page, a bare `Card` counts as depth 0: its Buttons go from 16px to 8px, a Card nested in it steps down, and a `CardRow` in it is 8px.
  - A Card nested in a Card or Dialog steps down (8px, then 4px), and so do its Buttons and Selects; `size="small"` keeps its extra 1px.
  - `CardRow` is 16px on a Page and 8px inside a Card (it was always 16px).
  - Buttons and Selects inside a Popover or Menu are 4px.
- **0.0.6** (2026-11-21): `CardRow` drops its off-scale `12px` corner and takes `radius.lg` from the card shell, since a row sits on the page background. Its stories now render it on the page, not inside a `Card`. **Visible change:** the corners get rounder (12px to 16px).

<!-- /generated:changelog -->
