---
title: BackButton
description: A round glass "Back" button that navigates to a fixed path, the floating back control on mobile.
category: Navigation
---
# BackButton

<!-- generated:import -->

`import { BackButton, type BackButtonProps } from '@korzun/design/control'`

<!-- /generated:import -->

A round glass "Back" button that navigates to a fixed path: the floating
mobile back control. Usually you don't render it yourself: pass `back` to
`Page`, which puts it in the sticky controls row on mobile. On desktop `Page`
renders a labelled `Button` link in the header row instead, not this button.

Use something else for: any other action (`Button`), a back link in a row of
buttons on desktop (`Button to={…} state={{ restoreScroll: true }}`, which is
what `Page` renders), header actions (`PageActionsMenu` / `PageActionsBar`,
also via `Page`).

## Usage

### Navigation

- **It pushes `to`, it does not go back in history.** Click (or Enter / Space)
  calls `navigate(to, { state: { restoreScroll: true } })`: a new history entry,
  with a state flag asking the destination's scroll manager to restore its
  remembered position instead of jumping to the top.
- Requires a `react-router` (v8, a peer dependency) router above it; it calls
  `useNavigate()` and throws without one.

### Appearance

- Renders a `<div role="button" tabIndex={0}>` with a left-pointing chevron,
  46×46px, `radius.circle`, `recipe.glass`, at every width. Its glass shadow
  suits a control floating over the page as it scrolls; next to plain buttons
  it looks out of place, which is why `Page` uses a `Button` on desktop.
- `ariaLabel` is its accessible name; name the destination ("Back to
  Library"). `Page` sets it from `backLabel`. No visible label, no `onClick`.
- It does not position itself. `Page` puts it in its sticky controls row on
  mobile; if you render it elsewhere, you place it.
- `className` is deprecated: it is for placing it (win specificity with
  `'&&'`), never for restyling it into a desktop button.

## Do / don't

- Do use `Page back="…"` instead of rendering `BackButton` directly, so it lines
  up with the mobile actions menu and the desktop header row gets a labelled
  Button.
- Do pass the logical parent route (`/library`, the book page), not a guess at
  the previous URL: it always goes to `to`.
- Don't render it next to `Page back`: the page already shows one at every
  width, and a second gives the page two "Back" buttons.
- Don't wrap it in a `<button>` or `<a>`, or restyle its look (colour,
  glass, icon, size). For a back control on desktop, use a `Button` link.

<!-- generated:examples -->

## Examples

### Basic

A round glass button that pushes `to` as a new history entry, asking the
destination to restore its scroll position. It does not go back in history,
so pass the logical parent route. `ariaLabel` names the destination. It
shows at every width and does not position itself, so you place it in your
own row.

```tsx
import { Space } from '@korzun/design/component';
import { BackButton } from '@korzun/design/control';

export default function Basic() {
  return (
    <Space>
      <BackButton to="/library" ariaLabel="Back to Library" />
    </Space>
  );
}
```

### In a page

Usually you do not render it yourself: pass `back` to `Page`. On a phone the
button sits in the sticky row at the top, beside the page's actions menu
(`headerActions`), as here, named "Back to Library" by `backLabel`. On
desktop the page renders a labelled `Button` in the header row instead.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function InPage() {
  const [status, setStatus] = useState('Unread');
  return (
    <Page
      back="/library"
      backLabel="Library"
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
| `ariaLabel` | `string` | `'Back'` | Accessible name, naming the destination ("Back to Library"). The button shows only a chevron. |
| `className` | `string` |  | **Deprecated.** Extra class on the button, for placing it; win specificity with `'&&'`. Not for restyling it into a desktop button: use a `Button` link (`to` with `state`), as `Page` does. |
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

- **0.15.0** (2026-12-02): New `ariaLabel` (default "Back"), its accessible name, so it can name its destination ("Back to Library"); `Page` sets it from `backLabel`. `className` is deprecated: `Page` no longer uses it, and a desktop back control should be a `Button` link, not a restyled `BackButton`. It still works and will be removed in a future release. The docs describe `BackButton` as the mobile control again.
- **0.13.0** (2026-12-02): **Visible change:** shown at every width. Before, it was `display: none` at 641px and up; a `BackButton` you render yourself now also shows on desktop. New `className`, for placing or sizing it (`'&&'` to win specificity); `Page` uses it for its desktop copy.

<!-- /generated:changelog -->
