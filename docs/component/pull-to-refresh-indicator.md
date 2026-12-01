---
title: PullToRefreshIndicator
description: The glass disc that shows a pull-down-to-refresh gesture; the visual for usePullToRefresh.
category: Feedback
---
# PullToRefreshIndicator

<!-- generated:import -->

`import { PullToRefreshIndicator, type PullToRefreshIndicatorProps } from '@korzun/design/component'`

<!-- /generated:import -->

The glass disc that shows a pull-down-to-refresh gesture. It is fixed under the
top safe area, follows the pull by `offset`, fades in as the pull nears the
threshold, shows a chevron that flips when a release will refresh, and spins a
`Spinner` while the refresh runs. Pass it `phase` and `offset` straight from
[usePullToRefresh](../hooks/use-pull-to-refresh.md); the hook draws nothing.

Use something else for: a load that is not a gesture (`Spinner`), a load with a
known fraction ([ProgressCircle](progress-circle.md), [ProgressBar](progress-bar.md)).

## Usage

### Phases

- `idle`: parked above its rest line and transparent, with `aria-hidden` on the
  root. It stays in the DOM so it can slide out instead of vanishing.
- `pulling`: the disc sits `offset` pixels lower and its opacity is
  `offset / PULL_THRESHOLD`, capped at 1. It follows the finger with no
  transition.
- `armed`: the same, with the chevron turned to point up: a release now
  refreshes.
- `refreshing`: a spinner replaces the chevron, and the disc eases to the held
  offset.

### Screen readers

A status region in the root holds `label` while the phase is `refreshing` and
nothing before, so the refresh is announced once, when it starts. The region is
named by `label` too (`aria-label`), in every phase, so a query by role finds it:
`getByRole('status', { name: 'Refreshing' })`. The chevron
and spinner are hidden from assistive tech.

### Styling

Takes `className`, merged last, and `ref`, both on the fixed rail that spans the viewport at
`env(safe-area-inset-top)`, above the page at `zIndex.sticky`. The rail ignores
pointer events and is hidden at `theme.breakpoint.normal` and up, where there is
no pull gesture.

The disc's position and opacity are set inline as the CSS custom properties
`--pull-offset` and `--pull-opacity`. That is one of the few sanctioned dynamic
values: a value that follows the finger cannot be a class. While `pulling` or
`armed` there is no transition; in the other phases it eases back with
`transition.medium`, and never under `prefers-reduced-motion`.

### Testing

The parts carry `data-testid`s, so a test can reach them without a role:

| `data-testid`    | Element                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| `pull-indicator` | The root, the fixed rail; `aria-hidden` while `idle`                                              |
| `pull-disc`      | The disc that follows the pull; carries `--pull-offset` and `--pull-opacity` inline               |
| `pull-chevron`   | The chevron; absent while `refreshing`, and turned up (an `armed` class) when a release refreshes |

`getByTestId('pull-disc').style.getPropertyValue('--pull-offset')` reads how far
the disc has moved. The status region has no test id: use its role and name
(`getByRole('status', { name: label })`).

### Showing it in a demo

The hook only reacts to a real touch overscroll, so to see a phase without a
device render the component with a fixed `phase` and `offset`, as the first
example does.

## Do / don't

- Do render it once, near the root of the screen that refreshes.
- Do pass the hook's `phase` and `offset` unchanged.
- Don't render it only while the phase is not `idle`: it needs to stay mounted
  to slide out.
- Don't add your own "Refreshing" text beside it; set `label`.

<!-- generated:examples -->

## Examples

### Phases

One disc fixed under the top safe area, driven by `phase` and `offset`. Pick a phase to hold it: `pulling` follows `offset`
and fades in as it nears the threshold, `armed` flips the chevron (a release now refreshes), and `refreshing` swaps it for a
spinner and announces `label`. `idle` parks it above its rest line, transparent and `aria-hidden`, so it can slide out.

```tsx
import { PullToRefreshIndicator, Space, Text } from '@korzun/design/component';
import { SegmentedControl, Slider } from '@korzun/design/control';
import { PULL_THRESHOLD, type PullPhase } from '@korzun/design/hooks';
import { useState } from 'react';

const PHASES = [
  { value: 'idle', label: 'Idle' },
  { value: 'pulling', label: 'Pulling' },
  { value: 'armed', label: 'Armed' },
  { value: 'refreshing', label: 'Refreshing' },
] as const;

export default function Phases() {
  const [phase, setPhase] = useState<PullPhase>('pulling');
  const [offset, setOffset] = useState(PULL_THRESHOLD / 2);
  return (
    <>
      <PullToRefreshIndicator phase={phase} offset={offset} />
      <Space direction="vertical" align="start">
        <SegmentedControl label="Phase" options={PHASES} value={phase} onChange={setPhase} />
        <Slider
          ariaLabel="Offset"
          value={offset}
          onChange={setOffset}
          min={0}
          max={PULL_THRESHOLD * 1.5}
          step={1}
        />
        <Text tone="muted">
          Phase: {phase}, offset: {offset}px
        </Text>
      </Space>
    </>
  );
}
```

### With usePullToRefresh

Pass the hook's `phase` and `offset` straight through. The hook reads the page's rubber-band overscroll, so only a touch pull
past the top on iOS moves it; with a mouse the phase stays `idle` and the disc stays out of sight. Releasing while `armed` runs
`onRefresh`, and the indicator spins until its promise settles.

```tsx
import { PullToRefreshIndicator, Space, Text } from '@korzun/design/component';
import { usePullToRefresh } from '@korzun/design/hooks';
import { useState } from 'react';

export default function WithHook() {
  const [refreshes, setRefreshes] = useState(0);
  const { phase, offset } = usePullToRefresh(async () => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    setRefreshes((n) => n + 1);
  });
  return (
    <>
      <PullToRefreshIndicator phase={phase} offset={offset} label="Refreshing the workspace" />
      <Space direction="vertical" align="start">
        <Text>
          Phase: {phase}, offset: {Math.round(offset)}px
        </Text>
        <Text tone="muted">Refreshed {refreshes} times</Text>
      </Space>
    </>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | Merged last onto the fixed rail that holds the disc. |
| `label` | `string` | `'Refreshing'` | Announced in a status region once, when the phase becomes `refreshing`; it is also the region's accessible name in every phase. |
| `offset` (required) | `number` |  | Pixels pulled past the top, straight from `usePullToRefresh`. Moves the disc down by that many pixels and fades it in up to the pull threshold. Ignored while `idle`. |
| `phase` (required) | `'idle' \| 'pulling' \| 'armed' \| 'refreshing'` |  | Where the pull is, straight from `usePullToRefresh`. `idle` hides the indicator (`aria-hidden`, transparent, parked above its rest line) so it can slide out; `pulling` and `armed` follow `offset` with no transition; `refreshing` shows a spinner. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root element, the fixed rail that holds the disc. A plain prop; no `forwardRef`. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.normal` | `@media (min-width: 641px)` | `@media (min-width: 641px)` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.layout.controlHeight` | `2.0625rem` | `2.0625rem` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.recipe.glass` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |
| `theme.transition.medium` | `0.2s ease-in` | `0.2s ease-in` |
| `theme.zIndex.sticky` | `1000` | `1000` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.10.0** (2026-12-01): The status region now has `aria-label={label}`, so it has an accessible name in every phase, not only while refreshing (`getByRole('status', { name: 'Refreshing' })`). The doc gains a Testing section listing the `data-testid`s `pull-indicator`, `pull-disc` and `pull-chevron`.
- **0.9.0** (2026-11-30): New `PullToRefreshIndicator` (component, also exported from `hooks`): the visual for `usePullToRefresh`. `phase` and `offset` come straight from the hook, `label` (`'Refreshing'`) is announced in a status region once the refresh starts, `className` and `ref` (the root rail). A glass disc fixed under the top safe area that follows the pull (inline `--pull-offset` and `--pull-opacity`, one of the few sanctioned dynamic values), fades in up to `PULL_THRESHOLD`, flips its chevron when armed, and shows a spinner while refreshing. `idle` renders it `aria-hidden` and transparent so it slides out; it has no transition while following the finger, none under `prefers-reduced-motion`, and is hidden at the wide breakpoint.

<!-- /generated:changelog -->
