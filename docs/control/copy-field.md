---
title: CopyField
description: A value in mono type with Copy, and optional Show for a secret and Download as a file; stacked in a box, or one quiet inline row.
category: Inputs
---
# CopyField

<!-- generated:import -->

`import { CopyField, type CopyFieldProps } from '@korzun/design/control'`

<!-- /generated:import -->

`CopyField` shows a value in a mono box with a Copy button under it: an API key,
a token, a list of recovery codes. With `layout="inline"` it is one quiet row
for a settings page. A `secret` value starts as dots with a Show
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

With `revealed` the app owns that state instead: the field draws no Show
button, and the value shows only while `revealed` is true. Use it when the
Reveal action lives elsewhere, such as a `Card` header. Don't mask a value with
`renderValue` instead: inline, the hover `title` still holds the raw value.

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

### Stacked and inline

Stacked (the default) puts the label above a filled box and the actions below it,
with borderless text buttons: the form for an API key or recovery codes.

`layout="inline"` is one row: a small `text.secondary` label, the value as plain
mono text, then bordered Copy (and Show, Download) buttons. Copy reads "Copy" with
no icon, then "Copied" with a check. `variant="box"` puts the filled box back on an
inline value, `variant="plain"` takes it off a stacked one, and
`copyButtonType="text"` gives an inline row the borderless buttons and the Copy
icon (`"default"` does the opposite for a stacked one). `prefix` draws a faint
decorative icon before the value in either layout (`prefix={KeyIcon}`), so name the
field with `label`; a stacked box beside it still fills the row. See the Settings
rows and Stacked with a prefix examples.

### On a phone

An inline row never wraps: the label, the value and the buttons stay on one line
and the value shrinks first, ending in an ellipsis (on the left with
`truncate="start"`). If the row is still too tight, the label shrinks next and
ends in an ellipsis, with its full text in a `title`; it still names the group in
full for assistive tech. The buttons never shrink. With Show, Download and Copy together the value gets short,
so use the stacked layout for a secret you also download. Each action keeps its
44px hit area.

### Styling

`className` lands on the root, which is a `group` named by `label` (with no
`label` there is no group). A boxed value uses the `cardHeader` background with corners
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

`layout="inline"` is one row: the label, the value on one line, then the actions. The row never wraps; on a phone the value shrinks first. `renderValue` draws the shown value, here a generated password with digits in the brand colour and symbols in the rating colour; Copy still writes the plain text. `truncate="start"` clips from the left, so the end of a long value stays visible.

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

### Settings rows

Inline rows, aligned by a `CopyFieldList`, are the quiet form: a small label, the value as plain mono text, then a bordered Copy button, all on one line (on a phone too, where the value shrinks first). `truncate="start"` keeps the end of a URL visible, and `prefix` adds a faint decorative icon before a value. Use the stacked layout for a secret you also download.

```tsx
import { Card } from '@korzun/design/component';
import { CopyField, CopyFieldList } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon/outline';

export default function SettingsRows() {
  return (
    <Card title="Connections">
      <CopyFieldList>
        <CopyField
          layout="inline"
          truncate="start"
          label="Default"
          value="https://projects.example.com/feeds/default/index.xml"
          copyLabel="Copy default URL"
        />
        <CopyField
          layout="inline"
          truncate="start"
          label="Staging"
          value="https://staging.example.com/feeds/team/index.xml"
          copyLabel="Copy staging URL"
        />
        <CopyField
          layout="inline"
          secret
          prefix={KeyIcon}
          label="API token"
          value="tok_live_example0000000000"
          copyLabel="Copy API token"
        />
      </CopyFieldList>
    </Card>
  );
}
```

### Stacked with a prefix

`prefix` puts a faint decorative icon left of the value box in the stacked layout too. The box still fills the row, however short the value, so a column of keys lines up.

```tsx
import { Space } from '@korzun/design/component';
import { CopyField } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon/outline';

export default function StackedPrefix() {
  return (
    <Space direction="vertical" gap="lg">
      <CopyField
        prefix={KeyIcon}
        label="Publishable key"
        value="pk_live_51Hx"
        copyLabel="Copy publishable key"
      />
      <CopyField
        prefix={KeyIcon}
        secret
        label="Secret key"
        value="demo_secret_4Rk9Qx7Lm0Zk3VnPcR5yT2b"
        copyLabel="Copy secret key"
      />
    </Space>
  );
}
```

### Revealed from the card

Pass `revealed` with `secret` and the app decides when the value shows: here a Reveal link in the `Card` header, so the field draws no Show button of its own. While it is hidden the value is dots, with no hover title, and Copy still copies the real key. `renderValue` cannot do this: inline, the title would still give the value away.

```tsx
import { Card } from '@korzun/design/component';
import { Button, CopyField } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function RevealFromTheCard() {
  const [revealed, setRevealed] = useState(false);
  return (
    <Card
      title="Secret Key"
      headerAction={[
        <Button key="reveal" type="link" onClick={() => setRevealed((on) => !on)}>
          {revealed ? 'Hide' : 'Reveal'}
        </Button>,
      ]}
    >
      <CopyField
        layout="inline"
        prefix={KeyIcon}
        value="A1-47WLY-GO5EU-PFZUO-QS7V6-NLY4ZY"
        secret
        revealed={revealed}
        copyLabel="Copy Secret Key"
      />
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | Extra class on the root, merged after the component's own. |
| `copyButtonType` | `'text' \| 'default'` |  | The Button type of Copy, Show and Download: `'default'` is a bordered Button, and Copy then shows no icon while idle; `'text'` is a borderless Button, and Copy keeps its icon. Unset, inline is `'default'` and stacked is `'text'`, because a second outline under a box is noise. |
| `copyLabel` | `string` | `'Copy'` | The Copy button's accessible name while idle; its visible text stays "Copy". |
| `download` | `{ filename: string; type?: string; }` |  | Adds a Download button that saves `value` as a file named `filename`, of MIME `type` (plain text unless set). |
| `label` | `string` |  | Visible label above the value (before it, inline). It names the field's group for assistive tech; without one there is no group. Inline, a label that does not fit ends in an ellipsis once the value has shrunk, with the full text in its `title`. |
| `layout` | `'stacked' \| 'inline'` | `'stacked'` | `'stacked'` (default) puts the label above the value and the actions below it; `'inline'` is one quiet row: a small label, the value on one line with an ellipsis, then the actions. The row never wraps, on a phone too: the value shrinks first, then the label, each with an ellipsis. `multiline` is ignored inline. |
| `multiline` | `boolean` | `false` | Keeps the line breaks of `value` in a `pre`, wrapping lines that are too long. |
| `onCopy` | `() => void` |  | Called once after Copy has written to the clipboard, not when it fails. It fires even if the field unmounted while the write was pending, so a countdown or toast started from it can still end. |
| `prefix` | `ComponentType<IconProps>` |  | A decorative icon before the value (`prefix={KeyIcon}`), an icon component, not an element. It sits left of the value box in the stacked layout, where the box still fills the row, and before the value inline. It is `text.faint`, the size of `TextInput`'s prefix, and hidden from screen readers, so name the field with `label`. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root `<div>`. |
| `renderValue` | `(value: string) => ReactNode` |  | Draws the shown value, such as digits and symbols in different colours. Copy and Download still use `value`. Not called while a `secret` is hidden. Not a way to hide a value: inline, the hover `title` is still `value`; use `secret`. |
| `revealed` | `boolean` |  | With `secret`: whether the value is shown, set by the app. Set it and the field draws no Show button of its own, so the app shows and hides the value from elsewhere (a Reveal action in a `Card` header). While it is `false` the value is dots, has no hover `title` and is not in the page, and Copy and Download still use the real value. Unset, the Show button toggles it. Ignored without `secret`. |
| `secret` | `boolean` | `false` | Shows a fixed row of dots instead of the value until the Show button is pressed. Copy and Download use the real value either way. |
| `truncate` | `'end' \| 'start'` | `'end'` | Inline only: which end of a long value is clipped. `'start'` keeps the end visible (a URL's path) and draws the ellipsis on the left. |
| `value` (required) | `string` |  | The text shown, copied and downloaded. |
| `variant` | `'box' \| 'plain'` |  | `'box'` draws the value in a filled box; `'plain'` draws it as mono text with no box and no padding. Unset, inline is `'plain'` and stacked is `'box'`. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.color.bg.cardHeader` | `#EEEEEE` | `#232427` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.danger` | `#B42318` | `#FF8E8E` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.fontFamily.mono` | `'Cascadia Code', 'Fira Code', monospace` | `'Cascadia Code', 'Fira Code', monospace` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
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
| `theme.space.lg` | `0.625rem` | `0.625rem` |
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

- **0.17.0** (2026-12-06): New `revealed` prop: with `secret`, the app decides when the value shows, and the field draws no Show button of its own, so a Reveal action can live elsewhere (a `Card` header). While hidden the value stays dots, out of the page and out of the inline hover `title`, and Copy and Download still use the real value. Unset, the Show button works as before. The `renderValue` doc now warns that it does not hide a value: inline, the hover `title` is still the raw value.
- **0.10.0** (2026-12-01): The inline value is plain mono text. Before, `layout="inline"` drew the value in a filled `bg.cardHeader` box; now it has no box and no padding. New `variant` (`'box' | 'plain'`) sets it either way: `variant="box"` restores the inline box, and a stacked field with `variant="plain"` loses its box. Stacked is unchanged.
- **0.10.0** (2026-12-01): The inline label is small and quiet. Before it was body size and semibold; now it is `fontSize.sm`, `text.secondary` and `fontWeight.medium`. It still names the group. The stacked label is unchanged.
- **0.10.0** (2026-12-01): The inline Copy, Show and Download buttons are bordered. Before they were text buttons and Copy showed a copy icon; now they are default Buttons and Copy shows no icon while idle, then "Copied" with a check. New `copyButtonType` (`'text' | 'default'`): `copyButtonType="text"` restores the old inline look, and a stacked field with `'default'` gets the bordered buttons. Stacked keeps text buttons and the icon.
- **0.10.0** (2026-12-01): An inline row no longer wraps on a phone. Before, the value took a full line and the actions wrapped under it; now the label, value and actions stay on one line and the value shrinks first, with its ellipsis, then the label, which ends in an ellipsis too and keeps its full text in a `title` (the group's accessible name is unchanged). The buttons never shrink. For a secret you also download, use the stacked layout. The 44px tap targets stay.
- **0.10.0** (2026-12-01): New `prefix` (an icon component, such as `KeyIcon`): a decorative `text.faint` icon before the value, `aria-hidden`, the size of `TextInput`'s prefix, in both layouts. A stacked value box beside it still fills the row.
- **0.9.0** (2026-11-30): New `layout="inline"`: one row with the label as text before the value box, the value on one line with an ellipsis, then the actions, which wrap under the value on a phone (`multiline` is ignored inline). The box has the full value as its `title`, except while a secret is hidden.
- **0.9.0** (2026-11-30): New `truncate="start"` (inline): clips from the left so the end of a URL stays visible, with `direction: rtl` on the box and the value in a `<bdi dir="ltr">`.
- **0.9.0** (2026-11-30): New `onCopy`, called once after the clipboard write succeeds (never on failure) and `renderValue`, which draws the shown value (for example coloured digits and symbols) while Copy and Download use the raw value; it is not called while a secret is hidden.
- **0.8.0** (2026-11-28): New `CopyField` (control): a `value` in a mono box with Copy (Copied for two seconds, announced in a status region), an optional `label` that names its group (no `label`, no group), `secret` (dots until a Show/Hide toggle whose text carries the state), a hairline ring on the box directly on a page in both schemes, `download` (`filename`, optional `type`) to save the value as a file, `multiline` to keep line breaks, and `copyLabel`. Takes a `ref` to the root.

<!-- /generated:changelog -->
