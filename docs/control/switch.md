---
title: Switch
description: An on/off toggle with an optional label and description, a full-row layout for forms, and a loading state for saves in flight.
category: Inputs
---
# Switch

<!-- generated:import -->

`import { Switch, type SwitchProps, type SwitchRadiusValue } from '@korzun/design/control'`

<!-- /generated:import -->

An on/off toggle (`role="switch"`) with an optional label and description, a
full-row `horizontal` layout for forms, and a `loading` state for saves in
flight. Controlled: you own `checked`. The unchecked track is `bg.switchOff`, a
mid-grey that holds 3:1 on the page, a card and a shaded row in both themes.

Use something else for: one of several options (`SegmentedControl`, `Select`),
an action that happens on click (`Button`).

## Usage

### Behaviour

No `className`. Keyboard: Enter and Space toggle. Clicks and those keys stop
propagation, so a switch inside a clickable card row won't trigger the row.

### Choosing a radius

See [corners](../corners.md).

- In a shaded row (`layout="horizontal"`, or inside any field row): omit it
  (`inset`, a track one radius step squarer than the row: 4px in a Card's 8px
  row, 8px in a Page's 16px row).
- In a `Card` header (`headerAction`) a switch is already `pill` (the default there); elsewhere with no nearby corner to
  echo, pass `radius="pill"`. An explicit `radius` always wins.

## Do / don't

- Do pass `loading` while the save runs instead of `disabled`; `disabled` means
  "you may not change this".
- Do give a label-less switch an `ariaLabel`; `name` is a machine key.
- Don't expect a switch to submit with a `<form>`; send `checked` from state.
- Don't put an interactive element in `description` of a `horizontal` switch:
  clicking it toggles the switch.

<!-- generated:examples -->

## Examples

### Basic

A controlled switch with a visible `label`. `onChange` receives the new
value, not an event; Enter and Space toggle it from the keyboard.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [checked, setChecked] = useState(true);
  return (
    <Space direction="vertical">
      <Switch name="notifications" label="Notifications" checked={checked} onChange={setChecked} />
      <Text tone="muted">Notifications: {checked ? 'on' : 'off'}</Text>
    </Space>
  );
}
```

### Layouts

`default` puts the track and the label inline. `horizontal` is a full-width
shaded row with the label and `description` on the left and the track on the
right, and the whole row toggles. In both, the `description` is helper text
linked by `aria-describedby`.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Layouts() {
  const [inline, setInline] = useState(true);
  const [row, setRow] = useState(false);
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="default"
        </Text>
        <Switch
          name="sync"
          label="Sync over Wi-Fi only"
          description="Large downloads wait for a Wi-Fi connection."
          checked={inline}
          onChange={setInline}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          layout="horizontal"
        </Text>
        <Switch
          name="grayscale"
          label="Grayscale"
          layout="horizontal"
          description="Convert covers to grayscale for monochrome screens."
          checked={row}
          onChange={setRow}
        />
      </Space>
    </Space>
  );
}
```

### Radius

`inset` is the track corner for a switch in a shaded row: concentric with the
row's own corner. `pill` is the capsule for a switch with no nearby corner to
echo.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Radius() {
  const [inset, setInset] = useState(true);
  const [pill, setPill] = useState(true);
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          radius="inset", in a shaded row
        </Text>
        <Switch
          name="inset"
          label="Inset track"
          layout="horizontal"
          radius="inset"
          checked={inset}
          onChange={setInset}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          radius="pill", no corner nearby
        </Text>
        <Switch name="pill" label="Pill track" radius="pill" checked={pill} onChange={setPill} />
      </Space>
    </Space>
  );
}
```

### In a Card

A setting row in the body takes the default `inset` track. A switch in the
header, with no nearby corner, is a `pill` by default (no `radius` needed);
with no visible label it needs an `ariaLabel`.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function InACard() {
  const [isShared, setIsShared] = useState(false);
  const [comments, setComments] = useState(true);
  return (
    <Card
      title="Sharing"
      headerAction={
        <Switch
          name="isShared"
          ariaLabel="Share with the team"
          checked={isShared}
          onChange={setIsShared}
        />
      }
    >
      <Space direction="vertical">
        <Switch
          name="comments"
          label="Comments"
          layout="horizontal"
          description="Let people with access leave comments on the document."
          checked={comments}
          onChange={setComments}
        />
        <Text tone="muted">Shared with the team: {isShared ? 'yes' : 'no'}</Text>
      </Space>
    </Card>
  );
}
```

### Loading and disabled

`loading` marks a save in flight: clicks are ignored and the thumb turns into
a loading mark after a short delay (a squared ring on the default `inset` radius,
a round spinner on `pill`), while the switch keeps its colour. `disabled`
fades the whole control and means "you may not change this". The button holds
the save open; the count shows that clicks during it do nothing.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function LoadingAndDisabled() {
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState(false);
  const [saving, setSaving] = useState(true);
  const [changes, setChanges] = useState(0);
  return (
    <Space direction="vertical">
      <Switch
        name="push-device"
        label="This device"
        checked={subscribed}
        loading={saving}
        onChange={(next) => {
          setSubscribed(next);
          setChanges((n) => n + 1);
        }}
      />
      <Switch
        name="push-device-pill"
        label="This device (pill)"
        radius="pill"
        checked={subscribed}
        loading={saving}
        onChange={setSubscribed}
      />
      <Space>
        <Button onClick={() => setSaving((s) => !s)}>
          {saving ? 'Finish save' : 'Start save'}
        </Button>
      </Space>
      <Text tone="muted">Changes made: {changes}</Text>
      <Switch
        name="push-email"
        label="Email (not available)"
        disabled
        checked={email}
        onChange={setEmail}
      />
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` |  | Accessible name for a switch with no visible `label`, because something outside it already carries the name (a grid's row and column headers). It wins over `label`. Without either, `name` is announced. |
| `checked` (required) | `boolean` |  | Controlled on/off state. |
| `description` | `ReactNode` |  | Helper text under the label, linked by `aria-describedby`. |
| `disabled` | `boolean` | `false` | Fades the switch to 40% and removes it from the tab order. |
| `label` | `string` |  | Visible label and accessible name (`ariaLabel` wins over it). |
| `layout` | `'default' \| 'horizontal'` | `'default'` | `'default'`: track then label, inline. `'horizontal'`: a full-width shaded row (`bg.cardHeader`, corners by surface depth) with label and description on the left and the track on the right; the whole row toggles, description included. |
| `loading` | `boolean` | `false` | A save driven by this switch is in flight. Clicks are ignored at once and `aria-busy` is set; the thumb becomes a spinner only after 150ms, so fast saves do not flash. The switch keeps its colour and shows the position it is saving. |
| `name` (required) | `string` |  | Not a form field (no hidden input); only the last-resort accessible name. |
| `onChange` (required) | `(checked: boolean) => void` |  | Receives the new value, not an event. Not called while `disabled` or `loading`. |
| `radius` | `'inset' \| 'pill'` | `'inset'` | The corner shape of the track. Leave it for a switch in a shaded row (`layout="horizontal"` or a field row), where the track is concentric with the row; `'pill'` suits a Card header or any spot with no nearby corner. See [Choosing a radius](#choosing-a-radius). Defaults to `'pill'` inside a Card's `headerAction`, `'inset'` anywhere else; an explicit value wins. |

### Types

```ts
/** Corner shape of a Switch track. */
type SwitchRadiusValue = 'inset' | 'pill';
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.input` | `#FFFFFF` | `#1A1B1E` |
| `theme.color.bg.switchOff` | `#868686` | `#6E7480` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.brand.outline` | `#91CAFF` | `rgba(54, 150, 254, 0.45)` |
| `theme.color.text.description` | `#585863` | `#A8ADB6` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.pill` | `999px` | `999px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.label` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.row` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.spinner` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): A `Switch` in a Card's `headerAction` now defaults to `radius="pill"` (it was `inset` there, as anywhere); an explicit `radius` still wins. Card provides an internal header-slot context for it.
- **0.7.0** (2026-11-28): While loading, an `inset` (squared) switch shows a rounded-square ring with an arc travelling around it in the thumb's place, instead of the round spinner, which clashed with its square corners. A `pill` switch keeps the round spinner.
- **0.7.0** (2026-11-28): Corners follow surface depth, like `Button` and `Select`: `lg` directly on a `Page`, `md` in a Card or Dialog (unchanged), `sm` two or more levels in (a nested Card, a `CardRow` or `Surface` in a Card, a Popover). A field's shaded row and the field in it take the same radius; `ChipsInput` chips and a horizontal `Switch`'s `inset` track are a step squarer than their box. With no surface above, each keeps its 0.6.0 look. **Visible changes:** fields and Tags placed directly on a Page get 16px corners, and Tags inside a `CardRow` in a Card get 4px. A text field, `ChipsInput` box or field label directly on a Page also moves its text 16px in from the edge (8px elsewhere), the inset `Button` keeps, so it clears the deeper corner.
- **0.7.0** (2026-11-28): The unchecked track is the new `color.bg.switchOff` token (`#868686` light, `#6E7480` dark), about 3:1 on `bg.page`, `bg.card` and `bg.cardHeader`; it was `border.default` (1.16:1 on a shaded row). The loading spinner on an unchecked track is now the thumb colour.
- **0.0.6** (2026-11-21): New `theme.recipe.row`: the shaded field row (`bg.cardHeader`, `radius.md`, padding `md lg md sm`), for custom rows beside form fields. `Switch`'s horizontal layout now uses it and looks the same.

<!-- /generated:changelog -->
