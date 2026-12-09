---
title: RadioGroup
description: A labelled group of radio buttons where exactly one option is chosen, with arrow-key navigation.
category: Inputs
---
# RadioGroup

<!-- generated:import -->

`import { RadioGroup, type RadioGroupProps } from '@korzun/design/control'`

<!-- /generated:import -->

`RadioGroup` draws a set of native radio buttons under a legend: a ring with a
brand dot on the chosen one. It takes the same `ChoiceOption` shape as
`CheckboxGroup` (see [Checkbox](./checkbox.md)).

Use something else for: choosing none, one or several (`CheckboxGroup`), two or
three short labels that act like tabs or a view switch (`SegmentedControl`), more
than about six options (`Select`).

## Usage

### Behaviour

- Controlled: `value` is the chosen option's `value`, or `undefined` for none
  chosen. `onChange` receives the option's `value`; without a change to `value`
  the choice does not move.
- Choosing is never undone by clicking the chosen option again; to allow "none",
  add an option for it.
- An option's `description` is helper text under its label, linked by
  `aria-describedby`. Clicking it chooses the option.
- `direction="horizontal"` lays the options in a row that wraps; `'vertical'` is
  the default.
- An option's `disabled` blocks that option; the group's `disabled` blocks all.

### Keyboard

Tab enters the group at the chosen option (or the first enabled one when none is
chosen) and leaves it on the next Tab. ArrowDown and ArrowRight choose the next
enabled option, ArrowUp and ArrowLeft the previous one, wrapping at the ends and
skipping disabled options. Escape and other keys are not handled, so they reach a
surrounding dialog.

### Forms

`name` goes on every native radio, so the chosen value submits as `name=value`
with a surrounding `<form>`, and nothing submits while none is chosen. Without a
`name` the radios still group for the keyboard, but nothing is submitted.

### Styling

The ring is 1.25em, so it follows the label's text size, and the keyboard focus
ring shows around it only for keyboard focus. On a touch screen each row is at
least 44px tall.

### Corners

The ring is a circle at every surface depth, so it does not step with its
surroundings. See [corners](../corners.md).

## Do / don't

- Do give the group a `label`: it is what a screen reader reads on entering it.
- Do start with a value chosen when one option is a sensible default.
- Don't use a radio group for a yes/no setting; use `Switch` or `Checkbox`.
- Don't put more than a short sentence in a `description`.

<!-- generated:examples -->

## Examples

### Basic

A controlled group where exactly one option is chosen. `onChange` gets the option's `value`. Tab enters the group at the chosen option; the arrow keys move to and choose the next enabled one, wrapping.

```tsx
import { Space, Text } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const SORTS = [
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
  { value: 'added', label: 'Date added' },
];

export default function Basic() {
  const [sort, setSort] = useState<string | undefined>('title');
  return (
    <Space direction="vertical">
      <RadioGroup label="Sort by" options={SORTS} value={sort} onChange={setSort} />
      <Text tone="muted">Sorting by {sort}</Text>
    </Space>
  );
}
```

### Descriptions and rows

An option's `description` is helper text under its label, linked by `aria-describedby`. `direction="horizontal"` lays the options in a row that wraps. `value={undefined}` starts with nothing chosen.

```tsx
import { Space } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = [
  { value: 'private', label: 'Private', description: 'Only you can see this shelf.' },
  { value: 'friends', label: 'Friends', description: 'People you follow back.' },
  { value: 'public', label: 'Public', description: 'Anyone with the link.' },
];

const SIZES = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
];

export default function Descriptions() {
  const [visibility, setVisibility] = useState<string | undefined>('private');
  const [size, setSize] = useState<string | undefined>(undefined);
  return (
    <Space direction="vertical">
      <RadioGroup
        label="Visibility"
        options={SHELVES}
        value={visibility}
        onChange={setVisibility}
      />
      <RadioGroup
        label="Cover size"
        direction="horizontal"
        options={SIZES}
        value={size}
        onChange={setSize}
      />
    </Space>
  );
}
```

### Disabled

`disabled` fades and blocks every option. An option's own `disabled` blocks just that one, and the arrow keys skip it.

```tsx
import { Space } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team', disabled: true },
];

export default function Disabled() {
  const [plan, setPlan] = useState<string | undefined>('pro');
  return (
    <Space direction="vertical">
      <RadioGroup label="Plan" options={PLANS} value={plan} onChange={setPlan} />
      <RadioGroup label="Plan (locked)" options={PLANS} value="pro" onChange={() => {}} disabled />
    </Space>
  );
}
```

### In a form

`name` submits the chosen value with the form as `name=value`; with nothing chosen the field is absent. Submit shows what the form sent.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, RadioGroup } from '@korzun/design/control';
import { type FormEvent, useState } from 'react';

const DELIVERY = [
  { value: 'email', label: 'Email' },
  { value: 'kindle', label: 'Send to Kindle' },
  { value: 'download', label: 'Download only' },
];

export default function InAForm() {
  const [delivery, setDelivery] = useState<string | undefined>('email');
  const [sent, setSent] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get('delivery')));
  };
  return (
    <Card title="Delivery">
      <form onSubmit={submit}>
        <Space direction="vertical">
          <RadioGroup
            label="How should new books reach you?"
            name="delivery"
            options={DELIVERY}
            value={delivery}
            onChange={setDelivery}
          />
          <Space justify="end">
            <Button type="primary" submit>
              Save
            </Button>
          </Space>
          {sent !== null && <Text tone="muted">Sent delivery={sent}</Text>}
        </Space>
      </form>
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | Extra class on the `<fieldset>`, added last. Override with `'&&'` specificity, never `!important`. |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | `'vertical'` stacks the options, `'horizontal'` lays them in a row that wraps. |
| `disabled` | `boolean` | `false` | Fades and blocks every option. |
| `label` (required) | `ReactNode` |  | The group's visible name; a screen reader announces it on entering the group. |
| `name` | `string` |  | The field name the chosen value is submitted under in a surrounding `<form>`. Without it the radios still group for the keyboard, but nothing is submitted. |
| `onChange` (required) | `(value: string) => void` |  | Receives the chosen option's `value`. Not called for a disabled option. |
| `options` (required) | [ChoiceOption](../control/checkbox.md#choiceoption)`[]` |  | The choices, in display order. |
| `ref` | `Ref<HTMLFieldSetElement>` |  | Ref to the `<fieldset>` element. |
| `value` (required) | `string \| undefined` |  | The `value` of the chosen option; `undefined` for none chosen. |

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
| `theme.radius.circle` | `50%` | `50%` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.21.1** (2026-12-08): A checkbox or radio option takes its row's baseline from its label's text, ticked or not. Before, the row's baseline came from inside the box: an empty box (unticked) has no text, so the browser used its bottom edge, and a ticked one used the tick's. A `Checkbox` set in a line of text, such as inside a `Text` block, sat a few pixels off that text and the line was 2px taller unticked than ticked. Each control now starts with an invisible zero-width character (a `::before`, so no text in the page), aligned to the top of the row as the label is, which gives the row its baseline. The box is still centred where it was. A real-browser test (`checkbox.layout.test.tsx`) covers both controls, ticked and not. No API change.
- **0.8.0** (2026-11-28): New `RadioGroup` (control): a labelled set of native radios from `options` with one chosen `value`; Tab enters at the chosen option and the arrow keys move and choose, wrapping and skipping disabled ones. Takes `name`, `direction` and `disabled`. The group is named by its legend through `aria-labelledby`. Takes `className` (last on the fieldset) and a `ref` to the fieldset.

<!-- /generated:changelog -->
