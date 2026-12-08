---
title: StickyBar
description: A glass bar pinned to the bottom of the viewport for screen-wide actions, such as Save and Discard while a form has unsaved changes.
category: Layout
---
# StickyBar

<!-- generated:import -->

`import { StickyBar, type StickyBarProps } from '@korzun/design/component'`

<!-- /generated:import -->

A glass bar fixed to the bottom of the viewport, with a `status` on the leading
side and the actions (usually `Button`s) on the trailing side. It slides in and
out with `open`. Use it for actions that belong to the whole screen and appear
in response to what the user did, such as Save and Discard once a form has
unsaved changes.

Use something else for: actions that are always there (`footerActions` on
`Page`, or `PageActionsBar`), a message about the result of an action (`toast`
or `Alert`), a decision that must be made before anything else (`ConfirmModal`).

## Usage

### Open and closed

`open` shows and hides the bar with a slide (`theme.transition.medium`; none
under reduced motion). Closed, the bar is out of the accessibility tree and its
Buttons are out of the tab order, so it never leaves a hidden control to tab
into.

### Focus

Opening the bar does not move focus. It appears in response to edits, often
while the user is typing, and taking focus then would pull them out of the
field. The bar is the next stop in the tab order after the content; users
reach it by tabbing or pointing. If an action needs an immediate answer, use a
modal instead.

### Inside a Page

Under a `Page` the bar reserves its height while open, so the last row can be
scrolled clear of it and it never covers content; the room is given back when it
closes, and the reserved space eases in and out with the slide, only while a bar opens or closes (instant under
reduced motion). This needs no prop: `Page` provides it to any `StickyBar` inside it.
With `bottomNav` set on the `Page` the bar sits above the floating `NavMobile`
on phones. The bar also follows the Page's `width`, so it lines up with the
column. Render it as a child of `Page` (anywhere inside it) to get all of this.

Outside a `Page` the bar still works: it is pinned to the bottom of the
viewport at the default column width, without reserved space.

### Corners

The bar is a box at the surrounding depth, so it takes the page radius on a
`Page`, and its contents sit one step in: a `Button` inside takes the next
corner step, as in a `Card` (see [corners](../corners.md)).

### Semantics

A `region` named by `ariaLabel` (`Actions` unless set). Give it a name that says
what it does when a screen has more than one, such as `Unsaved changes`. Status
text is not a live region: announce a change in other ways when it matters.

### Styling

`className` goes on the root, the fixed frame that includes the inset above the
viewport edge. Spacing, colours, the glass fill and corners come from theme
tokens. The bottom inset includes `env(safe-area-inset-bottom)` on phones.

## Do / don't

- Do open it from state that says there is something to act on, and close it when the action is done.
- Do keep `status` short, or leave it out for a bar of actions alone; say how much is pending, not how to use it.
- Do put the primary action last, as in a `Modal` footer.
- Don't render two open bars on one `Page`: they would sit on top of each other, so stacking is not supported. The page reserves the largest open bar's height, so closing one never shrinks the room another needs.
- Don't use it for actions that are always available; use `footerActions`.

<!-- generated:examples -->

## Examples

### Unsaved changes

The bar opens while the form has unsaved edits and closes on Save or Discard. `status` says what is pending and the Buttons are the actions. Inside a `Page` it reserves its height, so the last card stays reachable.

```tsx
import { Card, Page, StickyBar, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [saved, setSaved] = useState('The Dispossessed');
  const [draft, setDraft] = useState(saved);
  const dirty = draft !== saved;
  return (
    <Page>
      <Card title="Book">
        <TextInput name="title" label="Title" value={draft} onChange={(v) => setDraft(v ?? '')} />
      </Card>
      <Card title="Saved title">
        <Text>{saved}</Text>
      </Card>
      <StickyBar open={dirty} status="1 unsaved change">
        <Button onClick={() => setDraft(saved)}>Discard</Button>
        <Button type="primary" onClick={() => setSaved(draft)}>
          Save
        </Button>
      </StickyBar>
    </Page>
  );
}
```

### Above the bottom nav

With `bottomNav` on the `Page` the bar sits above the floating `NavMobile` on a phone, and the page keeps the last card clear of both. This demo starts open; Dismiss closes it and Edit reopens it.

```tsx
import { Card, NavMobile, Page, StickyBar, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { Book2Icon, HomeIcon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function AboveNav() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <NavMobile
        main={{
          items: [
            { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
            { to: '/upload', label: 'Upload', Icon: UploadIcon, active: false },
          ],
          collapsed: { to: '/library', label: 'Back to library', Icon: HomeIcon, active: false },
        }}
        settings={{
          items: [],
          collapsed: { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false },
        }}
        expanded="main"
      />
      <Page bottomNav>
        <Card title="Reading now">
          <Text>Dune</Text>
        </Card>
        <Card title="Up next">
          <Text>Hyperion</Text>
          <Button onClick={() => setOpen(true)}>Edit</Button>
        </Card>
        <StickyBar open={open} status="2 unsaved changes">
          <Button onClick={() => setOpen(false)}>Dismiss</Button>
        </StickyBar>
      </Page>
    </>
  );
}
```

### Follows the page width

The bar lines up with the `Page` column, so a `wide` page gets a wide bar. A node works as `status`: here a Chip, beside two actions. Toggle opens and closes it.

```tsx
import { Card, Chip, Page, StickyBar } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Wide() {
  const [open, setOpen] = useState(true);
  return (
    <Page width="wide">
      <Card title="Import">
        <Button onClick={() => setOpen((o) => !o)}>Toggle bar</Button>
      </Card>
      <StickyBar open={open} status={<Chip tone="warning">Draft</Chip>} ariaLabel="Draft actions">
        <Button onClick={() => setOpen(false)}>Discard</Button>
        <Button type="primary" onClick={() => setOpen(false)}>
          Publish
        </Button>
      </StickyBar>
    </Page>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` |  | The actions on the trailing side, usually `Button`s. They take the corner one depth step in from the bar. |
| `ariaLabel` | `string` | `'Actions'` | The name of the bar's region, for screen readers. |
| `className` | `string` |  | On the root, added last. Override with `'&&'` specificity, never `!important`. |
| `open` (required) | `boolean` |  | Whether the bar is shown. It slides in and out; closed, it is out of the accessibility tree and the tab order. Opening it does not move focus. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the bar's root element, the `region`. |
| `status` | `ReactNode` |  | Text or a node on the leading side, such as "3 unsaved changes". |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.layout.navHeightMobile` | `96px` | `96px` |
| `theme.layout.pageWidth` | `800px` | `800px` |
| `theme.layout.pageWidthWide` | `1400px` | `1400px` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.glass` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.transition.medium` | `0.2s ease-in` | `0.2s ease-in` |
| `theme.zIndex.sticky` | `1000` | `1000` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): The default and `wide` column widths now come from the `layout.pageWidth` and `layout.pageWidthWide` tokens (same values by default), so `StickyBar` still lines up with `Page` after an `extend` override.
- **0.8.0** (2026-11-28): New `StickyBar` (component): a glass bar fixed to the bottom of the viewport, with `open` (slides in and out; none under reduced motion; closed, it is out of the accessibility tree and tab order), `status` on the leading side, `children` (usually Buttons, one corner step in) on the trailing side, and `ariaLabel` (default `Actions`). Opening it does not move focus. Inside a `Page` it reserves its height while open so it never covers the last row, sits above `NavMobile` when the page has `bottomNav`, and follows the page `width`; outside a `Page` it is pinned to the viewport without reserved space. With several bars open the page reserves the largest height, so closing one never drops another's room (stacking two open bars stays unsupported); the reserved padding eases with the slide, only while a bar opens or closes (none under reduced motion). No empty status text renders when `status` is omitted. Takes a `ref` to the bar.

<!-- /generated:changelog -->
