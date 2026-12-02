---
title: BackButton
description: A round glass "Back" button that navigates to a fixed path, at every width.
category: Navigation
---
# BackButton

<!-- generated:import -->

`import { BackButton, type BackButtonProps } from '@korzun/design/control'`

<!-- /generated:import -->

A round glass "Back" button that navigates to a fixed path. It shows at every
width. Usually you don't render it yourself: pass `back` to `Page`, which puts
it at the start of the header row on desktop and in the sticky controls row on
mobile.

Use something else for: any other action (`Button`), header actions
(`PageActionsMenu` / `PageActionsBar`, also via `Page`).

## Usage

### Navigation

- **It pushes `to`, it does not go back in history.** Click (or Enter / Space)
  calls `navigate(to, { state: { restoreScroll: true } })`: a new history entry,
  with a state flag asking the destination's scroll manager to restore its
  remembered position instead of jumping to the top.
- Requires a `react-router` (v8, a peer dependency) router above it; it calls
  `useNavigate()` and throws without one.

### Appearance

- Renders a `<div role="button" tabIndex={0} aria-label="Back">` with a
  left-pointing chevron, 46×46px, `radius.circle`, `recipe.glass`, at every
  width (before 0.13.0 it was hidden at 641px and up).
- In a `Page` it is 46px on mobile and `2.25rem` (36px) on desktop, the
  header row's height, so the row does not grow.
- It does not position itself. `Page` puts it in its sticky controls row on
  mobile and at the start of its header row on desktop; if you render it
  elsewhere, you place it.
- `className` is for placing or sizing it (win specificity with `'&&'`). No
  label, no `onClick`.

## Do / don't

- Do use `Page back="…"` instead of rendering `BackButton` directly, so it lines
  up with the mobile actions menu and leads the desktop header row.
- Do pass the logical parent route (`/library`, the book page), not a guess at
  the previous URL: it always goes to `to`.
- Don't render it next to `Page back`: the page already shows one at every
  width, and a second gives the page two "Back" buttons.
- Don't wrap it in a `<button>` or `<a>`, or restyle its look (colour,
  glass, icon); `className` is for size and placement.

<!-- generated:examples -->

## Examples

### Basic

A round glass button that pushes `to` as a new history entry, asking the
destination to restore its scroll position. It does not go back in history,
so pass the logical parent route. It shows at every width. It does not
position itself, so you place it in your own row.

```tsx
import { Space } from '@korzun/design/component';
import { BackButton } from '@korzun/design/control';

export default function Basic() {
  return (
    <Space>
      <BackButton to="/library" />
    </Space>
  );
}
```

### In a page

Usually you do not render it yourself: pass `back` to `Page`. On a phone the
button sits in the sticky row at the top, beside the page's actions menu
(`headerActions`), as here; on desktop it leads the header row, sized to it.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function InPage() {
  const [status, setStatus] = useState('Unread');
  return (
    <Page
      back="/library"
      headerActions={[
        { label: 'Mark as read', onClick: () => setStatus('Read'), primary: true },
        { label: 'Mark as unread', onClick: () => setStatus('Unread') },
      ]}
    >
      <Card title="Dune">
        <Space direction="vertical">
          <Text>Frank Herbert, 1965.</Text>
          <Text tone="muted">Status: {status}</Text>
        </Space>
      </Card>
    </Page>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | Extra class on the button, for placing or sizing it; win specificity with `'&&'`. `Page` uses it to size its desktop copy to the header row. |
| `to` (required) | `string` |  | Path to navigate to. Pushes a new history entry (it does not go back in history), asking the destination to restore its scroll position. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.recipe.glass` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.13.0** (2026-12-02): **Visible change:** shown at every width. Before, it was `display: none` at 641px and up; a `BackButton` you render yourself now also shows on desktop. New `className`, for placing or sizing it (`'&&'` to win specificity); `Page` uses it for its desktop copy.

<!-- /generated:changelog -->
