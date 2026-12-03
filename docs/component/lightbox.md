---
title: Lightbox
description: A picture enlarged over a dark backdrop, scaled to fit the viewport, opened from a thumbnail and closed with Escape, a backdrop click or a Close button.
category: Overlays
---
# Lightbox

<!-- generated:import -->

`import { Lightbox, type LightboxProps } from '@korzun/design/component'`

<!-- /generated:import -->

A picture enlarged over a dark backdrop. It is a native modal `<dialog>` with no
card around the image: the picture scales to fit 90% of the viewport's width and
height, keeps its aspect ratio, and an optional `caption` sits below it. Use it
for a thumbnail that opens its full-size picture.

Use something else for: content with a title, text and actions (`Modal`), a
decision that must be made first (`ConfirmModal`), a small anchored panel
(`Popover`).

## Usage

### Open and close

`open` is controlled and the Lightbox stays mounted. `onClose` runs for Escape, a
click on the backdrop and the Close button, and closes nothing by itself: set
`open` to `false` there. A click on the picture or the caption does not close
it. The picture is rendered, and so loaded, only while open.

To show several pictures from one Lightbox, keep the chosen one in state, as the
first example does, and pass `open={chosen != null}`.

### Focus

On open, focus moves to the Close button, which has a white focus ring on the
dark backdrop. On close, focus returns to the element that had it before, the
thumbnail that was activated. The page behind is inert while it is open.

### Name

The dialog is named by `alt`, or by the text of `caption` when one is given, so a
screen reader announces what the picture is. `alt` stays on the image either way.

### Layers

The Lightbox joins the layer stack like `Modal`. Open over a `Menu` or a
`Popover`, Escape closes the Lightbox first and the menu stays open; a press
inside the Lightbox does not close the layer beneath it.

### Colours and corners

The backdrop is dark in both themes, so the Close button and the caption are
drawn light on it: the caption inherits white, so leave `tone` unset on text in
it. The picture sits directly on the backdrop and takes the page corner radius
(see [corners](../corners.md)).

### Styling

`className` goes on the `<dialog>`. Win specificity with `'&&'`, never
`!important`.

## Do / don't

- Do give every picture a useful `alt`; it names the dialog when there is no `caption`.
- Do open it from a thumbnail that is a real `button`, so focus has somewhere to return.
- Don't put controls in `caption`; use a `Modal` for content that needs actions.
- Don't set a text `tone` inside `caption`; the muted tones are dark and vanish on the backdrop.

<!-- generated:examples -->

## Examples

### Basic

A grid of thumbnails, each opening the same Lightbox with its own picture. `onClose` takes no arguments: it runs for Escape, a click on the backdrop and the Close button, and closes nothing by itself, so it clears the chosen picture. A click on the picture does not close it. This demo starts with the first picture open; closing it returns to the grid. Focus goes to Close on open and returns to the thumbnail on close.

```tsx
import { Lightbox } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  grid: { display: 'flex', gap: theme.space.xl, flexWrap: 'wrap' },
  thumb: {
    ...theme.recipe.focusRing,
    padding: 0,
    border: 'none',
    background: 'none',
    borderRadius: theme.radius.md,
    cursor: 'zoom-in',
    overflow: 'hidden',
    '&:focus-visible': { outlineColor: theme.color.border.focus },
  },
  image: { display: 'block', width: 120, height: 90, objectFit: 'cover' },
}));

const picture = (hue: number, label: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="1200" height="900" fill="hsl(${hue} 55% 45%)"/><circle cx="900" cy="250" r="140" fill="hsl(${hue} 70% 80%)"/><path d="M0 900 L420 420 L700 700 L860 560 L1200 900 Z" fill="hsl(${hue} 45% 28%)"/><text x="60" y="110" font-size="64" fill="white" font-family="sans-serif">${label}</text></svg>`
  );

const PICTURES = [
  { src: picture(210, 'Harbour'), alt: 'Harbour at dusk' },
  { src: picture(140, 'Forest'), alt: 'Forest in the morning' },
  { src: picture(20, 'Desert'), alt: 'Desert at noon' },
];

export default function Basic() {
  const styles = useStyle();
  const [current, setCurrent] = useState<(typeof PICTURES)[number] | null>(PICTURES[0]!);
  return (
    <>
      <div className={styles.grid}>
        {PICTURES.map((p) => (
          <button
            key={p.alt}
            type="button"
            className={styles.thumb}
            aria-label={`Enlarge: ${p.alt}`}
            onClick={() => setCurrent(p)}
          >
            <img className={styles.image} src={p.src} alt="" />
          </button>
        ))}
      </div>
      <Lightbox
        open={current != null}
        onClose={() => setCurrent(null)}
        src={current?.src ?? ''}
        alt={current?.alt ?? ''}
      />
    </>
  );
}
```

### Caption

`caption` sits below the picture and, when given, names the dialog in place of `alt`. It takes a node, so it can hold a title and a credit. The text colour is inherited from the lightbox, so leave `tone` unset to keep it readable on the dark backdrop.

```tsx
import { Lightbox, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="900" height="1200" fill="#f1e4c8"/><rect x="60" y="60" width="780" height="1080" fill="none" stroke="#7a4b1c" stroke-width="12"/><text x="450" y="560" font-size="96" text-anchor="middle" fill="#7a4b1c" font-family="serif">Dune</text><text x="450" y="660" font-size="44" text-anchor="middle" fill="#7a4b1c" font-family="serif">Frank Herbert</text></svg>'
  );

export default function Caption() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Space direction="vertical" align="start">
        <Button onClick={() => setOpen(true)}>Show the cover</Button>
      </Space>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={SRC}
        alt="Cover of Dune: a cream page with a brown frame"
        caption={
          <Space direction="vertical" gap="xs" align="center">
            <Text weight="semibold">Dune, first edition</Text>
            <Text size="sm">Chilton Books, 1965</Text>
          </Space>
        }
      />
    </>
  );
}
```

### Fit

The picture scales to fit inside 90% of the viewport's width and height and keeps its aspect ratio, so a wide panorama and a tall poster both show whole. Resize the window to see it follow.

```tsx
import { Lightbox, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const svg = (width: number, height: number, label: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#274c77"/><rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="none" stroke="#a3cef1" stroke-width="10"/><text x="${width / 2}" y="${height / 2}" font-size="72" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`
  );

const WIDE = { src: svg(2400, 600, '4:1 panorama'), alt: 'A four to one panorama' };
const TALL = { src: svg(600, 2400, '1:4 poster'), alt: 'A one to four poster' };

export default function Fit() {
  const [current, setCurrent] = useState<typeof WIDE | null>(null);
  return (
    <>
      <Space direction="vertical" align="start">
        <Space>
          <Button onClick={() => setCurrent(WIDE)}>Panorama</Button>
          <Button onClick={() => setCurrent(TALL)}>Poster</Button>
        </Space>
        <Text tone="muted">Showing: {current?.alt ?? 'nothing'}</Text>
      </Space>
      <Lightbox
        open={current != null}
        onClose={() => setCurrent(null)}
        src={current?.src ?? ''}
        alt={current?.alt ?? ''}
      />
    </>
  );
}
```

### Caption with a tall picture

The caption always stays on screen: a tall picture shrinks to leave room for it, and a long caption wraps under the picture instead of pushing it off. Open it in a short window to see the figure (picture plus caption) held to 90% of the viewport height.

```tsx
import { Lightbox } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="2400"><rect width="600" height="2400" fill="#274c77"/><rect x="20" y="20" width="560" height="2360" fill="none" stroke="#a3cef1" stroke-width="10"/><text x="300" y="1200" font-size="72" text-anchor="middle" fill="white" font-family="sans-serif">1:4 poster</text></svg>'
  );

export default function TallCaption() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the poster</Button>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={SRC}
        alt="A one to four poster"
        caption="A very tall poster, shown whole above its caption, which is long enough to wrap onto a second line on a narrow screen without moving the picture off the viewport."
      />
    </>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `alt` (required) | `string` |  | What the picture shows, for screen readers. Also names the dialog when there is no `caption`. |
| `caption` | `ReactNode` |  | Text or a node below the picture. When given, it names the dialog instead of `alt`. |
| `className` | `string` |  | Extra class on the `<dialog>` element. Win specificity with `'&&'`, never `!important`. |
| `onClose` (required) | `() => void` |  | Called on Escape, a backdrop click and the Close button; receives no event. Close the lightbox here. |
| `open` (required) | `boolean` |  | Controls visibility. Keep the Lightbox mounted and toggle this; the picture loads on the first open. |
| `ref` | `Ref<HTMLDialogElement>` |  | Ref to the `<dialog>` element. |
| `src` (required) | `string` |  | URL of the picture to show at full size. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.gray.900` | `#111` | `#111` |
| `theme.color.overlay.backdrop` | `rgba(0, 0, 0, 0.7)` | `rgba(0, 0, 0, 0.7)` |
| `theme.color.text.onPrimary` | `#FFFFFF` | `#FFFFFF` |
| `theme.fontFamily.body` | `system-ui, sans-serif` | `system-ui, sans-serif` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.15.1** (2026-12-02): A click on the dark area beside a picture closes it. The figure is as wide as the picture’s natural width, so a picture scaled down to fit (a tall cover on a landscape screen) left empty figure on its sides, and a click there landed on the figure, not the backdrop, and did nothing; only the outer strips of the screen closed it. The figure now lets clicks through (`pointer-events: none`) and the picture and caption take them as before, so a click on either still does not close it. A real-browser test (`lightbox.layout.test.tsx`) covers it. No API change.
- **0.8.0** (2026-11-28): New `Lightbox` (component): a picture enlarged on a native modal `<dialog>` over a dark backdrop (dark in both themes), for a thumbnail that opens its full-size image. Takes `open`, `onClose` (Escape, a backdrop click and the Close button; a click on the picture or caption does not close it), `src`, `alt` (names the dialog, unless `caption` is given) and an optional `caption`. The picture scales to fit 90vw by 90vh and keeps its aspect ratio; it loads on first open. Focus goes to Close on open and returns to the opener on close; it joins the layer stack, so Escape closes it before a Menu or Popover beneath. Takes a `ref` to the dialog.

<!-- /generated:changelog -->
