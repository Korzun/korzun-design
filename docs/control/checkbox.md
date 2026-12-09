---
title: Checkbox
description: A labelled checkbox with description and indeterminate state, and CheckboxGroup for a set sharing one array value.
category: Inputs
---
# Checkbox

<!-- generated:import -->

```ts
import {
  Checkbox,
  CheckboxGroup,
  type CheckboxGroupProps,
  type CheckboxProps,
  type ChoiceOption,
} from '@korzun/design/control';
```

<!-- /generated:import -->

`Checkbox` is a native checkbox with a drawn box beside its label: a brand-filled
box with a tick when checked, a dash when `indeterminate`. `CheckboxGroup` names a
set of them with a legend and keeps their values as one array.

Use something else for: an immediate on/off setting that saves as you flip it
(`Switch`), exactly one choice from a few (`RadioGroup`), a long list of options
to pick from (`Select`).

## Usage

### Behaviour

- Controlled: the box shows `checked`, and `onChange` receives the new boolean,
  not an event. Without a change to `checked` the box does not flip.
- Clicking the label or the `description` toggles the box; only the label names
  it, the description is announced after the name.
- `indeterminate` is for a parent over a partly chosen list (see the Select all
  example). It shows a dash and sets the input's native `indeterminate` state (there is no `aria-checked`), and a click
  still calls `onChange` with the opposite of `checked`; work out the parent's
  state from its children yourself.
- `CheckboxGroup` holds `value` as an array of the checked options' values.
  `onChange` gets that array in `options` order, not click order; a value in
  `value` that is no option is kept. An option can be `disabled` on its own, and
  the group's `disabled` blocks all of them.
- `ChoiceOption` is the option shape both groups take: `value`, `label`,
  optional `description` and `disabled`.

### Keyboard

Tab moves to each checkbox; Space toggles the focused one. Escape and other keys
are not handled, so they reach a surrounding dialog.

### Forms

`name` and `value` go on the native input, so a checked box submits
`name=value` (`on` with no `value`) with a surrounding `<form>` and an unchecked
one submits nothing. A `CheckboxGroup` with a `name` submits one entry per checked
option, read back with `formData.getAll(name)`.

### Styling

`className` lands on the root (the `<label>`); override with `'&&'`. `ref` is the
native input, for focusing it. The tick box is 1.25em, so it follows the label's
text size; the keyboard focus ring shows around the box only for keyboard focus.
On a touch screen the row is at least 44px tall, so it is easy to hit.

### Corners

The box has a fixed `sm` corner at every surface depth: it is a glyph smaller than
a line of text, so it does not step with its surroundings. See [corners](../corners.md).

## Do / don't

- Do write the label as the choice itself ("Remember me"), not "Check to remember".
- Do give a group a `label`: it is what a screen reader reads on entering it.
- Do put short helper text in `description` rather than a second line in `label`.
- Don't use a checkbox for something that takes effect at once; use `Switch`.
- Don't hide the label; every checkbox needs visible text.

<!-- generated:examples -->

## Examples

### Basic

A controlled checkbox. `onChange` gets the new state, not an event; click the box or its label, or focus it and press Space.

```tsx
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [remember, setRemember] = useState(false);
  return <Checkbox label="Remember me" checked={remember} onChange={setRemember} />;
}
```

### With a description

`description` adds helper text under the label. A screen reader reads it after the name, and clicking it toggles the box too.

```tsx
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

export default function WithDescription() {
  const [digest, setDigest] = useState(true);
  return (
    <Checkbox
      label="Weekly digest"
      description="One email on Mondays with what was added to your library."
      checked={digest}
      onChange={setDigest}
    />
  );
}
```

### Select all

`indeterminate` shows a dash for a parent over a partly chosen list. Clicking it asks for the opposite of `checked`, so the parent is checked when nothing or some are chosen, and clears when all are.

```tsx
import { Space } from '@korzun/design/component';
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = ['Fiction', 'History', 'Science'];

export default function SelectAll() {
  const [chosen, setChosen] = useState<string[]>(['History']);
  const all = chosen.length === SHELVES.length;
  const some = chosen.length > 0 && !all;
  return (
    <Space direction="vertical" gap="xs" align="start">
      <Checkbox
        label="All shelves"
        checked={all}
        indeterminate={some}
        onChange={(on) => setChosen(on ? SHELVES : [])}
      />
      <Space direction="vertical" gap="xs" align="start">
        {SHELVES.map((shelf) => (
          <Checkbox
            key={shelf}
            label={shelf}
            checked={chosen.includes(shelf)}
            onChange={(on) =>
              setChosen(on ? [...chosen, shelf] : chosen.filter((s) => s !== shelf))
            }
          />
        ))}
      </Space>
    </Space>
  );
}
```

### Group

`CheckboxGroup` names a set of checkboxes and holds their values as one array, always in `options` order. `direction="horizontal"` lays them in a row that wraps; an option can be `disabled` on its own.

```tsx
import { Space, Text } from '@korzun/design/component';
import { CheckboxGroup } from '@korzun/design/control';
import { useState } from 'react';

const FORMATS = [
  { value: 'epub', label: 'EPUB', description: 'Reflowable text, best on most readers.' },
  { value: 'pdf', label: 'PDF' },
  { value: 'mobi', label: 'MOBI', disabled: true },
];

export default function Group() {
  const [formats, setFormats] = useState(['epub']);
  return (
    <Space direction="vertical">
      <CheckboxGroup label="Formats" options={FORMATS} value={formats} onChange={setFormats} />
      <CheckboxGroup
        label="Formats, in a row"
        direction="horizontal"
        options={FORMATS}
        value={formats}
        onChange={setFormats}
      />
      <Text tone="muted">Chosen: {formats.join(', ') || 'none'}</Text>
    </Space>
  );
}
```

### Disabled

`disabled` fades the checkbox and blocks it, checked or not. It leaves the tab order and is not submitted.

```tsx
import { Space } from '@korzun/design/component';
import { Checkbox } from '@korzun/design/control';

export default function Disabled() {
  return (
    <Space direction="vertical" gap="xs" align="start">
      <Checkbox label="Unchecked" checked={false} disabled onChange={() => {}} />
      <Checkbox label="Checked" checked disabled onChange={() => {}} />
      <Checkbox label="Mixed" checked={false} indeterminate disabled onChange={() => {}} />
    </Space>
  );
}
```

### In a form

`name` submits the value with the form: a checked box adds `name=value` (`on` when there is no `value`), an unchecked one adds nothing. Submit shows what the form sent.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, Checkbox, CheckboxGroup } from '@korzun/design/control';
import { type FormEvent, useState } from 'react';

const TOPICS = [
  { value: 'new', label: 'New releases' },
  { value: 'sales', label: 'Sales' },
  { value: 'events', label: 'Author events' },
];

export default function InAForm() {
  const [terms, setTerms] = useState(false);
  const [topics, setTopics] = useState(['new']);
  const [sent, setSent] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(new URLSearchParams(new FormData(e.currentTarget) as never).toString());
  };
  return (
    <Card title="Subscribe">
      <form onSubmit={submit}>
        <Space direction="vertical">
          <CheckboxGroup
            label="Topics"
            name="topic"
            options={TOPICS}
            value={topics}
            onChange={setTopics}
          />
          <Checkbox name="terms" label="I accept the terms" checked={terms} onChange={setTerms} />
          <Space justify="end">
            <Button type="primary" submit>
              Subscribe
            </Button>
          </Space>
          {sent !== null && <Text tone="muted">Sent {sent || 'nothing'}</Text>}
        </Space>
      </form>
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

### CheckboxGroupProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | Extra class on the `<fieldset>`, added last. Override with `'&&'` specificity, never `!important`. |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | `'vertical'` stacks the options, `'horizontal'` lays them in a row that wraps. |
| `disabled` | `boolean` | `false` | Fades and blocks every option. |
| `label` (required) | `ReactNode` |  | The group's visible name; a screen reader announces it on entering the group. |
| `name` | `string` |  | The field name every checkbox submits its value under; a checked option adds one entry. |
| `onChange` (required) | `(value: string[]) => void` |  | Receives the checked values in `options` order, not the order they were clicked. |
| `options` (required) | [ChoiceOption](#choiceoption)`[]` |  | The checkboxes, in display order. |
| `ref` | `Ref<HTMLFieldSetElement>` |  | Ref to the `<fieldset>` element. |
| `value` (required) | `string[]` |  | The `value`s of the checked options. |

### CheckboxProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` (required) | `boolean` |  | Controlled state. Without a change to it the box does not flip. |
| `className` | `string` |  | Extra class on the root, added last. Override with `'&&'` specificity. |
| `description` | `ReactNode` |  | Helper text under the label, linked by `aria-describedby`. Clicking it toggles the box too. |
| `disabled` | `boolean` | `false` | Fades the checkbox and blocks it; it leaves the tab order and is not submitted. |
| `indeterminate` | `boolean` | `false` | Shows a dash instead of a tick, for a "select all" over a partly chosen list, and sets the input's native `indeterminate` state, which assistive technology reads as mixed. Clicking still calls `onChange` with the opposite of `checked`. |
| `label` (required) | `ReactNode` |  | Visible label and accessible name. Clicking it toggles the box. |
| `name` | `string` |  | The field name the value is submitted under in a surrounding `<form>`. |
| `onChange` (required) | `(checked: boolean) => void` |  | Receives the new state, not an event. Not called while `disabled`. |
| `ref` | `Ref<HTMLInputElement>` |  | Ref to the native `<input type="checkbox">`, to focus it. |
| `value` | `string` |  | What a checked box submits under `name`. |

### ChoiceOption

One option of a [CheckboxGroup](./checkbox.md) or a [RadioGroup](./radio-group.md).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | `ReactNode` |  | Helper text under the label, linked to the option by `aria-describedby`. |
| `disabled` | `boolean` |  | Greys this option and blocks it, leaving the others usable. |
| `label` (required) | `ReactNode` |  | The visible label and accessible name. |
| `value` (required) | `string` |  | What the option stands for; the group's `value` holds these. Unique within the group. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.input` | `#FFFFFF` | `#1A1B1E` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.lineHeight.body` | `1.3` | `1.3` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.21.1** (2026-12-08): A checkbox or radio option takes its row's baseline from its label's text, ticked or not. Before, the row's baseline came from inside the box: an empty box (unticked) has no text, so the browser used its bottom edge, and a ticked one used the tick's. A `Checkbox` set in a line of text, such as inside a `Text` block, sat a few pixels off that text and the line was 2px taller unticked than ticked. Each control now starts with an invisible zero-width character (a `::before`, so no text in the page), aligned to the top of the row as the label is, which gives the row its baseline. The box is still centred where it was. A real-browser test (`checkbox.layout.test.tsx`) covers both controls, ticked and not. No API change.
- **0.8.0** (2026-11-28): New `Checkbox` (control): `checked`, `onChange`, `label`, optional `description`, `indeterminate`, `disabled`, `name` and `value`, on a native input so it submits with a form. New `CheckboxGroup` (a legend, `options`, an array `value` returned in option order, `direction`). New `ChoiceOption` type export, shared with `RadioGroup`. An `indeterminate` box is mixed through the input's native `indeterminate` state alone (no `aria-checked`). An empty `description` (`''`, `null`, `false`) renders nothing; a numeric `0` is shown. `CheckboxGroup` takes `className` (last on the fieldset) and a `ref` to the fieldset.

<!-- /generated:changelog -->
