---
title: Heading
description: A heading whose level sets the element and a default look, with size, tone and weight to override it.
category: Typography
---
# Heading

<!-- generated:import -->

`import { Heading, type HeadingProps } from '@korzun/design/component'`

<!-- /generated:import -->

A heading. `level` is the semantics (which `h1` to `h4` element renders) and
also picks a default look; `size`, `tone` and `weight` are the look and
override those defaults. Use it for a page title, a section title, a card
title.

Use something else for: body or meta text (`Text`), a collapsible section
header (`CollapsibleSection`), an empty-state title (`EmptyState`).

## Usage

### Level defaults

| `level` | Element | `size` | `weight`   |
| ------- | ------- | ------ | ---------- |
| 1       | `h1`    | `xxl`  | `bold`     |
| 2       | `h2`    | `xl`   | `bold`     |
| 3       | `h3`    | `lg`   | `semibold` |
| 4       | `h4`    | `md`   | `semibold` |

Tone is `primary` at every level. A `size` or `weight` you set wins over the
level default.

### Behaviour

- **Level is the semantics, props are the look.** Pick `level` for the document
  outline (one `h1` per page, no skipped levels), then use `size`, `weight` and
  `tone` to change how it looks. Never pick a level for its size.
- The margin is reset to 0 and the line height is the theme's `tight` value;
  space headings with `Space` `gap`.
- `truncate` adds `overflow: hidden`, an ellipsis, `white-space: nowrap` and
  `min-width: 0` and `max-width: 100%`, so a truncated Heading clips inside an
  `Space` with any `align`.
- Every other HTML attribute (`id`, `aria-*`, `data-*`, event handlers) passes
  through. There is no `style` prop and no `as` prop.
- Override with `className` at `'&&'` specificity, never `!important`.

## Do / don't

- Do keep the outline in order: `h1`, then `h2`, then `h3`.
- Do override `size` and `weight` for a different look at the same level.
- Do put `truncate` on the Heading itself, not on a wrapper.
- Don't pick a level to get a size; set `size`.
- Don't use `Heading` for body text; use `Text`.
- Don't add margins to space headings; use `Space`.

<!-- generated:examples -->

## Examples

### Basic

A section title with its action on the right. `level` is the outline
position; `Space` with `justify="between"` spreads the row.

```tsx
import { Heading, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [books, setBooks] = useState(3);
  return (
    <Space direction="vertical" gap="md">
      <Space justify="between">
        <Heading level={2}>Library</Heading>
        <Button type="primary" onClick={() => setBooks((n) => n + 1)}>
          Add book
        </Button>
      </Space>
      <Text as="p" size="sm" tone="muted">
        {books} books, updated yesterday
      </Text>
    </Space>
  );
}
```

### Levels

`level` picks the element, `h1` to `h4`, and a default size and weight.
Keep the outline in order: one `h1` per page, no skipped levels.

```tsx
import { Heading, Space } from '@korzun/design/component';

export default function Levels() {
  return (
    <Space direction="vertical" gap="sm">
      <Heading level={1}>Level 1: h1</Heading>
      <Heading level={2}>Level 2: h2</Heading>
      <Heading level={3}>Level 3: h3</Heading>
      <Heading level={4}>Level 4: h4</Heading>
    </Space>
  );
}
```

### Sizes

`size` changes the look without changing the level: every heading here is
an `h2`.

```tsx
import { Heading, Space } from '@korzun/design/component';

const sizes = ['xxs', 'xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const;

export default function Sizes() {
  return (
    <Space direction="vertical" gap="sm">
      {sizes.map((size) => (
        <Heading key={size} level={2} size={size}>
          {`size="${size}"`}
        </Heading>
      ))}
    </Space>
  );
}
```

### Tones

`tone` sets the text colour. `danger` and `success` are for inline error
and confirmation text.

```tsx
import { Heading, Space } from '@korzun/design/component';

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
    <Space direction="vertical" gap="sm">
      {tones.map((tone) => (
        <Heading key={tone} level={3} tone={tone}>
          {`tone="${tone}"`}
        </Heading>
      ))}
    </Space>
  );
}
```

### Weights

`weight` sets the font weight, whatever the level.

```tsx
import { Heading, Space } from '@korzun/design/component';

const weights = ['regular', 'medium', 'semibold', 'bold', 'extrabold'] as const;

export default function Weights() {
  return (
    <Space direction="vertical" gap="sm">
      {weights.map((weight) => (
        <Heading key={weight} level={3} weight={weight}>
          {`weight="${weight}"`}
        </Heading>
      ))}
    </Space>
  );
}
```

### In a card

A small, muted `h2` inside a `Card`: the level stays 2 for the outline,
`size`, `weight` and `tone` shrink the look.

```tsx
import { Card, Heading, Space, Text } from '@korzun/design/component';

export default function InACard() {
  return (
    <Card>
      <Space direction="vertical" gap="xs">
        <Heading level={2} size="sm" weight="medium" tone="muted">
          Details
        </Heading>
        <Text>Middlemarch, George Eliot, 1871.</Text>
      </Space>
    </Card>
  );
}
```

### Truncate

`truncate` clips a long title to one line with an ellipsis. Beside an
action in a `Space`, the title shrinks and the button keeps its width.

```tsx
import { Heading, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const title =
  'Middlemarch: A Study of Provincial Life, in Eight Books, with a Prelude and a Finale, Followed by an Extended Note on the Text, a Chronology, a Map of the Midlands, and a Glossary of Provincial Terms';

export default function Truncate() {
  const [opened, setOpened] = useState(0);
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          Without truncate
        </Text>
        <Heading level={3}>{title}</Heading>
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          With truncate, beside an action
        </Text>
        <Space justify="between">
          <Heading level={3} truncate>
            {title}
          </Heading>
          <Button type="primary" onClick={() => setOpened((n) => n + 1)}>
            Open
          </Button>
        </Space>
        <Text size="sm" tone="muted">
          Opened: {opened}
        </Text>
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
| `children` | `ReactNode` |  | The heading text. |
| `align` | `'start' \| 'center' \| 'end'` |  | Aligns the text inside its box: `start`, `center` or `end` (logical, so it follows the writing direction). Unset, it inherits. |
| `breakWords` | `boolean` | `false` | Lets a long unbroken string (a URL, a file name, an id) wrap at any character instead of overflowing, with `overflow-wrap: anywhere`. |
| `className` | `string` |  | Extra class on the root. Override with `'&&'` specificity, never `!important`. |
| `level` (required) | `1 \| 2 \| 3 \| 4` |  | The heading level, rendered as `h1` to `h4`. Also sets the default size and weight, see [Level defaults](#level-defaults). |
| `mono` | `boolean` | `false` | Sets the theme's mono font family (`fontFamily.mono`), with no chip background. For file names, ids and values. |
| `ref` | `Ref<HTMLHeadingElement>` |  | Ref to the root element. |
| `size` | `'xxs' \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| 'xxl'` |  | Font size, from the theme's `fontSize` tokens. Unset, it follows `level`: 1 `xxl`, 2 `xl`, 3 `lg`, 4 `md`. A size you set wins over the level default. |
| `tone` | `'primary' \| 'secondary' \| 'muted' \| 'faint' \| 'description' \| 'danger' \| 'success' \| 'brand'` | `'primary'` | Text colour. `danger` and `success` are for inline error and confirmation text; `brand` is the theme's `brand.active` step, which keeps 4.5:1 on `bg.card` and `bg.page` in both modes. |
| `truncate` | `boolean` | `false` | Clips to one line with an ellipsis. Also sets `min-width: 0` and `max-width: 100%`, so it clips inside a `Space` with any `align`. |
| `uppercase` | `boolean` | `false` | Renders the text in capitals with `text-transform: uppercase`; the content in the DOM is unchanged. |
| `weight` | `'regular' \| 'medium' \| 'semibold' \| 'bold' \| 'extrabold'` |  | Font weight, from the theme's `fontWeight` tokens. Unset, it follows `level`: 1 and 2 `bold`, 3 and 4 `semibold`. A weight you set wins over the level default. |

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
| `theme.lineHeight.tight` | `1` | `1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): New `align` (`'start' | 'center' | 'end'`), `breakWords` (`overflow-wrap: anywhere`), `uppercase` and `mono` (`fontFamily.mono`) props, and `tone="brand"` (the `brand.active` step, which keeps 4.5:1 on `bg.card` and `bg.page` in both modes).
- **0.2.0** (2026-11-21): New `Stack` (vertical flex column; `gap`, default `md`), `Inline` (horizontal row; `gap` default `sm`, `justify` including `between`), `Text` (`size`, `tone`, `weight`; unset props inherit), and `Heading` (`level` 1–4), so layout and text are set with props instead of style files.
- **0.2.0** (2026-11-21): `truncate` on `Text` and `Heading` clips inside `Stack` (any `align`), `Inline`, and a `Stack` nested in an `Inline`; `Stack` and `Inline` roots have `min-width: 0`.

<!-- /generated:changelog -->
