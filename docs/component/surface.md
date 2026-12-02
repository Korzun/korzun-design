---
title: Surface
description: Marks a hand-made box as one more level of nesting, so the library controls inside it take the next corner radius down.
category: Layout
---
# Surface

<!-- generated:import -->

```ts
import {
  Surface,
  useCornerRadius,
  useSurfaceRadius,
  type SurfaceProps,
} from '@korzun/design/component';
```

<!-- /generated:import -->

Marks a hand-made box as one more level of nesting. Every library control
inside it (`Button`, `Select`, `Card`, `CardRow`, ...) takes its corner radius
from how deep it sits, following the one-radius-step-per-level rule in
[corners](../corners.md). `Page` marks its whole area as depth 0, `Modal` as
depth 1, and `Card`, `CardRow` and `Alert` each one level deeper than where
they sit. `Surface` adds one more level for a box you draw yourself.

Wrap the box's contents, not the box: the box itself takes the surrounding depth.

Use `Surface` when you build your own bordered or filled box that contains
library controls. Do not use it around a library `Card`, `CardRow` or `Modal`;
they already count themselves.

## Usage

### `useSurfaceRadius()`

```ts
useSurfaceRadius(): string
```

Returns the radius string (a theme `radius` token) for the current depth. Call
it in the component that draws the box, outside its own `Surface`: the box
then gets the radius for where it sits, and `Surface` steps the controls inside
it one level deeper. With no `Page`, `Modal`, `Card`, `CardRow`, `Alert` or
`Surface` above it, it returns the depth 0 radius.

### `useCornerRadius()`

```ts
useCornerRadius(): string
```

Returns the radius for content that sits in the corner of the surface around
it, against its padding on both sides of the corner (a cover, thumbnail, avatar
or media block): the surface's radius minus its inset (border plus padding),
never below `0px`. See [corners](../corners.md#content-in-a-corner). Call it
inside the surface, from the content; `useSurfaceRadius()` is the other way
round, called outside a box for the box's own radius.

| Nearest surface | Returns |
| --- | --- |
| `CardRow` (1px border, 6px padding) | `9px` on the page, `1px` in a Card, `0px` deeper |
| `Card` | its radius minus 1px border and its body padding: `max(0px, 16px - calc(1px + 0.75rem))` for a default Card on the page; a `size="small"` Card insets 2px |
| `Alert` | its radius minus 1px border and `space.lg` padding |
| `Page`, `Modal`, `Popover`, `Surface` | the radius for the current depth, as the step-down rule gives |
| none | `radius.md` |

The nearest surface wins: a `Surface` inside a `CardRow` hides the row's
corner, since its own box sits between. The value is a CSS length: plain px
when the radius and inset are, otherwise a `max()` expression for the browser
to resolve. Apply it with a JSS function value (see [corners](../corners.md#in-your-own-styles)).

### Depth table

| Depth | Radius                       | Where                                    |
| ----- | ---------------------------- | ---------------------------------------- |
| 0     | `radius.lg`                  | on the page background                   |
| 1     | `radius.md`                  | inside a Card or Modal                  |
| 2+    | `radius.sm`                  | inside a surface inside a Card or Modal |
| none  | each component's own default | no Page, Modal, Card, CardRow, Alert or Surface above it |

`<Surface depth={0}>` sets an absolute depth instead of one level deeper, for a box that sits at page level whatever is above it (its controls then get the page radius, even with no `Page`).

### Outside a Page

App chrome that sits outside any `Page` (a top bar, a workspace switcher, a
nav layout) has no depth above it, so its controls fall back to their own
defaults. Wrap that chrome in `<Surface depth={0}>`: its `Select`s and
`Button`s then take the page radius, and they need no `surface` or `radius`
prop.

```tsx
<header className={classes.bar}>
  <Surface depth={0}>
    <Select name="workspace" label="Workspace" layout="inline" options={workspaces} value={workspace} onChange={setWorkspace} />
  </Surface>
</header>
```

Depth never goes below `sm`; deeper nesting stays at `sm`. Hand-drawn boxes are invisible to depth, so wrap their contents in `Surface`.

### Styling

`Surface` renders no element of its own, so it has no `className`.

## Do / don't

- Do wrap the contents of a hand-made box that holds library controls in `Surface`.
- Do take the box's own radius from `useSurfaceRadius()`, never a literal.
- Do take the radius of content in a surface's corner (a cover in a `CardRow`) from `useCornerRadius()`, called inside that surface.
- Do wrap chrome outside any `Page` in `<Surface depth={0}>` rather than passing `surface="page"` to each control.
- Don't wrap library `Card`, `CardRow` or `Modal` in `Surface`.

<!-- generated:examples -->

## Examples

### Basic

A hand-made bordered box inside a `Card`. The box reads its own radius from `useSurfaceRadius()` and wraps its contents in `Surface`, so the Button inside is one corner step smaller than the box.

```tsx
import { Card, Space, Surface, Text, useSurfaceRadius } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState, type ReactNode } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  box: {
    border: `1px solid ${theme.color.border.default}`,
    padding: theme.space.lg,
  },
}));

const InsetBox = ({ children }: { children: ReactNode }) => {
  const styles = useStyle();
  const borderRadius = useSurfaceRadius();
  return (
    <div className={styles.box} style={{ borderRadius }}>
      <Surface>{children}</Surface>
    </div>
  );
};

export default function Basic() {
  const [saves, setSaves] = useState(0);
  return (
    <Card title="Settings">
      <InsetBox>
        <Space direction="vertical" gap="sm">
          <Text>
            Your own box: its corners follow the card, and the button inside is one step smaller.
          </Text>
          <Space>
            <Button onClick={() => setSaves((n) => n + 1)}>Save</Button>
          </Space>
          <Text tone="muted">Saves: {saves}</Text>
        </Space>
      </InsetBox>
    </Card>
  );
}
```

### Nesting

Each hand-made box inside another sits one level deeper, so corners step down one radius per level and stop at `sm`. Each box shows the radius `useSurfaceRadius()` returned for where it sits.

```tsx
import { Card, Space, Surface, Text, useSurfaceRadius } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState, type ReactNode } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  box: {
    border: `1px solid ${theme.color.border.default}`,
    padding: theme.space.lg,
  },
}));

const LevelBox = ({ name, children }: { name: string; children?: ReactNode }) => {
  const styles = useStyle();
  const borderRadius = useSurfaceRadius();
  const [taps, setTaps] = useState(0);
  return (
    <div className={styles.box} style={{ borderRadius }}>
      <Surface>
        <Space direction="vertical" gap="sm">
          <Space>
            <Button onClick={() => setTaps((n) => n + 1)}>{name}</Button>
            <Text tone="muted">
              Radius {borderRadius}, taps: {taps}
            </Text>
          </Space>
          {children}
        </Space>
      </Surface>
    </div>
  );
};

export default function Nesting() {
  return (
    <Card title="Card">
      <LevelBox name="Box">
        <LevelBox name="Box in box">
          <LevelBox name="Box in box in box" />
        </LevelBox>
      </LevelBox>
    </Card>
  );
}
```

### Absolute depth

A box that sits on the page whatever is above it takes `depth={0}`: its controls get page-level corners even when it is drawn inside a Card. Without `depth`, the contents sit one level deeper than the surface around.

```tsx
import { Card, Space, Surface, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

export default function AbsoluteDepth() {
  return (
    <Card title="Card">
      <Space direction="vertical" gap="sm">
        <Space>
          <Surface>
            <Button>One level deeper</Button>
          </Surface>
          <Text tone="muted">Default: card level plus one</Text>
        </Space>
        <Space>
          <Surface depth={0}>
            <Button>Page level</Button>
          </Surface>
          <Text tone="muted">depth=0: the page radius</Text>
        </Space>
      </Space>
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The hand-made box's contents, not the box itself. They sit one level deeper than the surface around it, so a Button or Select inside takes the next corner radius down. |
| `depth` | `number` |  | An absolute depth for the contents instead of one level deeper than the surface around: `0` is page level (corners `lg`), `1` a card, `2` and more a row in a card. Use it for a box that sits on the page whatever is above it, such as a popover-like panel in a nav bar. Unset keeps one level deeper. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.11.0** (2026-12-02): New `useCornerRadius()` (`@korzun/design/component`): called inside a surface, it returns the radius for content in that surface's corner, against its padding on both sides (a cover or thumbnail in a `CardRow`): the surface's radius minus its inset (border plus padding), as a CSS length clamped at `0px`. In a `CardRow` that is `9px` on the page, `1px` in a Card and `0px` deeper. `CardRow`, `Card` (by `size`) and `Alert` now provide their radius and inset to the content, defined once beside the padding that creates them; the nearest surface wins. Inside `Page`, `Modal`, `Popover` or `Surface` it returns the depth radius, and with no surface `radius.md`. No visual change, and no token or padding changes.
- **0.9.0** (2026-11-30): New `depth` (number): an absolute depth for the contents instead of one level deeper than the surface around, so `<Surface depth={0}>` gives page-level corners with no `Page`.
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): New `Surface` and `useSurfaceRadius` (component) for hand-made boxes that hold library controls: `Surface` marks its children one level deeper, and `useSurfaceRadius()` returns the radius token for the current depth.

<!-- /generated:changelog -->
