---
title: TextInput
description: A single-line text or password field with a label, validation, and a character counter near `maxLength`.
category: Inputs
---
# TextInput

<!-- generated:import -->

`import { TextInput, type TextInputAction, type TextInputProps } from '@korzun/design/control'`

<!-- /generated:import -->

A single-line text (or password) field with an optional label, optional
validation (with `error` and `help` messages), and a character counter that appears near `maxLength`. The default
`horizontal` layout puts the label and field on one shaded row, which is how
form fields look inside a `Card`.

Use something else for: multi-line text (`TextArea`), numbers (`NumberInput`),
picking from a list (`Select`), a list of tags (`ChipsInput`), dates
(`DateTimeInput`).

## Usage

### Controlled-ish

The field keeps its own text. It re-syncs from `value` only when the `value`
prop changes. While `validate` fails, the field shows the invalid text but
`onChange` is not called, so your state keeps the last valid value. Track
`onValidChange` to block submit.

### Icons inside the field

`prefix` draws a decorative icon at the field's left end (`prefix={SearchIcon}`),
in `text.muted`; the text moves clear of it. It is hidden from screen readers
and lets clicks through to the field. `action` puts an icon button at the right
end. Together they make a search box: a search icon, and a clear button shown
only while there is text.

### Error, help and disabled

`error` shows a red message under the field (in the theme's text-grade red, with `danger.default` kept for the border) and turns the label and border red;
`help` shows a hint in the same place, and with both only the error shows.
The input points at the message with `aria-describedby` and `error` sets
`aria-invalid`. A failing `validate` styles the field the same way and now sets
`aria-invalid` too, but has no text of its own; pass `error` as well when you
want one. `error` does not block `onChange`: it is your message, not a rule.
`onBlur` receives the event on leaving the field, a good moment to set `error`.
`disabled` greys the field out and disables its `action` button. `readOnly` blocks typing
but, unlike `disabled`, keeps the field focusable and its focus, and leaves the `action`
button usable (a copy or clear action on a read-only value is legitimate).

### Full width

`fullWidth` makes the field fill its row in every layout; `inline` becomes
block-level while it is set. Use it instead of styling the input.

### What it has no prop for

No `className`, no `id`.

## Do / don't

- Do keep the default `horizontal` layout for fields in a `Card` body; use
  `vertical` when the label is long or the field is wide.
- Do coalesce `undefined` (`v ?? ''`) if your state is a plain string.
- Do give an `action` an `ariaLabel`; the icon alone has no name.
- Do name a field with a `prefix` by `label` or `ariaLabel`; the icon says nothing to a screen reader.
- Don't use `prefix` for something clickable; use `action`.
- Do set `ariaLabel` on a field with no visible `label`.
- Don't style the input to make it wide; use `fullWidth`.

<!-- generated:examples -->

## Examples

### Basic

A controlled field. `onChange` receives the string, not an event, and
`undefined` once the field is emptied.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [name, setName] = useState<string | undefined>('Ada');
  return (
    <Space direction="vertical">
      <TextInput name="name" label="Name" value={name} onChange={setName} />
      <Text tone="muted">Value: {name === undefined ? 'undefined' : `“${name}”`}</Text>
    </Space>
  );
}
```

### Layouts

`horizontal` puts the label and field on one shaded row, `vertical` stacks
the label above the field on that row, and `inline` paints nothing around the
pair.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Layouts() {
  const [horizontal, setHorizontal] = useState<string | undefined>('Dune');
  const [vertical, setVertical] = useState<string | undefined>('Middlemarch');
  const [inline, setInline] = useState<string | undefined>('Emma');
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="horizontal"
        </Text>
        <TextInput
          name="horizontal"
          layout="horizontal"
          label="Title"
          value={horizontal}
          onChange={setHorizontal}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="vertical"
        </Text>
        <TextInput
          name="vertical"
          layout="vertical"
          label="Title"
          value={vertical}
          onChange={setVertical}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="inline"
        </Text>
        <TextInput
          name="inline"
          layout="inline"
          label="Title"
          value={inline}
          onChange={setInline}
        />
      </Space>
    </Space>
  );
}
```

### Validation

`validate` receives the raw text on each keystroke. While it returns `false`
the label and border turn red, `onChange` is not called (the saved value stays
at the last valid text) and `onValidChange` fires once when validity flips.
Type past ten characters to see it fail. To show a message of your own, pass
`error`: the second field derives it from its value.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Validation() {
  const [title, setTitle] = useState<string | undefined>('Dune');
  const [valid, setValid] = useState(true);
  const [subtitle, setSubtitle] = useState<string | undefined>('Dune Messiah, book two');
  return (
    <Space direction="vertical">
      <TextInput
        name="title"
        layout="vertical"
        label="Title (up to 10)"
        value={title}
        onChange={setTitle}
        validate={(text) => text.length <= 10}
        onValidChange={(_name, ok) => setValid(ok)}
      />
      <Text tone={valid ? 'success' : 'danger'}>{valid ? 'Valid' : 'Invalid'}</Text>
      <Text tone="muted">Saved value: {title === undefined ? 'undefined' : `“${title}”`}</Text>
      <TextInput
        name="subtitle"
        layout="vertical"
        label="Subtitle (up to 15)"
        value={subtitle}
        onChange={setSubtitle}
        error={(subtitle ?? '').length > 15 ? 'Fifteen characters or fewer' : undefined}
      />
    </Space>
  );
}
```

### Password

`password` renders `type="password"`; `autoComplete="new-password"` tells the
browser to offer a generated one rather than a saved one.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Password() {
  const [password, setPassword] = useState('');
  return (
    <Space direction="vertical">
      <TextInput
        name="new-password"
        label="New"
        password
        autoComplete="new-password"
        value={password}
        onChange={(v) => setPassword(v ?? '')}
      />
      <Text tone="muted">Length: {password.length}</Text>
    </Space>
  );
}
```

### Character counter

`maxLength` limits the text natively. The `n/max` counter appears once the field is
within the last 10% of the limit (at least 10 characters) and turns red at the limit.
The first field is near its limit, the second is at it.

```tsx
import { Space } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function CharacterCounter() {
  const [near, setNear] = useState<string | undefined>('Short story collection, volume two');
  const [full, setFull] = useState<string | undefined>('Exactly thirty characters long');
  return (
    <Space direction="vertical">
      <TextInput
        name="near"
        layout="vertical"
        label="Near the limit"
        maxLength={40}
        value={near}
        onChange={setNear}
      />
      <TextInput
        name="full"
        layout="vertical"
        label="At the limit"
        maxLength={30}
        value={full}
        onChange={setFull}
      />
    </Space>
  );
}
```

### Placeholder and key handling

`placeholder` shows while the field is empty. `onKeyDown` is passed through and,
unlike `onChange`, receives the event. `autoCapitalize="none"` keeps
mobile keyboards from capitalising the first letter.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function PlaceholderAndKeys() {
  const [username, setUsername] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState<string | null>(null);
  return (
    <Space direction="vertical">
      <TextInput
        name="username"
        layout="inline"
        label="Username"
        placeholder="Type, then press Enter"
        autoCapitalize="none"
        autoComplete="username"
        value={username}
        onChange={setUsername}
        onKeyDown={(event) => {
          if (event.key === 'Enter') setSubmitted(username ?? '');
        }}
      />
      <Text tone="muted">Submitted: {submitted === null ? 'nothing yet' : `“${submitted}”`}</Text>
    </Space>
  );
}
```

### Form in a card

The `horizontal` layout is made for a `Card` body. Fields report their
validity through `onValidChange`, so Save stays disabled while any is
invalid.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function FormInCard() {
  const [name, setName] = useState<string | undefined>('Ada Lovelace');
  const [password, setPassword] = useState('');
  const [valid, setValid] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const invalid = Object.values(valid).some((ok) => !ok);
  return (
    <Card
      title="Account"
      footer={
        <Button type="primary" disabled={invalid} onClick={() => setSaved(name ?? '')}>
          Save
        </Button>
      }
    >
      <Space direction="vertical">
        <TextInput
          name="name"
          label="Name"
          maxLength={64}
          validate={(v) => v.length <= 64 && v.trim().length > 0}
          onValidChange={(field, ok) => setValid((s) => ({ ...s, [field]: ok }))}
          value={name}
          onChange={setName}
        />
        <TextInput
          name="new-password"
          label="New"
          password
          autoComplete="new-password"
          value={password}
          onChange={(v) => setPassword(v ?? '')}
        />
        {saved !== null && <Text tone="success">Saved: {saved}</Text>}
      </Space>
    </Card>
  );
}
```

### Action

`action` puts an icon button inside the field's right end. Give it an
`ariaLabel`, since the icon alone has no name. Here it clears the search.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { CircleXFilledIcon } from '@korzun/design/icon/filled';
import { useState } from 'react';

export default function Action() {
  const [query, setQuery] = useState<string | undefined>('Earthsea');
  return (
    <Space direction="vertical">
      <TextInput
        name="query"
        label="Search"
        value={query}
        onChange={setQuery}
        action={{
          icon: CircleXFilledIcon,
          ariaLabel: 'Clear search',
          action: () => setQuery(undefined),
        }}
      />
      <Text tone="muted">Query: {query === undefined ? 'none' : `“${query}”`}</Text>
    </Space>
  );
}
```

### Without a label

A field with no visible `label` takes `ariaLabel`, so assistive tech can
still name it. With a `label`, the label names the field instead.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function WithoutLabel() {
  const [filter, setFilter] = useState<string | undefined>(undefined);
  return (
    <Space>
      <TextInput
        name="filter"
        layout="inline"
        ariaLabel="Filter books"
        placeholder="Filter books"
        value={filter}
        onChange={setFilter}
      />
      <Text tone="muted">Filter: {filter === undefined ? 'none' : `“${filter}”`}</Text>
    </Space>
  );
}
```

### Search field

`prefix` puts a decorative icon inside the field's left end; the text moves clear of it. The icon is hidden from screen readers, so name the field with `ariaLabel`. Paired with an `action` that clears, shown only while there is text, it makes a search box.

```tsx
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { CircleXFilledIcon } from '@korzun/design/icon/filled';
import { SearchIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function SearchField() {
  const [query, setQuery] = useState<string | undefined>(undefined);
  return (
    <Space direction="vertical">
      <TextInput
        name="search"
        ariaLabel="Search books"
        placeholder="Search by title or author"
        prefix={SearchIcon}
        value={query}
        onChange={setQuery}
        action={
          query === undefined
            ? undefined
            : {
                icon: CircleXFilledIcon,
                ariaLabel: 'Clear search',
                action: () => setQuery(undefined),
              }
        }
      />
      <Text tone="muted">Query: {query === undefined ? 'none' : `“${query}”`}</Text>
    </Space>
  );
}
```

### Error, help, disabled and full width

`error` is a red message under the field that also turns the label and border
red and sets `aria-invalid`; `help` is a muted hint in the same place (with both,
only the error shows). Both are linked to the input with `aria-describedby`, in
every layout. `disabled` greys the field and its action out, `onBlur` is the place
to validate on leaving the field, and `fullWidth` stretches the field across its
row without styling the input.

```tsx
import { Space } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { CircleXFilledIcon } from '@korzun/design/icon/filled';
import { SearchIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function ErrorHelpDisabled() {
  const [email, setEmail] = useState<string | undefined>('ada');
  const [touched, setTouched] = useState(true);
  const error = touched && !email?.includes('@') ? 'Enter an email address' : undefined;
  return (
    <Space direction="vertical" gap="lg">
      <TextInput
        name="email"
        layout="horizontal"
        label="Email"
        value={email}
        onChange={setEmail}
        onBlur={() => setTouched(true)}
        error={error}
        help="We never share it"
        fullWidth
      />
      <TextInput
        name="vertical"
        layout="vertical"
        label="Display name"
        value="Ada"
        help="Shown on your reviews"
        fullWidth
      />
      <TextInput
        name="inline"
        layout="inline"
        label="Code"
        value=""
        error="Required"
        help="Six digits"
      />
      <TextInput
        name="search"
        ariaLabel="Search"
        value="dune"
        prefix={SearchIcon}
        action={{ icon: CircleXFilledIcon, action: () => {}, ariaLabel: 'Clear' }}
        error="No results"
        fullWidth
      />
      <TextInput name="locked" label="Library" value="Main" disabled fullWidth />
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `action` | [TextInputAction](#textinputaction) |  | An icon button inside the field's right end, such as clear or reveal. |
| `ariaLabel` | `string` |  | Accessible name of the input when there is no visible `label`. With a `label`, the label names it and this is ignored. |
| `autoCapitalize` | `'none' \| 'sentences' \| 'words' \| 'characters'` |  | Passed through to the input. |
| `autoComplete` | `HTMLInputAutoCompleteAttribute \| undefined` |  | Passed through to the input. |
| `disabled` | `boolean` | `false` | Greys the field out and blocks typing and the `action` button. |
| `error` | `string` |  | Red message under the field, linked to the input with `aria-describedby`. It also turns label and border red and sets `aria-invalid`, like a failing `validate`; it does not stop `onChange`. With a `help` too, only the error is shown. |
| `fullWidth` | `boolean` | `false` | Stretches the field to the full width of its row in every layout (the `inline` layout becomes block-level), so apps need not style the input. |
| `help` | `ReactNode` |  | Hint under the field, linked to the input with `aria-describedby`. Replaced by `error` while there is one. |
| `label` | `string` |  | Visible label, linked to the input so it names it. |
| `layout` | `'horizontal' \| 'vertical' \| 'inline'` | `'horizontal'` | `horizontal` and `vertical` paint a shaded card-header row with corners that follow surface depth ([corners](../corners.md)); `inline` paints nothing. |
| `maxLength` | `number` |  | Native limit, plus an `n/max` counter once within `max(10% of max, 10)` characters; the counter turns red at the limit. |
| `name` (required) | `string` |  | The input's `name` (form data) and the key passed to `onValidChange`. |
| `onBlur` | `(event: FocusEvent<HTMLInputElement>) => void` |  | Passed through; receives the event, like `onKeyDown`. Fires when the field loses focus, valid or not. |
| `onChange` | `(newValue: string \| undefined) => void` | `() => {}` | Receives the string, or `undefined` when emptied; not an event. Not called while `validate` fails. |
| `onKeyDown` | `(event: KeyboardEvent<HTMLInputElement>) => void` |  | Passed through; unlike `onChange`, this one receives the event. |
| `onValidChange` | `(fieldName: string, newValid: boolean) => void` | `() => {}` | Called with `name` and the new validity; fires only when validity flips. |
| `password` | `boolean` | `false` | Renders `type="password"`. |
| `placeholder` | `string` |  | Placeholder text for the input. |
| `prefix` | `ComponentType<IconProps>` |  | A decorative icon inside the field's left end (`prefix={SearchIcon}`), an icon component, not an element. It is hidden from screen readers and lets clicks through to the field, so name the field with `label` or `ariaLabel`. |
| `readOnly` | `boolean` | `false` | Blocks typing but, unlike `disabled`, keeps the field focusable and its focus: use it for a field that is busy and will be editable again. It still submits with a form, and an `action` button stays usable (a copy or clear action on a read-only value is legitimate). |
| `validate` | `(newValue: string) => boolean` | `() => true` | Receives the raw text on each keystroke; `false` turns label and border red. |
| `value` (required) | `string \| undefined` | `''` | Typed as required: pass it, even as `undefined` for empty. Re-syncs into the field only when the prop changes; see [Controlled-ish](#controlled-ish). |

### TextInputAction

Trailing icon button of a `TextInput`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `action` (required) | `() => void` |  | Called when the icon button is clicked. |
| `ariaLabel` | `string` |  | Accessible name of the icon button (`Clear search`); an icon alone has none. |
| `danger` | `boolean` |  | Red icon. |
| `icon` (required) | `ComponentType<IconProps>` |  | Icon component, not an element. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.danger` | `#B42318` | `#FF8E8E` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.fontSize.xs` | `0.7rem` | `0.7rem` |
| `theme.fontSize.xxs` | `0.6rem` | `0.6rem` |
| `theme.layout.controlHeight` | `2.0625rem` | `2.0625rem` |
| `theme.lineHeight.body` | `1.3` | `1.3` |
| `theme.lineHeight.tight` | `1` | `1` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.input` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.label` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.space.xxxxxl` | `2rem` | `2rem` |
| `theme.zIndex.base` | `1` | `1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): New `disabled` (greys the label and field, not the `error` or `help` message under it, and blocks typing and the action button), `onBlur` (receives the event), `error` (a red message under the field; also turns label and border red and sets `aria-invalid`, as a failing `validate` does, which now sets `aria-invalid` too), `help` (a muted hint under the field; `error` replaces it), `readOnly` (blocks typing but keeps focus and leaves the `action` button usable, unlike `disabled`) and `fullWidth` (the field fills its row in every layout; `inline` becomes block-level). The message is linked with `aria-describedby`.
- **0.8.0** (2026-11-28): New token `color.text.danger` (light `#B42318`, dark `red[400]`): error text at 4.5:1 or more on `bg.page`, `bg.card` and `bg.cardHeader`. The `TextInput` `error` message uses it (`chip.danger.text` was 3.96:1 on the shaded row in light mode); `chip.danger.text` is unchanged.
- **0.8.0** (2026-11-28): The field shrinks with its row (`min-width: 0`): at phone width a native input's own width (about 20 characters at the 16px phone font) overflowed a horizontal row, pushing it past the label once focused.
- **0.8.0** (2026-11-28): The `$danger` state of `recipe.label` (an invalid label, which `TextInput`, `TextArea` and `NumberInput` apply) is `color.text.danger` instead of the paler `danger.default` (about 2.8:1 on the shaded row), so the three match.
- **0.7.0** (2026-11-28): New `prefix`: a decorative icon component drawn inside the field's left end (`prefix={SearchIcon}`) in `text.muted`, with the text moved clear of it. It is hidden from screen readers and lets clicks through. With a clearing `action` it makes a search box (new Search field example).
- **0.7.0** (2026-11-28): Corners follow surface depth, like `Button` and `Select`: `lg` directly on a `Page`, `md` in a Card or Dialog (unchanged), `sm` two or more levels in (a nested Card, a `CardRow` or `Surface` in a Card, a Popover). A field's shaded row and the field in it take the same radius; `ChipsInput` chips and a horizontal `Switch`'s `inset` track are a step squarer than their box. With no surface above, each keeps its 0.6.0 look. **Visible changes:** fields and Tags placed directly on a Page get 16px corners, and Tags inside a `CardRow` in a Card get 4px. A text field, `ChipsInput` box or field label directly on a Page also moves its text 16px in from the edge (8px elsewhere), the inset `Button` keeps, so it clears the deeper corner.
- **0.5.2** (2026-11-26): The visible `label` is linked to its field (`htmlFor` and a generated `id`), so it names the field and clicking it focuses the field. A new `ariaLabel` prop names a field that has no visible `label`; with a `label` it is ignored.
- **0.5.2** (2026-11-26): `action` works: clicking its icon button calls `action.action`. `TextInputAction` gains an optional `ariaLabel` naming that button.

<!-- /generated:changelog -->
