---
title: PickList
description: A keyboard-navigable list where choosing a row acts at once, for picking one thing to link, assign or open.
category: Inputs
---
# PickList

<!-- generated:import -->

`import { PickList, type PickListItem, type PickListProps } from '@korzun/design/control'`

<!-- /generated:import -->

`PickList` is a list of rows where choosing one calls `onPick(key)` straight
away: click it, or press Enter or Space on it. Each row has a `title` and an
optional muted `description`. Unless `selectedKey` marks a row, nothing stays selected, so the list has no value.

Use `selectedKey` for pick-then-confirm: a row is chosen, shown selected, and a
separate button acts on it. Use something else for: a choice that is kept and submitted (`RadioGroup`,
`Select`), a menu of actions (`Menu`), a field with a typeahead (`Combobox`),
a few short labels that switch a view (`SegmentedControl`). Search, loading and
"Load more" stay the caller's, above and below the list.

## Usage

### Behaviour

- `onPick` receives the row's `key`, once per click, Enter or Space. A disabled
  row never calls it, and holding Enter or Space down does not repeat it.
- The arrow keys only move focus; they never call `onPick`. That is what sets it
  apart from `RadioGroup`, which chooses as the arrows move.
- Rows are `role="option"` in a `role="listbox"` named by `ariaLabel`. The row
  named by `selectedKey` has `aria-selected="true"`; every other row has
  `aria-selected="false"`. A disabled row has `aria-disabled`.
- `selectedKey` is yours to keep: `onPick` fires for every choice, so set
  `selectedKey` from it (`onPick={setPicked}`) and act on the pick when the user
  confirms. A key that is missing or names a disabled row selects nothing.
- `empty` shows in place of the rows when `items` is empty.

### Keyboard

One Tab stop: Tab enters the list at the row last focused, else at the
`selectedKey` row, else at the first enabled row, and the next Tab leaves it. ArrowDown and ArrowUp move to the next
and previous enabled row, wrapping at the ends; Home and End jump to the first
and last enabled row; Enter and Space pick. Disabled rows are skipped. When
`items` change and the focused row is gone, the first enabled row becomes the
Tab stop.

### Long lists

`maxHeight` is a CSS length (`'20rem'`, `'50vh'`). The list grows to it and then
scrolls, with `overflow-y: auto` in the style sheet. It is applied inline as
`max-height`: one of the few sanctioned dynamic style values, because a length
from props cannot be a class. Unset, the list is as tall as its rows.

### Styling

A hairline (`border.light`) separates the rows. `bg.hover` fills a row on hover
and on keyboard focus; the selected row keeps `brand.light` under both, and its
text keeps 4.5:1 on it in both modes; keyboard focus also draws the focus ring, inset so the
list's scroll box does not clip it. `className` lands on the `<ul>`, last.

### Corners

The list clips its rows to its own corners, which follow surface depth like a
field: `lg` on the page, `md` in a card, `sm` two levels in. The rows are square
and sit flush against the clip. See [corners](../corners.md).

## Do / don't

- Do give the list an `ariaLabel` that says what is being picked.
- Do keep `title` to one short line and use `description` to tell similar rows apart.
- Don't use `selectedKey` for a value the user edits and submits in a form; use `RadioGroup` or `Select`.
- Don't put controls inside a row; the whole row is the target.

<!-- generated:examples -->

## Examples

### Basic

Choosing a row acts at once: click it, or press Enter or Space on it, and `onPick` gets its `key`. Tab enters the list at one row; Up, Down, Home and End move between rows without picking.

```tsx
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'mobile', title: 'Mobile app' },
  { key: 'docs', title: 'Documentation' },
];

export default function Basic() {
  const [linked, setLinked] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PROJECTS} ariaLabel="Projects to link" onPick={setLinked} />
      <Text tone="muted">{linked ? `Linked to: ${linked}` : 'Pick a project to link'}</Text>
    </Space>
  );
}
```

### Descriptions

A row's `description` is a muted second line under its title, for telling similar rows apart.

```tsx
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PEOPLE = [
  { key: 'ada', title: 'Ada Lovelace', description: 'ada@example.com' },
  { key: 'grace', title: 'Grace Hopper', description: 'grace@example.com' },
  { key: 'alan', title: 'Alan Turing', description: 'alan@example.com' },
];

export default function Descriptions() {
  const [person, setPerson] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PEOPLE} ariaLabel="People" onPick={setPerson} />
      <Text tone="muted">{person ? `Assigned to ${person}` : 'Pick a person'}</Text>
    </Space>
  );
}
```

### Disabled rows

A disabled row is faded, cannot be picked and is skipped by the arrow keys, Home and End.

```tsx
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'archive', title: 'Archived project', description: 'Already closed', disabled: true },
  { key: 'mobile', title: 'Mobile app' },
];

export default function DisabledRows() {
  const [linked, setLinked] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PROJECTS} ariaLabel="Projects to link" onPick={setLinked} />
      <Text tone="muted">{linked ? `Linked to: ${linked}` : 'Pick a project to link'}</Text>
    </Space>
  );
}
```

### Long list

`maxHeight` is a CSS length: the list grows to it, then scrolls. It is applied inline as `max-height`, one of the few sanctioned dynamic values. Keyboard focus scrolls the focused row into view.

```tsx
import { Space, Text } from '@korzun/design/component';
import { PickList } from '@korzun/design/control';
import { useState } from 'react';

const PEOPLE = Array.from({ length: 30 }, (_, index) => ({
  key: `person-${index + 1}`,
  title: `Person ${index + 1}`,
  description: `person${index + 1}@example.com`,
}));

export default function Scroll() {
  const [person, setPerson] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={PEOPLE} ariaLabel="People" maxHeight="14rem" onPick={setPerson} />
      <Text tone="muted">{person ? `Picked ${person}` : 'Pick a person'}</Text>
    </Space>
  );
}
```

### Empty

With no `items`, `empty` shows in place of the rows. Search and filtering stay the caller's, above the list.

```tsx
import { Space } from '@korzun/design/component';
import { PickList, TextInput } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'mobile', title: 'Mobile app' },
  { key: 'docs', title: 'Documentation' },
];

export default function Empty() {
  const [query, setQuery] = useState('zzz');
  const items = PROJECTS.filter((project) =>
    project.title.toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <Space direction="vertical" align="stretch">
      <TextInput
        name="search"
        label="Search projects"
        value={query}
        onChange={(next) => setQuery(next ?? '')}
      />
      <PickList
        items={items}
        ariaLabel="Projects to link"
        empty="No projects match."
        onPick={() => {}}
      />
    </Space>
  );
}
```

### Selected

`selectedKey` draws one row selected and starts the Tab stop there. `onPick` still fires for every choice, so pick a row, then confirm with the button.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, PickList } from '@korzun/design/control';
import { useState } from 'react';

const CITIES = [
  { key: 'lisbon', title: 'Lisbon', description: 'Portugal' },
  { key: 'osaka', title: 'Osaka', description: 'Japan' },
  { key: 'quito', title: 'Quito', description: 'Ecuador' },
];

export default function Selected() {
  const [picked, setPicked] = useState<string | undefined>('osaka');
  const [confirmed, setConfirmed] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={CITIES} ariaLabel="Cities" selectedKey={picked} onPick={setPicked} />
      <Space>
        <Button type="primary" disabled={!picked} onClick={() => setConfirmed(picked)}>
          Confirm
        </Button>
        <Text tone="muted">{confirmed ? `Confirmed: ${confirmed}` : 'Nothing confirmed yet'}</Text>
      </Space>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` (required) | `string` |  | The list's accessible name, announced on entering it. |
| `className` | `string` |  | Extra class on the `<ul>`, added last. Override with `'&&'` specificity, never `!important`. |
| `empty` | `ReactNode` |  | Shown in place of the rows when `items` is empty. |
| `items` (required) | [PickListItem](#picklistitem)`[]` |  | The rows, in display order. |
| `maxHeight` | `string` |  | A CSS length: the list grows to this height, then scrolls. Feed it from tokens, as ``maxHeight={`calc(${theme.layout.controlHeight} * 7)`}`` with `useTheme()`; it is applied inline as `max-height`, one of the few sanctioned dynamic style values. Unset, the list is as tall as its rows. |
| `onPick` (required) | `(key: string) => void` |  | Called with the row's `key` when the user clicks it or presses Enter or Space on it, once per press (a held key's auto-repeat is ignored). Arrow keys only move focus and never call it. Not called for a disabled row. |
| `ref` | `Ref<HTMLUListElement>` |  | Ref to the `<ul>` element. |
| `selectedKey` | `string` |  | The `key` of the row to draw selected (brand tint, `aria-selected="true"`), and where the Tab stop starts. For pick-then-confirm: keep the last picked key here until the user confirms. `onPick` still fires for every choice. Unset, or a key that is missing or disabled, no row is selected. |

### PickListItem

One row of a `PickList`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | `ReactNode` |  | A second, muted line under the title. |
| `disabled` | `boolean` |  | Skips the row for the keyboard and blocks picking it. |
| `key` (required) | `string` |  | Identifies the row; `onPick` receives it. Unique within the list. |
| `title` (required) | `ReactNode` |  | The row's main text. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.bg.hover` | `rgba(0, 0, 0, 0.07)` | `rgba(255, 255, 255, 0.12)` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.border.light` | `#e5e7eb` | `#333439` |
| `theme.color.brand.light` | `#EFF6FF` | `rgba(23, 119, 255, 0.2)` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.10.0** (2026-12-01): New `selectedKey`: the row with that `key` is drawn selected (`brand.light`, kept under hover and focus; `text.primary` and `text.muted` keep 4.5:1 on it in both modes) with `aria-selected="true"`, the others stay `"false"`, and the Tab stop starts there. `onPick` still fires for every choice, so set `selectedKey` from it for pick-then-confirm. A missing or disabled key selects nothing. Unset, the list behaves as before.
- **0.9.0** (2026-11-30): New `PickList` (control): a keyboard-navigable list where choosing a row calls `onPick(key)` at once. `items` (`{ key, title, description?, disabled? }`, exported as `PickListItem`), `onPick`, `ariaLabel`, `maxHeight` (a CSS length; the list scrolls beyond it, applied inline as `max-height`), `empty`, `className`, `ref`. A `role="listbox"` with roving focus: one Tab stop, Up, Down, Home and End move and skip disabled rows, Enter, Space or a click picks (once per press; a held key does not repeat it); arrow keys never pick. Rows have a hairline between them, `bg.hover` on hover and focus, and the list's corners follow surface depth.

<!-- /generated:changelog -->
