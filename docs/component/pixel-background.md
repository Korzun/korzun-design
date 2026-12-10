---
title: PixelBackground
description: An animated field of square cells coloured by slowly drifting Perlin noise and lit around the cursor, drawn behind its children.
category: Layout
---

# PixelBackground

<!-- generated:import -->

```ts
import {
  PixelBackground,
  pixelPalette,
  type PixelBackgroundProps,
  type PixelNoise,
  type PixelPaletteOptions,
} from '@korzun/design/component';
```

<!-- /generated:import -->

An animated field of square cells coloured by slowly drifting Perlin noise and
lit around the cursor, drawn behind its children. It is a `<div>` holding a
canvas of fixed-size cells: a larger box shows more of the pattern rather
than a larger copy, so a phone and a desktop look alike. Made for a sign-in screen or another sparse page,
where it sits quietly behind a form.

Use something else for: a plain page colour (nothing: the page has
`bg.page`), a frosted band under the status bar (`TopFade`), a decorative
image (an `<img>` or a CSS background in your own sheet).

## Usage

### Placing it

- **Wrap what sits on it.** The root is a block `<div>` that lays out its
  children as a plain `<div>` would, and the field fills the root's box
  behind them. For a whole screen, wrap the `Page`:
  `<PixelBackground><Page type="form">…</Page></PixelBackground>`.
- **`fixed` for a page that scrolls.** The field then covers the viewport and
  stays put while the content scrolls over it.
- **The root is its own stacking context** (`isolation: isolate`), so the field
  stays behind the children without a `z-index` on them, and over any
  background painted under the root (the body's).
- **It has no height of its own.** Without children, or with children that
  take no room, there is no field to see. Give the root a height through
  `className` when it is not wrapping a screen.

### Colours

- Unset, the palette is greys that start at `bg.page` and step away from
  `bg.card` (darker in light mode, lighter in dark mode), and it follows the
  theme's mode.
- Keep a card as distinct on the field as on a plain page: the palette's first
  colour is the page colour (its floor), and every later colour is further
  from the card's lightness, never back toward it. Then a card contrasts with
  every cell at least as much as with the page, and about as much at the
  floor. A palette that crosses the card's lightness lets cards vanish into
  the field.
- `pixelPalette({ page, surface, tint, steps, spread })` builds such a
  palette: `page` exactly first, then `steps - 1` colours moving away from
  `surface` by up to `spread` in OKLab lightness (0.08 by default), in the
  hue of `tint` (one colour, or several to pass through) at a low chroma.
  Pass the theme's `bg.page` and `bg.card` for the current mode, and it
  follows the mode too. It reads hex and `rgb()`.
- `colors` runs from the low end of the noise to the high end; the cursor
  lifts the cells under it toward the last colour, so put the strongest colour
  last. Two to five colours close in lightness keep it in the background.
- A fixed palette does not follow the mode; build it with `pixelPalette` from
  `useTheme()`'s colours, as the Colours example does, or pick one per mode
  from `useTheme().colorScheme`.
- Colours are read by a canvas: hex, `rgb()`, `hsl()`, `oklch()` and names
  work, `var()` does not. A translucent colour is blended over `bg.page`.

### Motion

- The pattern drifts slowly (about half a minute for a blob to change at
  `speed` 1) and redraws at most 30 times a second, only while the root is on
  screen and the tab is visible.
- With `interactive`, the cells around the cursor brighten toward the last
  colour and the pattern parts around it; the glow trails the pointer and
  fades out when it leaves the window. A finger lights it only while it is
  down.
- **Reduced motion:** when the reader asks for less motion
  (`prefers-reduced-motion: reduce`), the field draws one still frame and
  ignores the cursor, whatever `speed` and `interactive` say.

### Cells

- `cellSize` is each cell's side in CSS pixels. Cells, the pattern's features
  and the cursor glow all keep their size whatever the box, so a larger screen
  shows more of the pattern, not a larger copy. The grid and pattern are
  anchored at the box's centre and grow evenly on every side, so a form
  centred on the page stays fixed against the pattern as the window resizes. Smaller cells draw the same pattern at a
  finer grain; the work per frame grows with the number of cells.
- `sizeByShade` (on by default) keeps the grid and draws each cell as a square centred in its
  place, sized by how far its colour is from the palette's first (the floor,
  the page colour by default): floor-coloured cells vanish into the
  background, which takes the floor's colour, and the furthest fill most of
  the cell. It is measured from the floor, not by darkness, so light and dark
  mode behave alike, and the cursor glow grows the squares under it in both.
- With `sizeByShade`, `colorByShade={false}` draws every square in the
  colour furthest from the floor, so only size shows the shade. It does nothing
  without `sizeByShade`.
- `sizeByShade={false}` fills every cell edge to edge with its colour instead,
  a softer, flatter field.

### Noise

- `noise` picks the pattern: `shimmer` (the default) has no pattern at all:
  cells rest at the floor and each one now and then rises a little way up
  the palette and falls back, so with `sizeByShade` small squares come and go
  across an otherwise plain page; the quietest choice and the cheapest to
  draw. `perlin` is soft drifting clouds;
  `cells` is Voronoi noise, a mosaic of flat polygons whose edges slide as it
  moves, for a more geometric field. `slice` is a flat plane moving through a
  3D scene of solids (cubes, octahedra, spheres, tori) of widely different
  sizes, each wandering and turning on its own: a solid's cross-section
  appears, grows, turns and shrinks as the plane passes, so a cube shows as a
  square, then a hexagon, then a triangle. Solids pass through one another
  and are translucent, so overlaps go a step deeper. Its sections are flat
  shapes with a soft rim, and it has no finer second layer.
- `noise` also takes your own function, `(x, y, time) => number` (the
  `PixelNoise` type). Return −1 for the palette's first colour and 1 for its
  last. `x` and `y` are in pattern units of about 460 CSS pixels, measured
  from the box's centre with y growing downward, so your pattern keeps its size
  on any screen; `time` advances about 0.035 a second at `speed` 1 (the
  built-in kinds drift; yours moves only as you make it). It runs once per
  cell per frame, so keep it cheap. A new function each render is fine: the
  field reads the latest one without restarting. The glow, shimmer, `levels`
  and `sizeByShade` work on top of it.
- `levels` rounds the noise to that many even bands, so gradients step like
  terraces; fewer is coarser (`2` is two tones), and `0` leaves it smooth.
  The cursor glow and each cell's shimmer stay smooth on top.

### Accessibility

- The canvas is `aria-hidden`; the children are not. Keep text on a `Card`
  or another surface rather than straight on the field, where the cells
  change the contrast under it.

### Styling

- It takes `className`, on the root. It has no corners: it fills its box
  edge to edge, so round it from your own sheet if it sits in a rounded box.

## Do / don't

- Do keep the palette close to the page colour; the field is a background,
  not a picture.
- Do put forms on a `Card` over it.
- Don't use it behind dense content (tables, long text): the movement
  competes with reading.
- Don't render two on one screen.

<!-- generated:examples -->

## Examples

### Basic

A sign-in screen on the field. `PixelBackground` wraps the `Page`, so the
field fills the screen behind it; move the pointer over it to light the
cells around it.

```tsx
import { Card, Heading, Page, PixelBackground, Space } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [email, setEmail] = useState<string | undefined>();
  const [password, setPassword] = useState<string | undefined>();
  const [signedIn, setSignedIn] = useState(false);
  return (
    <PixelBackground>
      <Page type="form" documentTitle="Sign in" header={<Heading level={1}>Acme</Heading>}>
        <Card>
          <Space as="form" direction="vertical" gap="xxl" action={() => setSignedIn(true)}>
            <Space direction="vertical" gap="md">
              <TextInput
                name="email"
                ariaLabel="Email"
                placeholder="Email"
                autoComplete="username"
                value={email}
                onChange={setEmail}
              />
              <TextInput
                name="password"
                ariaLabel="Password"
                placeholder="Password"
                password
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
            </Space>
            <Button type="primary" submit>
              {signedIn ? 'Signed in' : 'Sign in'}
            </Button>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Colours

`pixelPalette` builds a palette that keeps the card distinct: it starts at the
page colour and steps away from the card's lightness, in a tint's hue. Built
from `useTheme()`'s colours, it follows the mode. Shown over `perlin` noise,
which spans more of the palette than the default shimmer.

```tsx
import { Card, Page, PixelBackground, pixelPalette, Space, Text } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useTheme } from '@korzun/design/theme';
import { useState } from 'react';

type Name = 'default' | 'dusk' | 'sage' | 'ember';

const tints: Record<Exclude<Name, 'default'>, string | string[]> = {
  dusk: '#6D5BD0',
  sage: '#4F9D69',
  ember: ['#D08A3C', '#C2513A'],
};

export default function Colours() {
  const theme = useTheme();
  const [name, setName] = useState<Name>('dusk');
  const colors =
    name === 'default'
      ? undefined
      : pixelPalette({
          page: theme.color.bg.page,
          surface: theme.color.bg.card,
          tint: tints[name],
        });
  return (
    <PixelBackground colors={colors} noise="perlin">
      <Page type="form" documentTitle="Colours">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Palette"
              showLabels
              value={name}
              onChange={setName}
              options={[
                { value: 'default', label: 'Default' },
                { value: 'dusk', label: 'Dusk' },
                { value: 'sage', label: 'Sage' },
                { value: 'ember', label: 'Ember' },
              ]}
            />
            <Text tone="muted">
              {colors ? colors.join(' → ') : 'Greys from bg.page, away from bg.card'}
            </Text>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Cell size

`cellSize` is each cell's side in CSS pixels. Cells and the pattern keep their
size whatever the box, so a wider screen shows more of the pattern, not a
larger copy; smaller cells draw the same pattern at a finer grain.

```tsx
import { Card, Page, PixelBackground, Space, Text } from '@korzun/design/component';
import { Slider } from '@korzun/design/control';
import { useState } from 'react';

export default function CellSize() {
  const [size, setSize] = useState(24);
  return (
    <PixelBackground cellSize={size}>
      <Page type="form" documentTitle="Cell size">
        <Card>
          <Space direction="vertical" gap="md">
            <Slider
              ariaLabel="Cell size"
              name="cellSize"
              min={8}
              max={64}
              step={4}
              value={size}
              onChange={setSize}
              startLabel="Fine"
              endLabel="Coarse"
            />
            <Text tone="muted" align="center">
              {size}px cells
            </Text>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Motion

`speed` scales how fast the pattern drifts; `0` holds it still while the
cursor still lights it. `interactive={false}` stops the cursor's glow.

```tsx
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { SegmentedControl, Switch } from '@korzun/design/control';
import { useState } from 'react';

type Pace = 'still' | 'slow' | 'medium' | 'brisk';
const speeds: Record<Pace, number> = { still: 0, slow: 1, medium: 2, brisk: 4 };

export default function Motion() {
  const [pace, setPace] = useState<Pace>('brisk');
  const [interactive, setInteractive] = useState(true);
  return (
    <PixelBackground speed={speeds[pace]} interactive={interactive}>
      <Page type="form" documentTitle="Motion">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Speed"
              showLabels
              value={pace}
              onChange={setPace}
              options={[
                { value: 'still', label: 'Still (0)' },
                { value: 'slow', label: 'Slow (1)' },
                { value: 'medium', label: 'Medium (2)' },
                { value: 'brisk', label: 'Brisk (4)' },
              ]}
            />
            <Switch
              name="interactive"
              label="Follow the cursor"
              checked={interactive}
              onChange={setInteractive}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Fixed

`fixed` pins the field to the viewport, so a page longer than the screen
scrolls over it while the field stays put.

```tsx
import { Card, Heading, Page, PixelBackground, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const steps = ['Account', 'Profile', 'Library', 'Devices', 'Done'];

export default function Fixed() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <PixelBackground fixed>
      <Page documentTitle="Fixed" header={<Heading level={1}>Set up</Heading>}>
        {steps.map((step) => (
          <Card
            key={step}
            title={step}
            footer={
              <Button
                onClick={() =>
                  setDone((d) => (d.includes(step) ? d.filter((s) => s !== step) : [...d, step]))
                }
              >
                {done.includes(step) ? 'Undo' : 'Mark done'}
              </Button>
            }
          >
            <Text tone="muted">{done.includes(step) ? 'Done' : 'Not started'}</Text>
          </Card>
        ))}
      </Page>
    </PixelBackground>
  );
}
```

### Size by shade

`sizeByShade` draws each cell as a square sized by its shade: the further from
the palette's first colour (the page colour), the more of its place in the grid
it fills, and page-coloured cells vanish into the background. The grid stays the same.
`colorByShade={false}` draws every square in one colour, so only size shows the
shade. Shown over `perlin` noise, whose shades vary more than the default shimmer.

```tsx
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function SizeByShade() {
  const [sized, setSized] = useState(true);
  const [colored, setColored] = useState(true);
  const [follow, setFollow] = useState(true);
  return (
    <PixelBackground sizeByShade={sized} colorByShade={colored} noise="perlin" interactive={follow}>
      <Page type="form" documentTitle="Size by shade">
        <Card>
          <Space direction="vertical" gap="md">
            <Switch name="sizeByShade" label="Size by shade" checked={sized} onChange={setSized} />
            <Switch
              name="colorByShade"
              label="Colour by shade"
              checked={colored}
              onChange={setColored}
            />
            <Switch
              name="interactive"
              label="Follow the cursor"
              checked={follow}
              onChange={setFollow}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Noise

`noise` picks the pattern under the field: `shimmer` (the default) no pattern,
only each cell's own slow twinkle; `perlin` soft clouds; `cells` a mosaic of
flat Voronoi polygons; or `slice` a plane moving through a scene of turning
solids. `levels` rounds it to a few bands so the gradients step instead of
blending; fewer is coarser, `0` or `1` is smooth.

```tsx
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { SegmentedControl, Slider, Switch } from '@korzun/design/control';
import { useState } from 'react';

type Kind = 'shimmer' | 'perlin' | 'cells' | 'slice';

// A tick for each band count between the ends; every other one labelled, so the
// labels have room beside "Smooth".
const BANDS = Array.from({ length: 10 }, (_, i) => ({
  value: i + 2,
  label: (i + 2) % 2 === 0 && i + 2 >= 4 ? String(i + 2) : undefined,
}));
export default function Noise() {
  const [kind, setKind] = useState<Kind>('cells');
  const [levels, setLevels] = useState(4);
  const [sized, setSized] = useState(true);
  return (
    <PixelBackground noise={kind} levels={levels} sizeByShade={sized}>
      <Page type="form" documentTitle="Noise">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Noise"
              showLabels
              value={kind}
              onChange={setKind}
              options={[
                { value: 'shimmer', label: 'Shimmer' },
                { value: 'perlin', label: 'Perlin' },
                { value: 'cells', label: 'Cells' },
                { value: 'slice', label: 'Slice' },
              ]}
            />
            <Slider
              ariaLabel="Levels"
              name="levels"
              min={1}
              max={12}
              step={1}
              detents={BANDS}
              value={levels}
              onChange={setLevels}
              startLabel="Smooth"
              endLabel="12"
            />
            <Switch name="sizeByShade" label="Size by shade" checked={sized} onChange={setSized} />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

### Custom noise

`noise` also takes your own function of `(x, y, time)`, returning −1 (the
palette's first colour) to 1 (its last). `x` and `y` are in pattern units of
about 460px from the box's centre, so the pattern keeps its size on any
screen; `time` advances about 0.035 a second at `speed` 1. It runs once per
cell per frame, so keep it cheap. The glow, shimmer, `levels` and
`sizeByShade` all work on top of it.

```tsx
import { Card, Page, PixelBackground, type PixelNoise, Space } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useState } from 'react';

type Name = 'ripples' | 'waves' | 'checks';

const patterns: Record<Name, PixelNoise> = {
  // Rings spreading out from the centre.
  ripples: (x, y, t) => Math.sin(Math.hypot(x, y) * 9 - t * 20),
  // Diagonal bands that sway as they travel.
  waves: (x, y, t) => Math.sin((x + y) * 6 + Math.sin(y * 3 + t * 6) * 1.5 - t * 10),
  // A checkerboard sliding sideways.
  checks: (x, y, t) => (Math.sin((x + t) * 8) * Math.sin(y * 8) > 0 ? 0.8 : -0.8),
};

export default function CustomNoise() {
  const [name, setName] = useState<Name>('ripples');
  return (
    <PixelBackground noise={patterns[name]}>
      <Page type="form" documentTitle="Custom noise">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Pattern"
              showLabels
              value={name}
              onChange={setName}
              options={[
                { value: 'ripples', label: 'Ripples' },
                { value: 'waves', label: 'Waves' },
                { value: 'checks', label: 'Checks' },
              ]}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The content drawn over the field. It lays out as it would in a plain `<div>`. |
| `cellSize` | `number` | `24` | Each cell's side, in CSS pixels. Cells and the pattern keep their size whatever the box, so a larger box shows more of the pattern, not a larger copy, and a phone matches a desktop. Both are anchored at the box's centre, so whatever is centred on it stays fixed against the pattern. The pattern's features keep their size too: smaller cells draw the same pattern at a finer grain. |
| `className` | `string` |  | Extra class on the root; win specificity with `'&&'` in your sheet, never `!important`. |
| `colorByShade` | `boolean` | `true` | With `sizeByShade`, colours each square by its shade. `false` draws every square in the colour furthest from the first, so only its size shows the shade. Without `sizeByShade` it has no effect. |
| `colors` | `readonly string[]` |  | The palette, from the low end of the noise to the high end; the cursor lifts cells toward the last colour. Any colour a canvas understands (hex, `rgb()`, `hsl()`, `oklch()`, a name), not `var()`; one it cannot read draws as black, and a translucent one is blended over `bg.page`. Unset or empty, it is greys from `bg.page` away from `bg.card`, set by the theme's mode. Build your own with `pixelPalette` to keep cards distinct; see [Colours](#colours). |
| `fixed` | `boolean` | `false` | Pins the field to the viewport instead of the root's box, so it stays put while the content scrolls. For a whole-screen background. |
| `interactive` | `boolean` | `true` | Lights and parts the field around the cursor (or a finger while it is down). |
| `levels` | `number` | `0` | Cuts the noise into this many even bands, so its gradients step like terraces instead of blending; fewer is coarser. The cursor glow and the shimmer stay smooth on top. `0` leaves the noise smooth. |
| `noise` | `'perlin' \| 'cells' \| 'slice' \| 'shimmer' \| (x: number, y: number, time: number) => number` | `'shimmer'` | The pattern under the field: `perlin`, soft drifting clouds; `cells`, Voronoi cells, a mosaic of flat polygons whose edges slide as it moves; `slice`, a plane moving through a scene of wandering, turning solids (cubes, octahedra, spheres, tori) that overlap, so their cross-sections grow, turn and shrink; `shimmer`, no pattern at all, only each cell twinkling slowly on its own, rising from the palette's first colour; or your own function of `(x, y, time)` returning −1 (the first colour) to 1 (the last), with `x` and `y` in pattern units of about 460px from the box's centre; see [Noise](#noise). |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root `<div>`, e.g. to measure it. A plain prop; no `forwardRef`. |
| `sizeByShade` | `boolean` | `true` | Draws each cell as a square centred in its place in the grid, sized by its shade: the further its colour from the palette's first (the floor), the more of the cell it fills; floor-coloured cells vanish into the background, which takes the floor's colour. The grid itself does not change. `false` fills each cell edge to edge instead. |
| `speed` | `number` | `1` | How fast the pattern drifts and changes, as a multiple of the slow default. `0` holds it still; the cursor still lights it. |

### PixelPaletteOptions

What `pixelPalette` builds from.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `page` (required) | `string` |  | The page colour: the palette's first step (its floor), exactly. Hex or `rgb()`. |
| `spread` | `number` |  | How far the last step's lightness is from the page's, in OKLab L (0–1). Small keeps the field quiet; 0.08 is about the gap from `bg.page` to `gray[200]` in the light theme. |
| `steps` | `number` |  | How many colours to return, the floor included; at least 2. |
| `surface` (required) | `string` |  | The colour of what sits on the field (a card's background). The palette moves away from its lightness, so the card stays as distinct as on the page. Hex or `rgb()`. |
| `tint` | `string \| readonly string[]` |  | Hue for the steps above the floor: one colour, or several the steps pass through in order. Only its hue and a little of its chroma are used; the lightness always comes from `page` and `spread`. Unset, the steps stay the page's own hue (grey for a grey page). Hex or `rgb()`. |

### Types

```ts
/** Your own noise: a value for a point at a time, −1 (the palette's first colour) to 1 (its last). `x` and `y` are in pattern units of about 460 CSS pixels, measured from the box's centre (y grows downward); `time` advances about 0.035 a second at `speed` 1. Called once per cell per frame, so keep it cheap. */
type PixelNoise = (x: number, y: number, time: number) => number;
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.bg.page` | `#F6F6F9` | `#242527` |
| `theme.zIndex.behind` | `-1` | `-1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.22.0** (2026-12-09): New `PixelBackground` (component): an animated field of square cells, shimmering on their own or coloured by slowly drifting noise, lit and parted around the cursor, drawn behind its children for a sign-in or other sparse screen. `colors` sets the palette (unset, greys from `bg.page` stepping away from `bg.card`, following the mode, so a card stays as distinct as on the plain page), and `pixelPalette({ page, surface, tint })` builds such a palette in any hue; `cellSize` each cell's side in CSS pixels (cells and pattern keep their size and are anchored at the box's centre, so a larger box shows more of the pattern around the same middle), `speed` the drift, `interactive` the cursor glow, `fixed` pins the field to the viewport, `sizeByShade` (on by default) draws each cell as a square sized by how far its shade is from the palette's first colour (floor-coloured cells vanish, in light and dark mode alike) in an unchanging grid, with `colorByShade={false}` drawing them in one colour, `noise` picks a pattern-free `shimmer` of cells that rest at the floor and now and then rise and fall back (the default), soft `perlin` clouds, geometric Voronoi `cells`, a `slice` (a plane moving through a scene of wandering, turning, overlapping solids), or your own `(x, y, time)` function (`PixelNoise`), and `levels` rounds the noise into bands for coarser steps. It draws at most 30 times a second and only while on screen, and holds one still frame when the reader asks for reduced motion.

<!-- /generated:changelog -->
