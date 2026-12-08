---
title: ConfirmModal
description: A ready-made yes/no modal with a title, a body, and Cancel and Confirm buttons.
category: Overlays
---
# ConfirmModal

<!-- generated:import -->

`import { ConfirmModal, type ConfirmModalProps } from '@korzun/design/control'`

<!-- /generated:import -->

A ready-made yes/no modal built on [`Modal`](modal.md): a title, a body
(`children`), and a footer with a text Cancel and a primary Confirm button. It
is always mounted and fully controlled by `isOpen`; with `keepMounted={false}`
its title, body and buttons render only while open.

Use something else for: a modal with more than two actions, or a form that is
more than a field or two (use [`Modal`](modal.md) for anything that is not yes/no), or a non-blocking
notice (toast).

## Usage

### Behaviour to know

- Footer buttons already get `md` corners from `Modal`'s depth; the dialog uses
  `recipe.modal.dialog` (`radius.lg`, it sits on the page). See
  [corners](../corners.md).
- `form` wraps the body in a `<form>` and makes Confirm its submit button, so Enter
  in a field confirms. It cannot double-confirm, and does nothing while Confirm is
  disabled or `loading`. Confirm stays `aria-disabled` and out of the tab order, as
  in plain mode, so focus is not lost when it turns `loading`; see the
  [disabled guide](../disabled.md). While `loading`, the phrase field is read-only
  rather than disabled, so it keeps focus.
- `confirmPhrase` implies `form`: it adds the `Type "<phrase>" to confirm` field
  (focused on open, cleared on close) and keeps Confirm disabled until the text
  matches exactly, case included. Use it for destructive, hard-to-undo actions.
- `onCancel` is the single dismissal path, so whatever you do there runs for
  Escape and backdrop clicks too.
- The body keeps its state while closed. Pass `keepMounted={false}` for a body
  that starts fresh on every open (a checkbox unticked, a query re-run); see
  [Modal](modal.md#fresh-state-on-every-open). The phrase field is cleared
  either way.
- For a confirm on each row of a long list, render one ConfirmModal for the
  list and open it for a target row (`const [target, setTarget] = useState<Row>()`).
- In jsdom, tests need no `showModal` / `close` stubs; see
  [Modal](modal.md#testing).

### Styling

No `className`.

## Do / don't

- Do pass `loading` while the request runs, so the user can't dismiss mid-flight.
- Do close the modal in both `onCancel` and (after success) `onConfirm`.
- Don't render it conditionally (`{open && <ConfirmModal …/>}`): focus is lost
  on close. Toggle `isOpen`, with `keepMounted={false}` for a fresh body.
- Don't pass `icon={<AlertOctagonFilledIcon />}`; pass the component.

<!-- generated:examples -->

## Examples

### Basic

A yes/no question with a `title`, a body and custom `confirmText` and `cancelText`.
`onConfirm` and `onCancel` take no arguments, and `onConfirm` does not close the
modal: it sets `isOpen` to `false` itself. `onCancel` also runs for Escape and a
click on the backdrop. This demo starts open; Sync library opens it again.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, ConfirmModal } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [isOpen, setIsOpen] = useState(true);
  const [answer, setAnswer] = useState('none yet');
  const answerWith = (value: string) => {
    setAnswer(value);
    setIsOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setIsOpen(true)}>Sync library</Button>
      <Text tone="muted">Answer: {answer}</Text>
      <ConfirmModal
        isOpen={isOpen}
        title="Sync library?"
        confirmText="Sync now"
        cancelText="Not now"
        onCancel={() => answerWith('not now')}
        onConfirm={() => answerWith('sync now')}
      >
        This checks every connected device for new books.
      </ConfirmModal>
    </Space>
  );
}
```

### Destructive confirmation

`danger` turns Confirm red and tints the `icon`, which takes a component
(`icon={AlertOctagonFilledIcon}`), not an element. While the deletion runs, `loading`
puts a spinner on Confirm, disables both buttons and ignores Escape and the
backdrop. `onConfirm` closes the modal itself once the work is done.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, ConfirmModal } from '@korzun/design/control';
import { AlertOctagonFilledIcon } from '@korzun/design/icon/filled';
import { useState } from 'react';

export default function Danger() {
  const [isOpen, setIsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(0);
  const remove = () => {
    setDeleting(true);
    setTimeout(() => {
      setDeleted((n) => n + 1);
      setDeleting(false);
      setIsOpen(false);
    }, 1000);
  };
  return (
    <Space direction="vertical" align="start">
      <Button danger onClick={() => setIsOpen(true)}>
        Delete
      </Button>
      <Text tone="muted">Books deleted: {deleted}</Text>
      <ConfirmModal
        isOpen={isOpen}
        title="Delete book?"
        confirmText="Delete"
        danger
        icon={AlertOctagonFilledIcon}
        loading={deleting}
        onCancel={() => setIsOpen(false)}
        onConfirm={remove}
      >
        This can’t be undone.
      </ConfirmModal>
    </Space>
  );
}
```

### Loading

`loading` puts a spinner on Confirm, disables both buttons and makes Escape and the
backdrop do nothing. The switch holds it on so you can try to dismiss the modal;
turn it off and Cancel, Escape and the backdrop work again.

```tsx
import { Space } from '@korzun/design/component';
import { Button, ConfirmModal, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Loading() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setIsOpen(true)}>Publish</Button>
      <ConfirmModal
        isOpen={isOpen}
        title="Publish changes?"
        confirmText="Publish"
        loading={loading}
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      >
        <Space direction="vertical">
          The request is in flight.
          <Switch name="loading" label="Loading" checked={loading} onChange={setLoading} />
        </Space>
      </ConfirmModal>
    </Space>
  );
}
```

### Confirm disabled

`confirmDisabled` disables only Confirm, here until the switch in the body is on.
Cancel and dismissal keep working.

```tsx
import { Space } from '@korzun/design/component';
import { Button, ConfirmModal, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function ConfirmDisabled() {
  const [isOpen, setIsOpen] = useState(false);
  const [understood, setUnderstood] = useState(false);
  const close = () => {
    setIsOpen(false);
    setUnderstood(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setIsOpen(true)}>Reset library</Button>
      <ConfirmModal
        isOpen={isOpen}
        title="Reset library?"
        confirmText="Reset"
        confirmDisabled={!understood}
        danger
        onCancel={close}
        onConfirm={close}
      >
        <Space direction="vertical">
          Every book is removed from this device.
          <Switch
            name="understood"
            label="I understand"
            checked={understood}
            onChange={setUnderstood}
          />
        </Space>
      </ConfirmModal>
    </Space>
  );
}
```

### Type to confirm

`confirmPhrase` adds a field labelled `Type "DELETE" to confirm`. Confirm stays disabled until
it holds exactly that text, and Enter in the field confirms. The field is focused on open and
cleared on close. `form` alone does the same Enter-to-confirm for your own fields.

```tsx
import { Button, ConfirmModal } from '@korzun/design/control';
import { useState } from 'react';

export default function TypeToConfirm() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button danger onClick={() => setIsOpen(true)}>
        Delete library
      </Button>
      <ConfirmModal
        isOpen={isOpen}
        title="Delete library?"
        confirmText="Delete"
        confirmPhrase="DELETE"
        danger
        onCancel={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      >
        This removes every book and cannot be undone.
      </ConfirmModal>
    </>
  );
}
```

### Fresh state on every open

`keepMounted={false}` renders the body only while open, so the checkbox in it
starts unticked each time: Confirm waits for it again on every open.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Checkbox, ConfirmModal } from '@korzun/design/control';
import { useState } from 'react';

function Acknowledge({ onChange }: { onChange: (ticked: boolean) => void }) {
  const [ticked, setTicked] = useState(false);
  const toggle = (value: boolean) => {
    setTicked(value);
    onChange(value);
  };
  return <Checkbox checked={ticked} onChange={toggle} label="I have a backup of this project" />;
}

export default function FreshOnOpen() {
  const [isOpen, setIsOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [removed, setRemoved] = useState(0);
  const open = () => {
    setAcknowledged(false);
    setIsOpen(true);
  };
  const remove = () => {
    setRemoved((n) => n + 1);
    setIsOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={open}>Remove project</Button>
      <Text tone="muted">Removed: {removed}</Text>
      <ConfirmModal
        isOpen={isOpen}
        keepMounted={false}
        title="Remove this project?"
        confirmText="Remove"
        danger
        confirmDisabled={!acknowledged}
        onCancel={() => setIsOpen(false)}
        onConfirm={remove}
      >
        <Acknowledge onChange={setAcknowledged} />
      </ConfirmModal>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | Body content, in secondary text colour. |
| `cancelText` | `string` | `'Cancel'` | Cancel button label. |
| `confirmDisabled` | `boolean` | `false` | Disables only the Confirm button (e.g. until a checkbox is ticked). With `confirmPhrase`, Confirm also waits for the phrase. |
| `confirmPhrase` | `string` |  | Type-to-confirm (an empty string counts as unset): shows a field labelled `Type "<phrase>" to confirm` under the body and keeps Confirm disabled until it holds exactly this text (case-sensitive). The field is focused when the modal opens and cleared when it closes. Implies `form`. |
| `confirmText` | `string` | `'Confirm'` | Confirm button label. |
| `danger` | `boolean` | `false` | Red Confirm button; also tints `icon` red. |
| `form` | `boolean` | `false` | Wraps the body in a `<form>` and makes Confirm its submit button, so Enter in a field confirms (once, and not while Confirm is disabled or `loading`). Confirm stays `aria-disabled` and out of the tab order, as in plain mode. |
| `icon` | `ComponentType<IconProps>` |  | Icon component shown before the title (`icon={AlertOctagonFilledIcon}`), not an element. |
| `isOpen` | `boolean` | `false` | Controls visibility. Keep the modal mounted and toggle this; for a fresh body on every open use `keepMounted={false}`. |
| `keepMounted` | `boolean` | `true` | When `false`, the title, body and buttons render only while `isOpen` (the `<dialog>` itself stays mounted), so state in the body starts fresh on every open and a query in a child starts on open. |
| `loading` | `boolean` | `false` | Spinner on Confirm; disables both buttons and blocks Escape and backdrop dismissal. |
| `onCancel` | `() => void` | `() => {}` | Called by Cancel, Escape, and a backdrop click; receives no event. Close the modal here. |
| `onConfirm` | `() => void` | `() => {}` | Receives no event and does not close the modal: set `isOpen` to `false` yourself. |
| `title` | `string` | `'Confirm action'` | Header text. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.17.1** (2026-12-06): Closing a dialog with the pointer (a Cancel or Done click, a backdrop click) gives focus back to the opener without a focus ring. `close()` returns focus by script, which Safari rings as if it came from the keyboard, so a link Button that opened a dialog showed a ring after a plain click on Cancel; the hook now focuses the opener again with `focusVisible: false` (Safari 18.4+, Chromium, Firefox). Closed from the keyboard (Escape, Enter on a button), the ring stays, so a keyboard user still sees where focus went. The opener sees one extra blur and focus pair on a pointer close. A real-browser test (`modal.layout.test.tsx`) covers both. No API change.
- **0.9.0** (2026-11-30): New `keepMounted` (default `true`). With `keepMounted={false}` the `<dialog>` stays mounted but its title, body and footer render only while open, so state inside them starts fresh on every open and a query in a child starts on open; focus still returns to the opener on close, which `{open && <Modal open />}` loses.
- **0.8.0** (2026-11-28): The disabled rule is now one rule (see the disabled guide): fields use native `disabled`; actions are `aria-disabled` with `tabIndex` `-1`, so a focused action keeps focus while it turns disabled or loading. A `submit` Button (so `ConfirmModal`'s Confirm in form mode) was a natively disabled `<button>`; it is now `aria-disabled`, off the tab order and blocks its own click, so Enter in a form field still never submits through it. A disabled `FileDrop` leaves the tab order.
- **0.8.0** (2026-11-28): New `form`: the body sits in a `<form>` and Confirm is its submit button, so Enter in a field confirms once, and never while Confirm is disabled or `loading`. Confirm is `aria-disabled` and out of the tab order while blocked, as in plain mode, and the submit handler ignores a blocked submit. New `confirmPhrase` (implies `form`): a field labelled `Type "<phrase>" to confirm`, focused on open and cleared on close, keeps Confirm disabled until it holds exactly the phrase; an empty `confirmPhrase` counts as unset (no field). While `loading` the phrase field is read-only rather than disabled, so it keeps focus.
- **0.3.0** (2026-11-22): `ConfirmModal` is rebuilt on `Dialog`. No API or visual change; it is now named by its title (`aria-labelledby`).

<!-- /generated:changelog -->
