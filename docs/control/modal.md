---
title: Modal
description: A modal on a native dialog element with a title, a body and an optional footer of actions.
category: Overlays
---
# Modal

<!-- generated:import -->

`import { Modal, type ModalProps } from '@korzun/design/control'`

<!-- /generated:import -->

A modal on a native `<dialog>` (via [`useModal`](use-modal.md)): a title, a body
(`children`), and an optional `footer` for actions. It is always mounted and
fully controlled by `open`. The title names the dialog for assistive tech.
Its height is capped to the viewport: a long body scrolls between a fixed
title and footer.

Use something else for: a yes/no question ([`ConfirmModal`](confirm-modal.md)),
a non-blocking notice (toast).

## Usage

### Behaviour to know

- Escape and a backdrop press-and-release both call `onClose`; it is the
  single dismissal path. `canDismiss={false}` blocks both.
- Escape goes to the innermost open layer first: a `Select` list or other
  popover open inside the dialog closes before the dialog, and a dialog opened
  over a still-open popover closes before that popover.
- Always mounted: toggle `open`, don't render it conditionally. Unmounting an
  open dialog skips `close()`, and Chromium then drops focus to `<body>`
  instead of the button that opened it.
- Focus is native: `showModal()` moves focus into the dialog and `close()`
  restores it to the opener.
- Height: the dialog stops `150px` short of the viewport on desktop (its
  `100px` top and `50px` bottom margins) and inside the safe-area margins on a
  phone. The title and footer keep their size; only the body scrolls.
- Clicks inside the dialog do not bubble to clickable ancestors.
- Content is one surface level in: Buttons in the body, header and `footer`
  (including nested ones inside a `Space`) default to 8px. An explicit
  `radius` on a Button still wins.

### Fresh state on every open

The body stays mounted while closed, so a form inside keeps what was typed and
a query in a child runs before the first open. When each open should start
fresh, pass `keepMounted={false}`: the `<dialog>` stays mounted (so focus
still returns to the opener), but its title, body and footer render only while
`open`. State inside them starts fresh on every open, and a query in a child
starts when the modal opens. This is the way to get what
`{open && <Modal open />}` was meant for.

For a confirm on each row of a long list, render one modal for the list and
open it for a target row (`const [target, setTarget] = useState<Row>()`,
`open={target !== undefined}`) rather than one modal per row.

### Which state resets

Where the state lives decides how to reset it.

- **State inside the Modal's children** (a form in the body): pass
  `keepMounted={false}`. Only the Modal's children remount, which is all the
  state there is.
- **State the body shares with the footer** (a field in the body, a Save button
  in the footer that reads it): this state lives in the component that renders
  `<Modal>`, and that component stays mounted, so `keepMounted={false}` does
  not reach it. Keep all the dialog's state in one component that renders the
  `<Modal>`, and key it per open with
  [`useOpenKey`](../hooks/use-open-key.md):

  ```tsx
  const key = useOpenKey(open);
  return <EditDialog key={key} open={open} onClose={close} />;
  ```

  Close still goes through `open`, so focus returns to the opener.
- **No reset effects.** Don't clear state in a `useEffect` that watches `open`:
  it paints one frame of the old state first, and it has to be repeated for
  every field.

### Testing

In jsdom, which has no `showModal()` or `close()`, the modal sets and removes
the `open` attribute itself and gives focus back to the opener on close. Tests
need no `HTMLDialogElement` stubs: query an open modal by role
(`getByRole('dialog', { name: 'Title' })`) with no `hidden: true`.

## Do / don't

- Do use [`ConfirmModal`](confirm-modal.md) for yes/no questions.
- Do pass `canDismiss={!loading}` while a request runs.
- Don't set `radius` on Buttons inside a Modal by hand; the depth does it.
- Don't write your own modal style files; build on `Modal`.
- Don't render it conditionally (`{open && <Modal …/>}`): focus is lost on
  close. Toggle `open`, and pass `keepMounted={false}` for fresh state on
  every open.
- Don't cap the body's height yourself (`maxHeight: '60vh'`,
  `overflow: 'scroll'`); the modal already scrolls a long body.
- Don't stub `showModal` / `close` in tests.

<!-- generated:examples -->

## Examples

### Basic

A title, a body and a footer with a `text` Cancel and a `primary` Save. `open` is
controlled and `onClose` takes no arguments: it runs for Escape and a click on the
backdrop, and closes nothing by itself, so it sets `open` to `false`. This demo
starts open; Review fixes opens it again.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [open, setOpen] = useState(true);
  const [saves, setSaves] = useState(0);
  const save = () => {
    setSaves((n) => n + 1);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Review fixes</Button>
      <Text tone="muted">Saved: {saves}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Fixes waiting"
        footer={
          <>
            <Button type="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="primary" onClick={save}>
              Save
            </Button>
          </>
        }
      >
        Three metadata fixes are waiting for review.
      </Modal>
    </Space>
  );
}
```

### Without a footer

With no `footer` no action bar is drawn. The dialog is dismissed with Escape or a
click on the backdrop, both of which call `onClose`.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal } from '@korzun/design/control';
import { useState } from 'react';

export default function NoFooter() {
  const [open, setOpen] = useState(false);
  const [dismissals, setDismissals] = useState(0);
  const dismiss = () => {
    setDismissals((n) => n + 1);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Show notice</Button>
      <Text tone="muted">Dismissed: {dismissals}</Text>
      <Modal open={open} onClose={dismiss} title="Sync finished">
        Press Escape or click outside the dialog to close it.
      </Modal>
    </Space>
  );
}
```

### Not dismissable while busy

`canDismiss={!saving}` makes Escape and backdrop clicks do nothing while a request
runs. The switch holds the busy state on so you can try both; the footer buttons
are disabled or loading to match, so every way out is gated the same.

```tsx
import { Space } from '@korzun/design/component';
import { Button, Modal, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function NotDismissable() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(true);
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Open busy dialog</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        canDismiss={!saving}
        title="Saving changes"
        footer={
          <>
            <Button type="text" disabled={saving} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="primary" loading={saving} onClick={() => setOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <Space direction="vertical">
          Escape and the backdrop are ignored while the request is in flight.
          <Switch name="saving" label="Request in flight" checked={saving} onChange={setSaving} />
        </Space>
      </Modal>
    </Space>
  );
}
```

### Form in a dialog

Controls in the body and a footer that saves. `Select` lists open inside the dialog
and Escape closes the list before the dialog. `canDismiss={!saving}` and a
`loading` Save keep it open until the request finishes.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal, Select, TextInput } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = ['Reading', 'To read', 'Finished', 'Abandoned'];

export default function Form() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | undefined>('');
  const [shelf, setShelf] = useState<string | undefined>('Reading');
  const [saved, setSaved] = useState('nothing yet');
  const save = () => {
    setSaving(true);
    setTimeout(() => {
      setSaved(`${shelf ?? 'no shelf'}, note “${note ?? ''}”`);
      setSaving(false);
      setOpen(false);
    }, 1000);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Edit book</Button>
      <Text tone="muted">Saved: {saved}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        canDismiss={!saving}
        title="Edit book"
        footer={
          <>
            <Button type="text" disabled={saving} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="primary" loading={saving} onClick={save}>
              Save
            </Button>
          </>
        }
      >
        <Space direction="vertical">
          <TextInput name="note" label="Note" layout="vertical" value={note} onChange={setNote} />
          <Select
            name="shelf"
            label="Shelf"
            layout="vertical"
            options={SHELVES}
            value={shelf}
            onChange={setShelf}
          />
        </Space>
      </Modal>
    </Space>
  );
}
```

### Long body

A body taller than the window scrolls on its own: the title and the footer stay
in view, and the dialog never grows past the viewport.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal } from '@korzun/design/control';
import { useState } from 'react';

const SECTIONS = Array.from({ length: 40 }, (_, i) => `Section ${i + 1}`);

export default function LongBody() {
  const [open, setOpen] = useState(false);
  const [kept, setKept] = useState(0);
  const keep = () => {
    setKept(SECTIONS.length);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Review sections</Button>
      <Text tone="muted">Kept: {kept}</Text>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Detected sections"
        footer={
          <>
            <Button type="text" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="primary" onClick={keep}>
              Keep all
            </Button>
          </>
        }
      >
        <Space direction="vertical">
          {SECTIONS.map((section) => (
            <Text key={section}>{section}</Text>
          ))}
        </Space>
      </Modal>
    </Space>
  );
}
```

### Fresh state on every open

`keepMounted={false}` renders the title, body and footer only while open, so the
note field inside starts empty each time. The `<dialog>` stays mounted, so focus
still returns to Add note on close.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, Modal, TextInput } from '@korzun/design/control';
import { useState } from 'react';

function NoteForm({ onSave }: { onSave: (note: string) => void }) {
  const [note, setNote] = useState<string | undefined>('');
  return (
    <Space direction="vertical">
      <TextInput name="note" label="Note" layout="vertical" value={note} onChange={setNote} />
      <Button type="primary" onClick={() => onSave(note ?? '')}>
        Save note
      </Button>
    </Space>
  );
}

export default function FreshOnOpen() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState('nothing yet');
  const save = (note: string) => {
    setSaved(`“${note}”`);
    setOpen(false);
  };
  return (
    <Space direction="vertical" align="start">
      <Button onClick={() => setOpen(true)}>Add note</Button>
      <Text tone="muted">Saved: {saved}</Text>
      <Modal open={open} onClose={() => setOpen(false)} title="Add a note" keepMounted={false}>
        <NoteForm onSave={save} />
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
| `children` | `ReactNode` |  | Body content, in secondary text colour. |
| `canDismiss` | `boolean` | `true` | When `false`, Escape and backdrop clicks are ignored; pass `!loading` while a request runs. |
| `className` | `string` |  | Extra class on the `<dialog>` element. Win specificity with `'&&'`, never `!important`. |
| `footer` | `ReactNode` |  | Action row. No footer bar is drawn when omitted. A `Space` placed directly in it grows to the bar's width. |
| `keepMounted` | `boolean` | `true` | When `false`, the title, body and footer render only while `open` (the `<dialog>` itself stays mounted), so state inside them starts fresh on every open and a query in a child starts on open. |
| `onClose` (required) | `() => void` |  | Called on Escape and a backdrop click (unless `canDismiss` is false); receives no event. Close the dialog here. |
| `open` (required) | `boolean` |  | Controls visibility. Keep the Modal mounted and toggle this; for fresh content on every open use `keepMounted={false}`. |
| `title` (required) | `ReactNode` |  | Header content; also the dialog's accessible name. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.recipe.modal.dialog` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.modal.footer` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.modal.header` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.space.xxxxl` | `1.5rem` | `1.5rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.17.1** (2026-12-06): Closing a dialog with the pointer (a Cancel or Done click, a backdrop click) gives focus back to the opener without a focus ring. `close()` returns focus by script, which Safari rings as if it came from the keyboard, so a link Button that opened a dialog showed a ring after a plain click on Cancel; the hook now focuses the opener again with `focusVisible: false` (Safari 18.4+, Chromium, Firefox). Closed from the keyboard (Escape, Enter on a button), the ring stays, so a keyboard user still sees where focus went. The opener sees one extra blur and focus pair on a pointer close. A real-browser test (`modal.layout.test.tsx`) covers both. No API change.
- **0.10.0** (2026-12-01): Docs: a "Which state resets" section says `keepMounted={false}` is for state in the body, `useOpenKey` for state shared with the footer, and that reset effects are not the way.
- **0.9.0** (2026-11-30): A `Space` placed directly in a Card or Modal `footer` now grows to the footer's width (`flex: 1 1 auto`), so `<Space justify="between">` spreads its children; a Space nested inside it, and a Button directly in the footer, are unchanged. Internal footer-slot context; a Space resets it for its children.
- **0.9.0** (2026-11-30): **Behaviour change:** the dialog's height is capped at every width (`calc(100dvh - 150px)` on desktop, from its 100px top and 50px bottom margins; the safe-area formula on phones, as before). The title and footer keep their size and a long body scrolls (`overflow-y: auto`), where it used to be clipped. `recipe.modal.dialog` gets the same cap and now scrolls as a whole (`overflow-y: auto`) at every width, so a hand-made `useModal` dialog scrolls instead of clipping.
- **0.9.0** (2026-11-30): New `keepMounted` (default `true`). With `keepMounted={false}` the `<dialog>` stays mounted but its title, body and footer render only while open, so state inside them starts fresh on every open and a query in a child starts on open; focus still returns to the opener on close, which `{open && <Modal open />}` loses.
- **0.7.0** (2026-11-28): `CardDivider` is now `Divider` and works anywhere: directly in a Card or Dialog body it reaches the edges as before (cancelling `space.xl` in a large Card, 1px in a small one, `space.xxl` in a Dialog, where it used to overhang everything but a large Card), and on the page, in a `CardRow`, `Alert`, `Surface` or nested Card it spans its container. The new `bleed` prop overrides that. **Breaking:** the old names `CardDivider`, `CardDividerProps` and `CardDividerAlign` are removed; import `Divider`, `DividerProps` and `DividerAlign`.
- **0.7.0** (2026-11-28): **Breaking:** `Dialog` is renamed `Modal` and `useModalDialog` is renamed `useModal`, matching `ConfirmModal`; behaviour is unchanged. The old names `Dialog`, `DialogProps` and `useModalDialog` are removed. The footer marker attribute is now `data-modal-footer`.
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): **Visible changes:**
  - Buttons in a Card default to 8px (they were 16px unless `radius="card"` was set), and Buttons in a Dialog body are 8px.
  - Selects directly on a Page get the page look (16px and the card shadow); in a Card or Dialog they stay 8px. This includes Selects in your own boxes on a Page (a `useModalDialog` modal, a `recipe.card.shell` or `recipe.row` box), because depth cannot see hand-drawn boxes: wrap their contents in `Surface`, or pass `surface="card"`.
  - Without a Page, a bare `Card` counts as depth 0: its Buttons go from 16px to 8px, a Card nested in it steps down, and a `CardRow` in it is 8px.
  - A Card nested in a Card or Dialog steps down (8px, then 4px), and so do its Buttons and Selects; `size="small"` keeps its extra 1px.
  - `CardRow` is 16px on a Page and 8px inside a Card (it was always 16px).
  - Buttons and Selects inside a Popover or Menu are 4px.
- **0.5.0** (2026-11-24): The internal `ButtonRadiusContext` is removed; Dialog footer Buttons are unchanged (8px).
- **0.4.0** (2026-11-23): Layer stack: popovers and dialogs now close innermost-first. Escape and an outside press only affect the topmost layer, so a popover inside a popover closes one level at a time. **Behaviour change:** a popover beneath an open dialog no longer takes its Escape or closes on a press inside the dialog.
- **0.3.0** (2026-11-22): New `Dialog` (control): a modal with a title, body and optional footer on a native `<dialog>`; `canDismiss` blocks Escape and backdrop dismissal while busy.
- **0.3.0** (2026-11-22): `ConfirmModal` is rebuilt on `Dialog`. No API or visual change; it is now named by its title (`aria-labelledby`).
- **0.3.0** (2026-11-22): `Popover` renders inside an open `<dialog>` that contains its anchor, so `Select` and `ChipsInput` work in modals.
- **0.3.0** (2026-11-22): Buttons in a `Dialog` footer default to `radius="modal"`; an explicit `radius` still wins. The radius applies to the footer only (a Dialog nested in a footer is unaffected), and `footer={false}`, `''` and `null` render no footer bar.

<!-- /generated:changelog -->
