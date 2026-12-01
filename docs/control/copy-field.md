---
title: CopyField
description: A value in a mono box with Copy, and optional Show for a secret and Download as a file.
category: Inputs
---
# CopyField

<!-- generated:import -->

`import { CopyField, type CopyFieldProps } from '@korzun/design/control'`

<!-- /generated:import -->

`CopyField` shows a value in a mono box with a Copy button under it: an API key,
a token, a list of recovery codes. A `secret` value starts as dots with a Show
button, and `download` adds a button that saves the value as a file.

Use something else for: a value the user edits (`TextInput`, `TextArea`), code
with highlighting (`CodeBlock`), a short name or expression inside a sentence
(`Code`).

## Usage

### Copy

Copy tries the clipboard API and falls back to the legacy copy command where the
API is missing (a page on plain HTTP), the same as `CodeBlock`. The button reads
Copied for two seconds, or Could not copy, and a status region announces the
result. `copyLabel` is the idle button's accessible name; give it a name that
says what is copied ("Copy API key") when a page holds several fields.

### Secrets

`secret` hides the value behind a fixed row of dots, so its length is not shown.
The Show button reads Hide while the value is visible; its text carries the
state, so it sets no `aria-pressed`. Copy and Download use the real value in either state.

This is a display convenience, not protection: the value is still in the page's
memory and in the props while it is hidden (not in the DOM until shown), and
anyone with the page open can read it. Never pass a server secret you would not
show the user.

### Multiline

With `multiline` the value sits in a `pre` that keeps its line breaks. A line
that is too long wraps inside the box, and a single-line value with no spaces
breaks anywhere, so a long token never widens the page.

### Download

`download` makes a Blob of the value, clicks a temporary anchor with the given
`filename` and revokes the blob URL. The file type is plain text unless
`download.type` says otherwise.

### Forms

`CopyField` shows a value; it is not a form field and submits nothing. Use an
input for a value the user edits.

### Styling

`className` lands on the root, which is a `group` named by `label` (with no
`label` there is no group). The box uses the `cardHeader` background with corners
that follow surface depth ([corners](../corners.md)), and a hairline ring in both
schemes directly on a page, since the box is barely distinct from the page there. On a phone each action has a 44px hit area.

## Do / don't

- Do give each field on a page a `label` and a specific `copyLabel`.
- Do use `multiline` for a list, one item per line, with `download` when the user
  will want to keep it.
- Don't rely on `secret` to protect a value that the page should not hold.

<!-- generated:examples -->

## Examples

### Basic

A value in a mono box with a Copy button. Copy puts the exact text on the clipboard and the button reads Copied for two seconds; a status region announces it.

```tsx
import { CopyField } from '@korzun/design/control';

export default function Basic() {
  return (
    <CopyField label="API key" value="bp_live_4eC39HqLyjWDarjtT1zdp7dc" copyLabel="Copy API key" />
  );
}
```

### Secret

`secret` shows a fixed row of dots until the Show button is pressed, which then reads Hide. Copy works with the value hidden.

```tsx
import { CopyField } from '@korzun/design/control';

export default function Secret() {
  return (
    <CopyField
      secret
      label="Webhook signing secret"
      value="whsec_8d2fA91bQ7xLm0Zk3VnPcR5y"
      copyLabel="Copy signing secret"
    />
  );
}
```

### Recovery codes

`multiline` keeps one code per line in a `pre`, and `download` adds a button that saves the text as a file.

```tsx
import { CopyField } from '@korzun/design/control';

const CODES = ['7f3k-92ma', 'q81d-0xpw', 'b6ty-n4ce', 'zr05-hj2v', '3mlu-8aod'].join('\n');

export default function RecoveryCodes() {
  return (
    <CopyField
      multiline
      label="Recovery codes"
      value={CODES}
      copyLabel="Copy recovery codes"
      download={{ filename: 'recovery-codes.txt' }}
    />
  );
}
```

### Long value

A value with no spaces wraps inside the box instead of widening the page, on a phone too.

```tsx
import { CopyField } from '@korzun/design/control';

const TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

export default function LongValue() {
  return <CopyField label="Access token" value={TOKEN} copyLabel="Copy access token" />;
}
```

### Inline, with a coloured value

`layout="inline"` is one row: the label, the value on one line, then the actions, which wrap under the value on a phone. `renderValue` draws the shown value, here a generated password with digits in the brand colour and symbols in the rating colour; Copy still writes the plain text. `truncate="start"` clips from the left, so the end of a long value stays visible.

```tsx
import { Space } from '@korzun/design/component';
import { CopyField } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';

// Theme tokens, so both modes get a readable colour: `brand.active` for digits, `chip.rating.text` for symbols.
const useStyles = createUseStyles((theme: Theme) => ({
  digit: { color: theme.color.brand.active },
  symbol: { color: theme.color.chip.rating.text },
}));

const PASSWORD = 'Kd7#mQ2$vXr9!tLp4&Zn';

export default function InlinePassword() {
  const styles = useStyles();
  return (
    <Space direction="vertical" gap="md">
      <CopyField
        layout="inline"
        label="Password"
        value={PASSWORD}
        copyLabel="Copy password"
        renderValue={(value) =>
          [...value].map((char, index) => (
            <span
              key={index}
              className={
                /\d/.test(char) ? styles.digit : /\W/.test(char) ? styles.symbol : undefined
              }
            >
              {char}
            </span>
          ))
        }
      />
      <CopyField
        layout="inline"
        truncate="start"
        label="Webhook"
        value="https://hooks.example.com/services/T0001/B0002/xoxb-9f3a1c7e5d"
        copyLabel="Copy webhook URL"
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
| `className` | `string` |  | Extra class on the root, merged after the component's own. |
| `copyLabel` | `string` | `'Copy'` | The Copy button's accessible name while idle; its visible text stays "Copy". |
| `download` | `{ filename: string; type?: string; }` |  | Adds a Download button that saves `value` as a file named `filename`, of MIME `type` (plain text unless set). |
| `label` | `string` |  | Visible label above the value. It names the field's group for assistive tech; without one there is no group. |
| `layout` | `'stacked' \| 'inline'` | `'stacked'` | `'stacked'` (default) puts the label above the value and the actions below it; `'inline'` is one row: label, value on one line with an ellipsis, then the actions, which wrap under the value on a phone. `multiline` is ignored inline. |
| `multiline` | `boolean` | `false` | Keeps the line breaks of `value` in a `pre`, wrapping lines that are too long. |
| `onCopy` | `() => void` |  | Called once after Copy has written to the clipboard, not when it fails. It fires even if the field unmounted while the write was pending, so a countdown or toast started from it can still end. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root `<div>`. |
| `renderValue` | `(value: string) => ReactNode` |  | Draws the shown value, such as digits and symbols in different colours. Copy and Download still use `value`. Not called while a `secret` is hidden. |
| `secret` | `boolean` | `false` | Shows a fixed row of dots instead of the value until the Show button is pressed. Copy and Download use the real value either way. |
| `truncate` | `'end' \| 'start'` | `'end'` | Inline only: which end of a long value is clipped. `'start'` keeps the end visible (a URL's path) and draws the ellipsis on the left. |
| `value` (required) | `string` |  | The text shown, copied and downloaded. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.fontFamily.mono` | `'Cascadia Code', 'Fira Code', monospace` | `'Cascadia Code', 'Fira Code', monospace` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): New `layout="inline"`: one row with the label as text before the value box, the value on one line with an ellipsis, then the actions, which wrap under the value on a phone (`multiline` is ignored inline). The box has the full value as its `title`, except while a secret is hidden.
- **0.9.0** (2026-11-30): New `truncate="start"` (inline): clips from the left so the end of a URL stays visible, with `direction: rtl` on the box and the value in a `<bdi dir="ltr">`.
- **0.9.0** (2026-11-30): New `onCopy`, called once after the clipboard write succeeds (never on failure) and `renderValue`, which draws the shown value (for example coloured digits and symbols) while Copy and Download use the raw value; it is not called while a secret is hidden.
- **0.8.0** (2026-11-28): New `CopyField` (control): a `value` in a mono box with Copy (Copied for two seconds, announced in a status region), an optional `label` that names its group (no `label`, no group), `secret` (dots until a Show/Hide toggle whose text carries the state), a hairline ring on the box directly on a page in both schemes, `download` (`filename`, optional `type`) to save the value as a file, `multiline` to keep line breaks, and `copyLabel`. Takes a `ref` to the root.

<!-- /generated:changelog -->
