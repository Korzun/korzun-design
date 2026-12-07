---
title: Text
description: A run of text with themed size, tone and weight; unset props inherit from the surrounding text.
category: Typography
---
# Text

<!-- generated:import -->

`import { Text, type TextProps } from '@korzun/design/component'`

<!-- /generated:import -->

A run of text with themed size, tone and weight. Use it to set text style by
prop instead of a style file: a body line, a meta line, a caption, an inline
error.

**Unset props inherit.** A bare `<Text>` adds no size, tone or weight, so it
looks exactly like the text around it. This keeps the look inside a `Chip`, a
`Button` or an error block: set only what you want to change.

Use something else for: a heading (`Heading`), a single chip (`Chip`), a line
of small metadata (`MetaLine`), a boxed alert (`Alert`).

## Usage

### Behaviour

- `tone` is not `Chip`'s `ChipTone` union. `primary` to `description` map to the
  theme's `color.text.*`; `danger` and `success` use the chip text colours.
- `tone="brand"` is the theme's `color.brand.active` step, not `brand.default`:
  `default` is 4.0:1 on `bg.card` in light mode, under the 4.5:1 text minimum.
  `active` (`#0758d9` light, `#91CAFF` dark) clears 4.5:1 on `bg.card` and
  `bg.page` in both modes, and the unit test checks it.
- `as="del"`, `"s"` and `"ins"` draw strikethrough or underline through the
  browser, and say deleted, no-longer-accurate or inserted content to assistive
  tech. Use `del` for a struck-out old value; there is no `decoration` prop.
- `align` (`start`, `center`, `end`), `breakWords` (`overflow-wrap: anywhere`),
  `uppercase` and `mono` (`fontFamily.mono`, no chip background) are static
  classes; unset, none is emitted and the text inherits.
- Icons take the Text tone through `currentColor`: put an icon inside a toned
  Text (or a parent with a colour) and it paints in that tone, in both themes,
  with no `stroke` or `fill` of its own.
- `danger` and `success` are for inline error and confirmation text. For a
  boxed message use `Alert`.
- `truncate` adds `overflow: hidden`, an ellipsis, `white-space: nowrap`,
  `min-width: 0` and `max-width: 100%`, so a truncated Text clips inside an
  `Space` with any `align`, and a `Space` nested in a row shrinks too (its
  root has `min-width: 0`).
- On `span`, `strong`, `em` and `label`, `truncate` also makes the element
  `inline-block`, because inline elements ignore overflow. `p` and `div` keep their block display.
- `as="p"` has its margin reset to 0; space paragraphs with `Space` `gap`.
- Every other HTML attribute (`id`, `aria-*`, `data-*`, event handlers) passes
  through. There is no `style` prop.
- Override with `className` at `'&&'` specificity, never `!important`.

## Do / don't

- Do set only the props you need; leave the rest to inherit.
- Do use the recipes: body `<Text>`, meta `size="sm" tone="muted"`, caption
  `size="xs" tone="faint"`.
- Do put `truncate` on the Text itself, not on a wrapper.
- Don't use `Text` for headings; use `Heading`.
- Don't set `tone="danger"` to build a box; it only colours text.
- Don't add margins to space text; use `Space`.

<!-- generated:examples -->

## Examples

### Basic

Body text sets nothing and inherits; a meta line is `size="sm"` with
`tone="muted"`; a caption is `size="xs"` with `tone="faint"`.

```tsx
import { Space, Text } from '@korzun/design/component';

export default function Basic() {
  return (
    <Space direction="vertical" gap="sm">
      <Text as="p">Welcome back.</Text>
      <Text as="p" size="sm" tone="muted">
        3 books, updated yesterday
      </Text>
      <Text as="p" size="xs" tone="faint">
        Cover art by the publisher
      </Text>
    </Space>
  );
}
```

### Sizes

`size` takes a key of the theme's `fontSize` scale.

```tsx
import { Space, Text } from '@korzun/design/component';

const sizes = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;

export default function Sizes() {
  return (
    <Space direction="vertical" gap="xs">
      {sizes.map((size) => (
        <Text key={size} as="div" size={size}>
          {`size="${size}"`}
        </Text>
      ))}
    </Space>
  );
}
```

### Tones

`primary` to `description` step down in emphasis. `danger` and `success`
colour inline error and confirmation text; `brand` is the
brand colour for emphasis and links.

```tsx
import { Space, Text } from '@korzun/design/component';

const tones = [
  'primary',
  'secondary',
  'muted',
  'faint',
  'description',
  'danger',
  'success',
  'brand',
] as const;

export default function Tones() {
  return (
    <Space direction="vertical" gap="xs">
      {tones.map((tone) => (
        <Text key={tone} as="div" tone={tone}>
          {`tone="${tone}"`}
        </Text>
      ))}
    </Space>
  );
}
```

### Weights

`weight` takes a key of the theme's `fontWeight` scale.

```tsx
import { Space, Text } from '@korzun/design/component';

const weights = ['regular', 'medium', 'semibold', 'bold', 'extrabold'] as const;

export default function Weights() {
  return (
    <Space direction="vertical" gap="xs">
      {weights.map((weight) => (
        <Text key={weight} as="div" weight={weight}>
          {`weight="${weight}"`}
        </Text>
      ))}
    </Space>
  );
}
```

### Inherit

A bare `Text` adds no size, tone or weight, so it looks like the text
around it. Set only what should change: the first inner `Text` matches the
large, muted `Text` that holds it, and the second overrides only `weight`.

```tsx
import { Text } from '@korzun/design/component';

export default function Inherit() {
  return (
    <Text as="p" size="lg" tone="muted">
      Outer text, large and muted. <Text>A bare Text inherits both.</Text>{' '}
      <Text weight="bold">This one only adds weight.</Text>
    </Text>
  );
}
```

### Elements

`as` picks the element: `span` for a run inside a line, `p` and `div` for
blocks, `strong` and `em` for emphasis, `label` for a control.

```tsx
import { Space, Text } from '@korzun/design/component';

const elements = ['span', 'p', 'div', 'strong', 'em', 'label'] as const;

export default function Elements() {
  return (
    <Space direction="vertical" gap="xs">
      {elements.map((as) => (
        <Text key={as} as={as}>
          {`as="${as}"`}
        </Text>
      ))}
    </Space>
  );
}
```

### Label and error

`as="label"` with `htmlFor` names a native or third-party control. While the field is empty an
inline error shows: `as="div"` with `tone="danger"` and `aria-live="polite"`. The native
`<input>` takes `theme.recipe.input`, so it matches the library's fields.

```tsx
import { Space, Text } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyles = createUseStyles((theme: Theme) => ({
  input: { ...theme.recipe.input, height: theme.layout.controlHeight },
  // Referenced by `theme.recipe.input`: a red border while the field is invalid.
  danger: {},
}));

export default function LabelAndError() {
  const styles = useStyles();
  const [title, setTitle] = useState('');
  return (
    <Space direction="vertical" gap="xs">
      <Text as="label" htmlFor="book-title" size="sm" weight="medium">
        Title
      </Text>
      <input
        id="book-title"
        name="title"
        className={title === '' ? `${styles.input} ${styles.danger}` : styles.input}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Text as="div" size="sm" tone="danger" aria-live="polite">
        {title === '' ? 'Title is required.' : null}
      </Text>
    </Space>
  );
}
```

### Truncate

`truncate` clips to one line with an ellipsis. Beside an action in an
`Space`, the title shrinks and the button keeps its width; a title above
a meta line in a vertical `Space` shrinks with the row.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const title =
  'Middlemarch: A Study of Provincial Life, in Eight Books, with a Prelude and a Finale, Followed by an Extended Note on the Text, a Chronology, a Map of the Midlands, and a Glossary of Provincial Terms';

export default function Truncate() {
  const [opened, setOpened] = useState(0);
  return (
    <Space direction="vertical" gap="xl">
      <Space justify="between">
        <Text truncate weight="semibold">
          {title}
        </Text>
        <Button type="primary" onClick={() => setOpened((n) => n + 1)}>
          Open
        </Button>
      </Space>
      <Space justify="between">
        <Space direction="vertical" gap="none">
          <Text truncate weight="semibold">
            {title}
          </Text>
          <Text size="sm" tone="muted">
            George Eliot. Opened: {opened}
          </Text>
        </Space>
        <Button type="primary" onClick={() => setOpened((n) => n + 1)}>
          Open
        </Button>
      </Space>
    </Space>
  );
}
```

### Align, wrap, case and mono

`align` positions the text in its box, `breakWords` wraps a long unbroken
string, `uppercase` and `mono` change the case and the font. `del` marks a
struck-out old value.

```tsx
import { Space, Text } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';

// A narrow box, so the long unbroken string has to wrap.
const useStyles = createUseStyles((theme: Theme) => ({
  narrow: { maxWidth: `calc(${theme.space.xxxxxl} * 5)` },
}));

export default function Layout() {
  const styles = useStyles();
  return (
    <Space direction="vertical" gap="sm">
      <Text as="div" align="center">
        align="center"
      </Text>
      <Text as="div" align="end">
        align="end"
      </Text>
      <Text as="div" uppercase size="xs" tone="muted" weight="semibold">
        uppercase label
      </Text>
      <Text as="div" mono>
        mono: 3f2a-91bc-0d44
      </Text>
      <div className={styles.narrow}>
        <Text as="div" breakWords mono>
          breakWords: a-very-long-unbroken-file-name-without-spaces.pdf
        </Text>
      </div>
      <Text as="div">
        <Text as="del" tone="muted">
          $24
        </Text>{' '}
        <Text tone="brand" weight="semibold">
          $18
        </Text>
      </Text>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The text. |
| `align` | `'start' \| 'center' \| 'end'` |  | Aligns the text inside its box: `start`, `center` or `end` (logical, so it follows the writing direction). Unset, it inherits. |
| `as` | `'span' \| 'p' \| 'div' \| 'label' \| 'strong' \| 'em' \| 'del' \| 's' \| 'ins'` | `'span'` | The element to render. `del`, `s` and `ins` mark deleted, no-longer-accurate and inserted content (the browser draws the line). `p` has its margin reset to 0; space paragraphs with `Space` `gap`. |
| `breakWords` | `boolean` | `false` | Lets a long unbroken string (a URL, a file name, an id) wrap at any character instead of overflowing, with `overflow-wrap: anywhere`. |
| `className` | `string` |  | Extra class on the root. Override with `'&&'` specificity, never `!important`. |
| `htmlFor` | `string` |  | The id of the control this label describes. Only for `as="label"`. |
| `mono` | `boolean` | `false` | Sets the theme's mono font family (`fontFamily.mono`), with no chip background. For file names, ids and values. |
| `ref` | `Ref<HTMLElement>` |  | Ref to the root element. |
| `size` | `'xxs' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'xxl'` |  | Font size, from the theme's `fontSize` tokens. Unset, it inherits from the parent. |
| `tone` | `'primary' \| 'secondary' \| 'muted' \| 'faint' \| 'description' \| 'danger' \| 'success' \| 'brand'` |  | Text colour. `primary` to `description` use the theme's `color.text` tokens; `danger` and `success` use the chip text colours, for inline error and confirmation text; `brand` is the theme's `brand.active` step, which keeps 4.5:1 on `bg.card` and `bg.page` in both modes (`brand.default` does not in light mode). Unset, it inherits from the parent. |
| `truncate` | `boolean` | `false` | Clips to one line with an ellipsis. Also sets `min-width: 0` and `max-width: 100%`, so it clips inside a `Space` with any `align`. On `span`, `strong`, `em` and `label` it also makes the element `inline-block`, because inline elements ignore overflow. |
| `uppercase` | `boolean` | `false` | Renders the text in capitals with `text-transform: uppercase`; the content in the DOM is unchanged. |
| `weight` | `'regular' \| 'medium' \| 'semibold' \| 'bold' \| 'extrabold'` |  | Font weight, from the theme's `fontWeight` tokens. Unset, it inherits from the parent. |

Also accepts: `HTMLAttributes`.

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.brand.active` | `#0758d9` | `#91CAFF` |
| `theme.color.chip.danger.text` | `#D9373e` | `#FF8E8E` |
| `theme.color.chip.success.text` | `#15803d` | `#86EFAC` |
| `theme.color.text.danger` | `#B42318` | `#FF8E8E` |
| `theme.color.text.description` | `#585863` | `#A8ADB6` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.onDanger` | `#FFFFFF` | `#FFFFFF` |
| `theme.color.text.onPrimary` | `#FFFFFF` | `#FFFFFF` |
| `theme.color.text.onWarning` | `#1C1917` | `#1C1917` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.color.text.warning` | `#A16207` | `#FDE047` |
| `theme.fontFamily.mono` | `'Cascadia Code', 'Fira Code', monospace` | `'Cascadia Code', 'Fira Code', monospace` |
| `theme.fontSize.lg` | `1rem` | `1rem` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.fontSize.xl` | `1.25rem` | `1.25rem` |
| `theme.fontSize.xs` | `0.7rem` | `0.7rem` |
| `theme.fontSize.xxl` | `1.75rem` | `1.75rem` |
| `theme.fontSize.xxs` | `0.6rem` | `0.6rem` |
| `theme.fontWeight.bold` | `700` | `700` |
| `theme.fontWeight.extrabold` | `800` | `800` |
| `theme.fontWeight.medium` | `500` | `500` |
| `theme.fontWeight.regular` | `400` | `400` |
| `theme.fontWeight.semibold` | `600` | `600` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): New `align` (`'start' | 'center' | 'end'`), `breakWords` (`overflow-wrap: anywhere`), `uppercase` and `mono` (`fontFamily.mono`) props, and `tone="brand"` (the `brand.active` step, which keeps 4.5:1 on `bg.card` and `bg.page` in both modes).
- **0.9.0** (2026-11-30): `as` gains `'del'`, `'s'` and `'ins'`, for struck-out and inserted content. Icons inside a toned Text take its colour through `currentColor` (documented).
- **0.2.0** (2026-11-21): New `Stack` (vertical flex column; `gap`, default `md`), `Inline` (horizontal row; `gap` default `sm`, `justify` including `between`), `Text` (`size`, `tone`, `weight`; unset props inherit), and `Heading` (`level` 1–4), so layout and text are set with props instead of style files.
- **0.2.0** (2026-11-21): `truncate` on `Text` and `Heading` clips inside `Stack` (any `align`), `Inline`, and a `Stack` nested in an `Inline`; `Stack` and `Inline` roots have `min-width: 0`.

<!-- /generated:changelog -->
