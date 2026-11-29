---
title: FileDrop
description: A dashed drop zone that is also a button: drop files on it or press it to open the file picker.
category: Inputs
---
# FileDrop

<!-- generated:import -->

`import { FileDrop, type FileDropProps } from '@korzun/design/control'`

<!-- /generated:import -->

`FileDrop` is a dashed box with a label and an optional hint. Files dropped on
it, or chosen in the file picker that opens when you click it or press Enter or
Space on it, are checked against `accept`, `maxSize` and `multiple` and then
handed to `onFiles`. While files are dragged over it, the border and fill turn
to the brand colour.

Use something else for: an action that is not about files (`Button`), a value
the user types (`TextInput`).

## Usage

### Checking files

The browser's `accept` only filters the picker, and not even that when the user
picks "All files", so `FileDrop` checks every file itself, whether dropped or
picked. `accept` is the native syntax: extensions (`.epub`, matched in any
case), MIME types (`application/pdf`) and wildcards (`image/*`), separated by
commas. A file passes if it matches any entry. Spaces after the commas are
fine, and an empty `accept` accepts everything.

Give both the extension and the MIME type for a format (`.epub,application/epub+zip`):
`file.type` is empty for some files on some operating systems, so a MIME-only
entry can reject a good file, and an extension-only entry misses a file with no
extension.

Each file is checked in this order, and the first failure names the reason
given to `onReject`:

1. `'count'`: without `multiple`, a drop or pick of two or more files is
   rejected whole, and none reaches `onFiles`.
2. `'type'`: the file is not in `accept`.
3. `'size'`: the file is larger than `maxSize` bytes (a file of exactly
   `maxSize` passes).

### Mixed drops

When some files of a `multiple` drop are valid and some are not, `FileDrop`
accepts the valid ones and rejects the rest: `onFiles` is called once with the
valid files, and `onReject` once for each reason that occurred, `'type'` before
`'size'`. Reject the whole batch yourself, if you want that, by ignoring
`onFiles` when `onReject` has been called. Without `onReject`, rejected files
are dropped silently, so show a message from it as
[Accept and reject](#accept-and-reject) does.

### Keyboard and accessibility

The zone is one button in the tab order: Enter and Space open the picker, as
a click does. The file input behind it is hidden from the keyboard and screen
readers, so there is one control, named by `label` and described by `hint`.
The same input is cleared after every pick, so choosing the same file twice in
a row calls `onFiles` both times. A disabled zone has `aria-disabled` and
`tabIndex` `-1`, so it is not a Tab stop, a focused zone keeps focus when it
turns disabled, and it does nothing (see [disabled](../disabled.md)).

The zone announces nothing when files arrive or are refused. Report the result
through the app's own live region: a `role="status"` element, or an
`ErrorMessage` for a refusal, as [Accept and reject](#accept-and-reject) does.

### Dragging

Only drags that carry files light the zone up, and the highlight stays steady
while the pointer crosses the label and hint. It clears when the drag leaves
for elsewhere on the page, when the drag ends anywhere (a drop or a cancel), and
when the zone is disabled. Drops are handled on the zone
only; a file dropped elsewhere on the page is left to the browser.

### Forms

`FileDrop` is not a form field: it has no `name` and submits nothing. Keep the
files you receive in state and send them yourself.

### Styling

The root takes `className`. `children` sits inside the button, so keep it
non-interactive.

### Corners

The box's corners follow surface depth, one radius step per nesting level.
See [corners](../corners.md).

<!-- generated:examples -->

## Examples

### Basic

A drop zone that is also a button: drop a file on it, or click it, press Enter or press Space to open the file picker. `onFiles` receives the chosen files as an array.

```tsx
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop a file here or click to browse"
        hint="Any file"
        onFiles={(files) => setNames(files.map((file) => file.name))}
      />
      <Text tone="muted">
        {names.length > 0 ? `Chosen: ${names.join(', ')}` : 'Nothing chosen yet'}
      </Text>
    </Space>
  );
}
```

### Accept and reject

`accept` takes extensions (matched in any case), MIME types and wildcards such as `image/*`; it is checked on drops and picks, since the browser only filters the picker. With `multiple`, the valid files of a drop reach `onFiles` and `onReject` hears the rest with the reason: `'type'`, `'size'` (over `maxSize`) or `'count'` (several files without `multiple`).

```tsx
import { ErrorMessage, Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useState } from 'react';

const REASONS = {
  type: 'is not an EPUB',
  size: 'is over 1 KB',
  count: 'was one of several files; drop one at a time',
};

export default function AcceptAndReject() {
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState('');
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop EPUB files here or click to browse"
        hint="EPUB, up to 1 KB each"
        accept=".epub,application/epub+zip"
        maxSize={1024}
        multiple
        onFiles={(files) => {
          setError('');
          setNames(files.map((file) => file.name));
        }}
        onReject={(files, reason) =>
          setError(`${files.map((f) => f.name).join(', ')} ${REASONS[reason]}`)
        }
      />
      <ErrorMessage>{error}</ErrorMessage>
      <Text tone="muted">
        {names.length > 0 ? `Accepted: ${names.join(', ')}` : 'Nothing accepted yet'}
      </Text>
    </Space>
  );
}
```

### Custom children

`children` renders inside the zone under the hint, here a preview of the chosen image. Keep it non-interactive: the zone is a button. Dropping or picking another image replaces it.

```tsx
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useEffect, useRef, useState } from 'react';

export default function CoverImage() {
  const [cover, setCover] = useState<{ name: string; url: string }>();
  const current = useRef<string>(undefined);
  // Free the last preview when the page goes away.
  useEffect(() => () => (current.current ? URL.revokeObjectURL(current.current) : undefined), []);
  return (
    <FileDrop
      label="Drop a cover image or click to browse"
      hint="Any image"
      accept="image/*"
      onFiles={([file]) => {
        if (current.current) URL.revokeObjectURL(current.current);
        current.current = URL.createObjectURL(file);
        setCover({ name: file.name, url: current.current });
      }}
    >
      {cover && (
        <Space as="span" direction="vertical" align="center" gap="xs">
          <img src={cover.url} alt="" width={96} />
          <Text as="span" size="sm" tone="muted">
            {cover.name}
          </Text>
        </Space>
      )}
    </FileDrop>
  );
}
```

### Disabled

A disabled zone fades, opens no picker and ignores drops. It is announced as disabled and leaves the tab order, and a focused zone keeps focus.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button, FileDrop } from '@korzun/design/control';
import { useState } from 'react';

export default function Disabled() {
  const [disabled, setDisabled] = useState(true);
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop a file here or click to browse"
        hint={disabled ? 'Uploads are paused' : 'Uploads are on'}
        disabled={disabled}
        onFiles={() => setDisabled(true)}
      />
      <Space>
        <Button onClick={() => setDisabled((on) => !on)}>
          {disabled ? 'Enable uploads' : 'Pause uploads'}
        </Button>
        <Text tone="muted">{disabled ? 'Disabled' : 'Enabled: a drop pauses uploads again'}</Text>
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
| `children` | `ReactNode` |  | Extra content under the hint, such as a preview of the chosen file. It sits inside the button, so keep it non-interactive. |
| `accept` | `string` |  | Which files are allowed, as the native `accept` attribute: comma-separated extensions (`.epub`, matched case-insensitively), MIME types (`application/pdf`) and wildcards (`image/*`). The browser only filters the picker with it, so `FileDrop` checks dropped and picked files itself. Unset, any file passes. |
| `className` | `string` |  | Extra class on the root, added last. |
| `disabled` | `boolean` | `false` | Fades the zone and blocks the picker and drops. It stays `aria-disabled` and leaves the tab order (`tabIndex` `-1`), so a focused zone keeps focus. |
| `hint` | `ReactNode` |  | A secondary line under the label, read as the zone's description: the accepted types or the size limit. |
| `label` (required) | `ReactNode` |  | The zone's accessible name and its main line of text, e.g. "Drop books here or click to browse". |
| `maxSize` | `number` |  | The largest allowed file, in bytes. A larger file is rejected with reason `'size'`. |
| `multiple` | `boolean` | `false` | Allows several files at once. Without it, a drop or pick of two or more files is rejected whole with reason `'count'`. |
| `onFiles` (required) | `(files: File[]) => void` |  | Receives the files that passed `accept`, `maxSize` and `multiple`, from a drop or the picker. Not called when none passed. With a mixed drop, only the valid files arrive here. |
| `onReject` | `(files: File[], reason: 'type' \| 'size' \| 'count') => void` |  | Receives the files that were refused, with why: `'type'` (not in `accept`), `'size'` (over `maxSize`) or `'count'` (several files without `multiple`). A mixed drop calls it once per reason, `'type'` before `'size'`. Unset, rejected files are dropped silently. |
| `ref` | `Ref<HTMLButtonElement>` |  | Ref to the root button. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.brand.light` | `#EFF6FF` | `rgba(23, 119, 255, 0.2)` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.xxxxl` | `1.5rem` | `1.5rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): New `FileDrop` (control): a dashed drop zone that is a button, opening the file picker on click, Enter or Space. Takes `onFiles`, `accept` (extensions, MIME types and `image/*`, checked on drops and picks, not only by the browser), `multiple`, `maxSize` and `disabled`, with `label`, `hint` and `children` inside the zone. `onReject(files, reason)` reports `'type'`, `'size'` or `'count'`; a mixed drop passes the valid files on and rejects the rest.
- **0.8.0** (2026-11-28): The disabled rule is now one rule (see the disabled guide): fields use native `disabled`; actions are `aria-disabled` with `tabIndex` `-1`, so a focused action keeps focus while it turns disabled or loading. A `submit` Button (so `ConfirmModal`'s Confirm in form mode) was a natively disabled `<button>`; it is now `aria-disabled`, off the tab order and blocks its own click, so Enter in a form field still never submits through it. A disabled `FileDrop` leaves the tab order.

<!-- /generated:changelog -->
