---
title: ProgressBar
description: A linear progress bar in a tone, with its value written after it or hidden; the bar counterpart of ProgressCircle.
category: Feedback
---
# ProgressBar

<!-- generated:import -->

`import { ProgressBar, type ProgressBarProps } from '@korzun/design/component'`

<!-- /generated:import -->

A linear progress bar: a track that fills from the start as `value` goes from
0 to `max`, in a `tone`, with the value written after it (`label`) as a
percentage or with your own `unit`. The track is one `role="progressbar"`
named by `ariaLabel`, whose `aria-valuetext` is the same text the label shows.
It takes the same `value`, `max`, `unit` and `tone` as
[ProgressCircle](progress-circle.md) and behaves identically.

Use something else for: a circular indicator ([ProgressCircle](progress-circle.md)),
an indeterminate wait (`Spinner`, or `loading` on a `Button`).

## Usage

### Surprising behaviour

- `max` defaults to 1, so `value` is a fraction: passing `42` clamps to 1 and
  shows "100%". Pass `max={100}` for a 0–100 value.
- `aria-valuenow` is the raw clamped `value` (`0.42` with the default `max` of
  1), not a percentage. Assert on `aria-valuetext`, or pass `max={100}`.
- The percentage is `Math.round`ed; other units show the value to one decimal
  at most. `unit` is appended verbatim: write `" of 12"`, with the space.
- A value that is not a finite number (`NaN`, or `undefined` from a cleared
  field) counts as 0.
- `label="none"` hides the text only visually: screen readers still hear
  `aria-valuetext`.
- The bar takes its width from where it sits: it grows to fill the rest of a
  row (`<Space><Text>…</Text><ProgressBar … /></Space>`) and stretches across a
  column, even one with `align="start"`. In a row with no room left, the track
  keeps a floor of two `space.xxxxxl` rather than collapsing.

### Styling

Takes `className`, merged last onto the row that holds the bar and its label.
Colour comes from `tone`. The track is `border.light` and `space.md` tall; its
corners follow surface depth and the fill takes the track's radius.

The fill's width is set with an inline `style={{ width: '42%' }}`. That is one
of the few sanctioned dynamic values: a width that follows data cannot be a
class. The width animates with `transition.medium`, and does not under
`prefers-reduced-motion`.

## Do / don't

- Do write an `ariaLabel` that names the thing in progress.
- Do hide the text with `label="none"` when the surrounding UI already says it.
- Don't render your own "42%" next to it; set `label` instead.
- Don't use it for indeterminate loading.

<!-- generated:examples -->

## Examples

### Basic

An upload in progress. By default `value` is a fraction from 0 to 1, not a percentage: `0.4` shows "40%". `ariaLabel` names the progress for assistive tech. The width of the fill follows the value and animates (not under reduced motion). The buttons step the value by a tenth.

```tsx
import { ProgressBar, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [value, setValue] = useState(0.4);
  return (
    <Space direction="vertical">
      <ProgressBar value={value} ariaLabel="Uploading cover.jpg" />
      <Space>
        <Button onClick={() => setValue((v) => Math.max(0, Math.round((v - 0.1) * 10) / 10))}>
          Less
        </Button>
        <Button onClick={() => setValue((v) => Math.min(1, Math.round((v + 0.1) * 10) / 10))}>
          More
        </Button>
      </Space>
      <Text tone="muted">value: {value}</Text>
    </Space>
  );
}
```

### Max and units

`max` is the value that means done (default 1, a fraction). The default `unit`, `'%'`, shows the percentage of `max`; any other `unit` shows the value itself followed by it, verbatim, so include a leading space when you want one. `label="none"` hides the text, and screen readers still hear it.

```tsx
import { ProgressBar, Space, Text } from '@korzun/design/component';

export default function Units() {
  return (
    <Space direction="vertical" gap="md">
      <Space direction="vertical" gap="xs">
        <ProgressBar value={42} max={100} ariaLabel="Upload progress" />
        <Text tone="muted">value 42, max 100</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={3} max={5} unit=" of 5" ariaLabel="Setup steps done" />
        <Text tone="muted">value 3, max 5, unit " of 5"</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={7} max={10} unit="" ariaLabel="Files uploaded" />
        <Text tone="muted">value 7, max 10, unit ""</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={0.6} label="none" ariaLabel="Upload progress, no visible text" />
        <Text tone="muted">label="none"</Text>
      </Space>
    </Space>
  );
}
```

### Tones

`tone` colours the fill: `brand` (the default), a status colour, or a quiet `neutral` grey. The track stays the same light border colour.

```tsx
import { ProgressBar, Space } from '@korzun/design/component';

const TONES = ['brand', 'success', 'warning', 'danger', 'neutral'] as const;

export default function Tones() {
  return (
    <Space direction="vertical" gap="md">
      {TONES.map((tone) => (
        <ProgressBar key={tone} value={0.6} tone={tone} ariaLabel={`${tone} progress`} />
      ))}
    </Space>
  );
}
```

### In a row, or a column aligned to start

The bar has no width of its own: beside a label in a row it grows to fill what is left, and in a column it stretches across even when the column aligns its children to the start.

```tsx
import { ProgressBar, Space, Text } from '@korzun/design/component';

export default function InARow() {
  return (
    <Space direction="vertical" gap="md">
      <Space align="center">
        <Text>report.pdf</Text>
        <ProgressBar value={0.35} ariaLabel="Uploading report.pdf" />
      </Space>
      <Space direction="vertical" align="start" gap="xs">
        <Text>Setup</Text>
        <ProgressBar value={2} max={5} unit=" of 5" ariaLabel="Setup steps done" />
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
| `ariaLabel` (required) | `string` |  | Accessible name of the progressbar: say what progress it is (`Uploading cover.jpg`), because a bare "42%" means nothing out of context. |
| `className` | `string` |  | Merged last onto the row that holds the bar and its label. |
| `label` | `'outside' \| 'none'` | `'outside'` | Where the value is written: `'outside'` after the bar on the same row, or `'none'` (screen readers still hear it). |
| `max` | `number` | `1` | The value that means done. The default, 1, takes a fraction (`0.42`); pass `100` for a percentage or `12` for 12 steps. |
| `ref` | `Ref<HTMLElement>` |  | Ref to the root element, the row that holds the bar and its label. |
| `tone` | `'brand' \| 'success' \| 'warning' \| 'danger' \| 'neutral'` | `'brand'` | Colour of the fill: `'brand'` (default), a status colour (`'success'`, `'warning'`, `'danger'`) or `'neutral'` grey. Same tones as ProgressCircle. |
| `unit` | `string` | `'%'` | How the value is written. `'%'` (the default) shows the percentage of `max`, rounded to a whole number. Anything else shows the value itself followed by `unit`, verbatim: `unit=" of 12"` shows "3 of 12", `unit=""` the bare number. Screen readers hear the same text. |
| `value` (required) | `number` |  | Progress from 0 to `max`. Clamped to that range; a value that is not a finite number (`NaN`, `undefined`, `Infinity`) counts as 0. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.light` | `#e5e7eb` | `#333439` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.success` | `#16a34a` | `#22C55E` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.warning` | `#ca8a04` | `#EAB308` |
| `theme.fontSize.sm` | `0.75rem` | `0.75rem` |
| `theme.fontWeight.semibold` | `600` | `600` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxxxxl` | `2rem` | `2rem` |
| `theme.transition.medium` | `0.2s ease-in` | `0.2s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): New `ProgressBar` (component): the linear counterpart of ProgressCircle. `value`, `max` (default 1), `ariaLabel`, `tone` (`ProgressCircleTone`), `label` (`'outside'` after the bar, or `'none'`), `unit`, `className` and `ref`. A `role="progressbar"` with `aria-valuenow` as the raw clamped value and the same `aria-valuetext` as ProgressCircle. The track is `border.light` and `space.md` tall with corners that follow surface depth; the fill takes the track's radius, animates its width, and does not under `prefers-reduced-motion`. The bar grows to fill a row beside a label and stretches across a column, with a track floor of two `space.xxxxxl` so it never collapses.

<!-- /generated:changelog -->
