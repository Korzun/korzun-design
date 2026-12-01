---
title: useOpenKey
description: A counter that goes up each time `open` turns true; key a dialog's state holder by it so every open starts fresh.
category: Hooks
---
# useOpenKey

<!-- generated:import -->

`import { useOpenKey } from '@korzun/design/hooks'`

<!-- /generated:import -->

A counter that goes up each time `open` turns true. Keyed on the component that
holds a dialog's state, it gives every open fresh state, including state the
body shares with the footer. See [Modal](../control/modal.md#which-state-resets)
for when to use it instead of `keepMounted={false}`.

## Usage

### `useOpenKey(open)`

```ts
useOpenKey(open: boolean): number
```

Starts at `0`, or `1` when it mounts open, and adds `1` on each `false → true`
change of `open`. It stays the same while `open` stays true and after it turns
false, so the dialog does not remount as it closes. It is computed while rendering (the previous `open` is kept in state), so
there is no effect and no render at the old key.

```tsx
const key = useOpenKey(open);
return <EditDialog key={key} open={open} onClose={close} />;
```

`EditDialog` keeps all the dialog's state and renders the `<Modal>`; the new
key remounts it, so every `useState` in it starts again. Close still goes
through the Modal's `open` prop, so focus returns to the opener.

A hook: call it at the top of a component, not in a condition or callback.

## Do / don't

- Do key the component that renders `<Modal>` and holds the state, not the `<Modal>` itself.
- Don't reset state with an effect on `open`; it paints one frame of the old state first.
- Don't use it when all the state is in the body: `keepMounted={false}` alone is simpler.

<!-- generated:examples -->

## Examples

### useOpenKey

The dialog's state lives in `EditDialog`, which renders both the body and the footer.
Keyed by `useOpenKey(open)`, it starts empty on every open, and focus still returns to
Add task on close. Type something, close and open again.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal, TextInput } from '@korzun/design/control';
import { useOpenKey } from '@korzun/design/hooks';
import { useState } from 'react';

function EditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [task, setTask] = useState<string | undefined>('');
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a task"
      footer={
        <Button type="primary" disabled={!task} onClick={onClose}>
          Add “{task}”
        </Button>
      }
    >
      <TextInput name="task" label="Task" layout="vertical" value={task} onChange={setTask} />
    </Modal>
  );
}

export default function UseOpenKey() {
  const [open, setOpen] = useState(false);
  const key = useOpenKey(open);
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Add task</Button>
      <Text tone="muted">Opened {key} times</Text>
      <EditDialog key={key} open={open} onClose={() => setOpen(false)} />
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

This module takes no props; see Usage for its API.

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

This module has no styles of its own.

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.10.0** (2026-12-01): New `useOpenKey(open)` (hook, `@korzun/design/hooks`): a counter that starts at 0, or 1 when it mounts open, and goes up by one each time `open` turns true. Key the component that holds a dialog's state by it (`const key = useOpenKey(open); <EditDialog key={key} … />`) so state the body shares with the footer starts fresh on every open, which `keepMounted={false}` cannot reach. Computed while rendering, with no effect.

<!-- /generated:changelog -->
