---
title: ChipsInput
description: A tag field: the values show as coloured chips in an input box, typing filters a suggestion dropdown, and Enter adds a chip.
category: Inputs
---
# ChipsInput

<!-- generated:import -->

`import { ChipsInput, type ChipsInputProps } from '@korzun/design/control'`

<!-- /generated:import -->

A tag field: the current values render as coloured chips inside an input box,
typing filters a suggestion dropdown (a `Popover`), and Enter adds a chip. Fully
controlled: you own the `string[]`.

Use something else for: one value from a list (`Select`), one of a few fixed
options (`SegmentedControl`), free text (`TextInput`).

## Usage

### Keyboard

- ArrowDown / ArrowUp move the highlight; Enter or Tab adds the highlighted
  suggestion, else (with `allowCustom`) the trimmed typed text.
- **Tab with text typed adds a chip and keeps focus in the field** (it calls
  `preventDefault`); Tab on an empty field moves focus normally.
- Enter never submits the surrounding form while text is typed, even when
  nothing could be added.
- Backspace on an empty field removes the last chip.
- A value that matches an existing chip case-insensitively is not added.

### Styling

No `className`. The label is linked to the input with a generated id.

## Do / don't

- Do set `layout="horizontal"` and `dense` when it sits among other form fields
  in a `Card`; otherwise the label silently disappears.
- Do pick a `tone` that matches how the same values are tagged elsewhere.
- Do use it inside a `Modal`: the dropdown opens inside the open dialog, so it
  is not hidden behind it (see [popover](popover.md)).
- Don't rely on `name` for form submission.

<!-- generated:examples -->

## Examples

### Basic

A controlled tag box in a `Card`. Typing filters the suggestions and Enter
adds the highlighted one, or the typed text; Backspace on an empty field
removes the last chip. `onChange` receives the whole new array, not an event.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { ChipsInput } from '@korzun/design/control';
import { useState } from 'react';

const SUBJECTS = ['Astronomy', 'Biology', 'Cooking', 'History', 'Poetry', 'Travel'];

export default function Basic() {
  const [subjects, setSubjects] = useState(['History']);
  return (
    <Card title="Subjects">
      <Space direction="vertical">
        <ChipsInput
          value={subjects}
          suggestions={SUBJECTS}
          onChange={setSubjects}
          placeholder="Add subject…"
        />
        <Text tone="muted">Chosen: {subjects.join(', ') || 'nothing'}</Text>
      </Space>
    </Card>
  );
}
```

### Custom values and suggestions only

Enter or Tab also adds text that matches no suggestion. With
`allowCustom={false}` only a suggestion can be added: unmatched text stays in
the field.

```tsx
import { Space, Text } from '@korzun/design/component';
import { ChipsInput } from '@korzun/design/control';
import { useState } from 'react';

const COLOURS = ['Amber', 'Blue', 'Crimson', 'Teal'];

export default function SuggestionsOnly() {
  const [anything, setAnything] = useState<string[]>([]);
  const [listed, setListed] = useState<string[]>([]);
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          Custom values allowed
        </Text>
        <ChipsInput
          value={anything}
          suggestions={COLOURS}
          onChange={setAnything}
          placeholder="Type any colour…"
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          {'allowCustom={false}: suggestions only'}
        </Text>
        <ChipsInput
          value={listed}
          suggestions={COLOURS}
          onChange={setListed}
          allowCustom={false}
          placeholder="Pick a listed colour…"
        />
      </Space>
    </Space>
  );
}
```

### Layouts

`block` is the bare box and shows no label, even when `label` is set.
`horizontal` and `vertical` add the label on a header row, like the other
fields in a form.

```tsx
import { Space, Text } from '@korzun/design/component';
import { ChipsInput } from '@korzun/design/control';
import { useState } from 'react';

const TAGS = ['Fiction', 'Memoir', 'Reference'];

export default function Layouts() {
  const [block, setBlock] = useState(['Fiction']);
  const [horizontal, setHorizontal] = useState(['Memoir']);
  const [vertical, setVertical] = useState(['Reference']);
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="block"
        </Text>
        <ChipsInput label="Tags" value={block} suggestions={TAGS} onChange={setBlock} />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="horizontal"
        </Text>
        <ChipsInput
          label="Tags"
          layout="horizontal"
          value={horizontal}
          suggestions={TAGS}
          onChange={setHorizontal}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="vertical"
        </Text>
        <ChipsInput
          label="Tags"
          layout="vertical"
          value={vertical}
          suggestions={TAGS}
          onChange={setVertical}
        />
      </Space>
    </Space>
  );
}
```

### Tones

`tone` picks the colour family for a field's chips. Use the one that
tags the same values elsewhere in the app, so a subject looks like a subject
everywhere.

```tsx
import { Space, Text, type ChipTone } from '@korzun/design/component';
import { ChipsInput } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const COLORS: ChipTone[] = [
  'status',
  'author',
  'series',
  'subject',
  'collection',
  'book',
  'entryType',
  'user',
  'rating',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
];

// A grid of small fields, as many to a row as fit, instead of one full-width field each.
const useStyles = createUseStyles((theme: Theme) => ({
  grid: {
    display: 'grid',
    // Columns about ten rem wide: room for a chip and the typing area.
    gridTemplateColumns: `repeat(auto-fill, minmax(calc(${theme.space.xxxxxl} * 5), 1fr))`,
    gap: `${theme.space.lg} ${theme.space.md}`,
  },
}));

function ColorField({ tone }: { tone: ChipTone }) {
  const [value, setValue] = useState<string[]>([tone]);
  return (
    <Space direction="vertical" gap="xs">
      <Text size="sm" tone="muted">
        {tone}
      </Text>
      <ChipsInput value={value} suggestions={[]} onChange={setValue} tone={tone} />
    </Space>
  );
}

export default function ChipTones() {
  const styles = useStyles();
  return (
    <div className={styles.grid}>
      {COLORS.map((tone) => (
        <ColorField key={tone} tone={tone} />
      ))}
    </div>
  );
}
```

### Disabled

`disabled` blocks typing and hides the chips' remove buttons. A switch
toggles it so both states can be tried.

```tsx
import { Space } from '@korzun/design/component';
import { ChipsInput, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Disabled() {
  const [disabled, setDisabled] = useState(true);
  const [value, setValue] = useState(['Cherry', 'Date']);
  return (
    <Space direction="vertical">
      <Switch name="disabled" label="Disabled" checked={disabled} onChange={setDisabled} />
      <ChipsInput
        value={value}
        suggestions={['Apple', 'Banana']}
        onChange={setValue}
        disabled={disabled}
        placeholder="Add fruit…"
      />
    </Space>
  );
}
```

### Form row

Among other fields in a `Card`, set `layout="horizontal"` and `dense` so the
label shows and the height matches a `TextInput`. `allowCustom={false}`
restricts it to known users, `tone="user"` matches how users are tagged
elsewhere, and `placeholder` and `disabled` follow the loading state. `name`
is set on the text input only: form data gets the half-typed text, so submit
the chips from state.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, ChipsInput, TextInput } from '@korzun/design/control';
import { useState } from 'react';

const USERS = ['Ada', 'Grace', 'Linus', 'Margaret'];

export default function FormRow() {
  const [title, setTitle] = useState<string | undefined>('Reading group');
  const [users, setUsers] = useState(['Ada']);
  const [loading, setLoading] = useState(true);
  return (
    <Card
      title="Share"
      footer={
        <Button type="text" onClick={() => setLoading((l) => !l)}>
          {loading ? 'Finish loading' : 'Reload users'}
        </Button>
      }
    >
      <Space direction="vertical">
        <ChipsInput
          name="users"
          label="Users"
          layout="horizontal"
          dense
          value={users}
          suggestions={USERS}
          onChange={setUsers}
          allowCustom={false}
          tone="user"
          disabled={loading}
          placeholder={loading ? 'Loading…' : 'Add users…'}
        />
        <TextInput
          name="title"
          label="Title"
          layout="horizontal"
          value={title}
          onChange={setTitle}
        />
        <Text tone="muted">Shared with: {users.join(', ') || 'nobody'}</Text>
      </Space>
    </Card>
  );
}
```

### In a dialog

The suggestion list opens inside an open `Modal` that contains the field,
so it works in a modal.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, ChipsInput, Modal } from '@korzun/design/control';
import { useState } from 'react';

const SUBJECTS = ['Astronomy', 'Biology', 'Cooking', 'History', 'Poetry', 'Travel'];

export default function InDialog() {
  const [open, setOpen] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Edit subjects</Button>
      <Text tone="muted">Subjects: {subjects.join(', ') || 'none'}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit subjects"
        footer={
          <Button type="primary" onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <ChipsInput
          value={subjects}
          suggestions={SUBJECTS}
          onChange={setSubjects}
          placeholder="Add subject…"
        />
      </Modal>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `allowCustom` | `boolean` | `true` | Enter or Tab adds the typed text as a chip. `false`: only suggestions can be added. |
| `dense` | `boolean` | `false` | Matches a standard input's height, so the field lines up with `TextInput` and `Select` rows. Leave it off for a roomy standalone tag box. |
| `disabled` | `boolean` | `false` | Disables typing and hides the chips' remove buttons, so the chips read as plain values. |
| `label` | `string` |  | Field label. Ignored in the `block` layout; set `layout` to show it. |
| `layout` | `'horizontal' \| 'vertical' \| 'block'` | `'block'` | `'block'` is the bare box, with no label. `'horizontal'` and `'vertical'` add a label on a `bg.cardHeader` row, like the other fields. Corners follow surface depth ([corners](../corners.md)); chips are a step squarer than the box. |
| `name` | `string` |  | Set on the text input only: form data gets the half-typed text, not the chips. |
| `onChange` (required) | `(values: string[]) => void` |  | Receives the whole new array, not an event. |
| `placeholder` | `string` |  | Shown only while there are no chips. |
| `suggestions` (required) | `string[]` |  | Suggestion pool; pass `[]` for none. Values already chosen are hidden, and matching is a case-insensitive substring. |
| `tone` | `'stage' \| 'status' \| 'author' \| 'series' \| 'subject' \| 'collection' \| 'book' \| 'entryType' \| 'user' \| 'rating' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'subject'` | The chips' colour, a `ChipTone` (as on `Chip`). Pick the one that tags the same values elsewhere. |
| `value` (required) | `string[]` |  | The chips. Controlled: you own the array. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.bg.input` | `#FFFFFF` | `#1A1B1E` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.border.hover` | `#91CAFF` | `#1D4ED8` |
| `theme.color.brand.light` | `#EFF6FF` | `rgba(23, 119, 255, 0.2)` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.layout.controlHeight` | `2.0625rem` | `2.0625rem` |
| `theme.lineHeight.tight` | `1` | `1` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.label` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.shadow.hoverLift` | `0 2px 8px rgba(0,0,0,0.15)` | `0 2px 8px rgba(0,0,0,0.6)` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.16.0** (2026-12-04): New label tone `collection`, for a named, ordered list a thing has a place in (a reading list such as "The 100 Best Novels"), so it no longer has to borrow `subject` and look like a keyword. Olive (light text `#5b6c02`, dark `#b5c87d`), in the widest gap between the label hues: between `subject`'s amber and `author`'s green, far from `series`' blue, so the three read as different kinds in one suggestion list or row of filter chips. Text holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader` in both modes. No existing tone changes colour.
- **0.8.0** (2026-11-28): New `Chip` `onRemove` and `removeLabel`: a × button after the label, named `Remove <label>` for a text label (a development warning asks for `removeLabel` otherwise), with the theme focus ring and a larger touch target on touch screens. A removable chip is the same height and sits on the same baseline as a plain one, at both sizes and inside a line of text (a plain chip is unchanged), and on a touch screen its × has a 24x24px hit area that starts at the × and grows right into the chip's edge, so it never covers a clickable label. A chip with `onClick` shows the theme focus ring on keyboard focus; with `onRemove` too, the pointer, hover tint and ring belong to the label and stop at the ×. The development warning names the children (for example `<b>`) and is logged once per kind of children, from an effect. `ChipsInput` now draws its chips with it; they look and behave as before.
- **0.7.0** (2026-11-28): **Breaking:** `chipColor` is renamed `tone` and takes a `ChipTone`, as `Chip` does; the `ChipColor` type is removed (use `ChipTone` from `@korzun/design/component`).
- **0.7.0** (2026-11-28): A `disabled` field hides its chips' remove (×) buttons instead of showing them dimmed, so the chips read as plain values.
- **0.7.0** (2026-11-28): The text field shares a line with the chips whenever 8rem is free. Before, it sized from an input's natural width (about 20 characters, ~200px at the 16px phone size) and dropped to its own empty line, making the box a line taller than its chips need.
- **0.7.0** (2026-11-28): Corners follow surface depth, like `Button` and `Select`: `lg` directly on a `Page`, `md` in a Card or Dialog (unchanged), `sm` two or more levels in (a nested Card, a `CardRow` or `Surface` in a Card, a Popover). A field's shaded row and the field in it take the same radius; `ChipsInput` chips and a horizontal `Switch`'s `inset` track are a step squarer than their box. With no surface above, each keeps its 0.6.0 look. **Visible changes:** fields and Tags placed directly on a Page get 16px corners, and Tags inside a `CardRow` in a Card get 4px. A text field, `ChipsInput` box or field label directly on a Page also moves its text 16px in from the edge (8px elsewhere), the inset `Button` keeps, so it clears the deeper corner.
- **0.7.0** (2026-11-28): `color.chip.neutral` text is a step stronger, so a neutral Tag or chip holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader`: light `#5E5E5E` (was `#6E6E6E`, 4.0:1 over `cardHeader`), dark `#A8ADB6`, the mode's `text.description` (was `#9CA1AB`, 4.47:1 over `page`). Fill and border are unchanged.
- **0.3.0** (2026-11-22): `Popover` renders inside an open `<dialog>` that contains its anchor, so `Select` and `ChipsInput` work in modals.
- **0.1.0** (2026-11-21): `Popover`:
  - `side` (`bottom`/`top`) and `align` (`start`/`center`/`end`).
  - Flips when the preferred side has no room.
  - Stays inside the viewport horizontally, unless `matchWidth` (then it lines up with the anchor exactly).
  - On the top side it is anchored by its bottom edge, and it re-measures when its content resizes (`ResizeObserver`), so it stays attached as content grows or shrinks.
  - The provisional first render is transparent rather than hidden, so an `autoFocus` child takes focus.
  - Exposes `data-side`.
  - Escape calls `onClose` unless already handled, without closing a surrounding dialog.
  - Defaults keep the same position when there is room below; `Select` and `ChipsInput` now open upward near the bottom of the viewport.

<!-- /generated:changelog -->
