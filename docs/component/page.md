---
title: Page
description: The `<main>` of every screen: a centred column of Cards, plus back button, header and footer actions.
category: Layout
---
# Page

<!-- generated:import -->

```ts
import {
  Page,
  type PageProps,
  type PageTypeValue,
  type PageWidthValue,
} from '@korzun/design/component';
```

<!-- /generated:import -->

The `<main>` of every screen: a centred 800px column (gutter `space.xxl`; `width` widens it) that
stacks its children vertically with a fixed gap. A screen is a `Page` holding a
vertical stack of `Card`s, one per feature. Page also owns the screen's chrome:
the back button, the header actions (a bar on desktop, a floating `⋯`
menu on mobile), and the footer actions row.

Use something else for: a sign-in or splash screen with no chrome
(`type="minimal"` here, then lay it out yourself), a section inside a screen
(`Card`).

## Usage

### Header slot

`header` is the page's own content for the header row, the row the desktop
actions bar occupies. Pass a search bar there rather than rendering it as the
first child: as a child it would sit below the reserved row and start this page
lower than every other page.

### Setting the tab title

`documentTitle` sets the browser tab. Wrap the app in a
[DocumentTitleProvider](./document-title.md) to give every page one scheme
("Settings · Bookplate"); without one it sets the tab to exactly that text. An
empty string counts as no title: the app name under a provider, the tab left
alone without one.

### Behaviour

- Page marks everything inside it (header, content, footer actions, every `type`) as surface depth 0, so controls and cards inside pick their corner radius from where they sit; see `Surface`.
- **The header row is always reserved on default pages**, even with no actions
  and no `header` (min-height `2.25rem` on desktop), so content starts at the
  same height on every page. On mobile the row collapses (`display: contents`).
- **`back` shows a back control at every width.** On desktop it is a
  `Button` link leading the header row, before `header` and the actions bar:
  the same default Button as the actions bar's, so its height, radius, border,
  background and shadow match theirs, with a left chevron before the label. It
  fits under the row's `2.25rem` floor, so a page with `back` starts its
  content at the same height as one without. It keeps its natural width;
  `header` and the actions bar share the rest of the row, and the actions
  trigger stays hard right. It is a real `<a href>`, so a middle-click or
  Cmd-click opens the destination in a new tab.
- **`backLabel` names the destination** ("Library", a series name). On
  desktop it is the button's visible label; unset, the label is "Back". The
  accessible name is "Back to {backLabel}" at both widths (the visible label
  plus the back cue, so voice control finds it by the word on screen); unset,
  it is "Back". The mobile circle shows no label.
- Both copies navigate to `back` with `state: { restoreScroll: true }`, a new
  history entry that asks the destination to restore its scroll position.
- On mobile the back button (the 46px glass circle) and the actions menu sit in a **sticky** row
  at the top that rides up with the page and then pins (at
  `theme.layout.floatingControlTopBase`); it also renders on `minimal` pages
  if you pass `back` or `headerActions`. A `minimal` page has no header row,
  so there `back` shows on mobile only.
- Each width shows one copy of the back control and hides the other with
  `display: none`, so there is only one in the accessibility tree. In jsdom,
  which applies no media queries, both are in the DOM: the desktop copy is a
  `link` and the mobile one a `button`, both named "Back" (or "Back to
  {backLabel}"), so query by role, or scope with
  `within(document.querySelector('header'))`.
- While a [StickyBar](./sticky-bar.md) inside the page is open, the page reserves its height under the content (and `bottomNav` lifts the bar above `NavMobile`), so the bar never covers the last row.
- `footerActions` is a plain `PageFooterActions` row after the children. It is
  not sticky.
- The column gap is `theme.fontSize.md` (0.875rem), a historical value, not a
  `space` token.
- `PageActionItem` and `FooterAction` are exported from
  `@korzun/design/control`, not from `component`.
- No `className`.

## Do / don't

- Do make each feature its own `Card`, as direct children of `Page`.
- Do pass `bottomNav` on every page shown under `NavMobile`.
- Do mark the one or two main actions `primary: true` so desktop shows them as
  buttons rather than burying them in "More…".
- Don't render your own search bar as the first child; use `header`.
- Don't wrap Page in another `<main>`; it is the `<main>`.
- Do pass `back` on a detail page (a book, a series) whose parent is a list:
  it is the way back on desktop as well as on mobile. Pass `backLabel` with
  it, naming that parent ("Library"), so the desktop button says where it goes.
- Don't render your own back button in `header` as well as passing `back`;
  `back` already puts one in the header row.

<!-- generated:examples -->

## Examples

### Basic

A screen is a `Page` holding one `Card` per feature as direct children. The
header row stays reserved above the first card even with no actions, so every
page starts its content at the same height.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [loggedOut, setLoggedOut] = useState(false);
  return (
    <Page documentTitle="Settings">
      <Card title="Device password">
        <Text>Locks this device after five minutes away.</Text>
      </Card>
      <Card title="Change password">
        <Text>Choose a new password for your account.</Text>
      </Card>
      <Space direction="vertical" align="start">
        <Button danger onClick={() => setLoggedOut(true)}>
          Log out
        </Button>
        {loggedOut && <Text tone="muted">Logged out</Text>}
      </Space>
    </Page>
  );
}
```

### Header actions

`headerActions` puts page-level actions in the header row. On desktop the
`primary` item is a button and the rest sit in the "More…" menu; mark the one
or two main actions `primary`. An action with `danger` and `separatorBefore`
sets itself apart.

```tsx
import { Card, Page, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function HeaderActions() {
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      headerActions={[
        { label: 'Edit', onClick: () => setLast('Edit'), primary: true },
        { label: 'Duplicate', onClick: () => setLast('Duplicate') },
        { label: 'Delete', onClick: () => setLast('Delete'), danger: true, separatorBefore: true },
      ]}
    >
      <Card title="Dune">
        <Text>Last action: {last}</Text>
      </Card>
    </Page>
  );
}
```

### Header slot

`header` is the page's own content for the header row, here a search field,
leading the actions bar in the same row. `actionsLabel` renames the overflow
trigger when every action lives in the menu.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function HeaderSlot() {
  const [query, setQuery] = useState<string | undefined>('');
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      header={<TextInput name="search" placeholder="Search" value={query} onChange={setQuery} />}
      actionsLabel="Actions"
      headerActions={[
        { label: 'Import', onClick: () => setLast('Import') },
        { label: 'Export', onClick: () => setLast('Export') },
      ]}
    >
      <Card title="Library">
        <Space direction="vertical">
          <Text>Searching for: {query || 'nothing'}</Text>
          <Text tone="muted">Last action: {last}</Text>
        </Space>
      </Card>
    </Page>
  );
}
```

### Footer actions

`footerActions` renders a `PageFooterActions` row after the children. It is
not sticky: it sits below the last card. Cancel and Save here, with Delete on
the leading side.

```tsx
import { Card, Page, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function FooterActions() {
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      footerActions={[
        { label: 'Delete', onClick: () => setLast('Delete'), danger: true, align: 'leading' },
        { label: 'Cancel', onClick: () => setLast('Cancel') },
        { label: 'Save', onClick: () => setLast('Save'), emphasis: true },
      ]}
    >
      <Card title="Details">
        <Text>Last pressed: {last}</Text>
      </Card>
    </Page>
  );
}
```

### Back and actions on mobile

On a phone `back` shows the 46px round back button and `headerActions`
collapses into one "More actions" menu beside it, in a sticky row at the top.
The `header` content, a search field here, leads the page content. On desktop
the same page puts a labelled back button first in the header row, then the
search field, then the actions bar (see [Back](#back)).

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function BackAndActionsOnMobile() {
  const [query, setQuery] = useState<string | undefined>('');
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      back="/library"
      header={<TextInput name="search" placeholder="Search" value={query} onChange={setQuery} />}
      headerActions={[
        { label: 'Edit', onClick: () => setLast('Edit'), primary: true },
        { label: 'Delete', onClick: () => setLast('Delete'), danger: true, separatorBefore: true },
      ]}
    >
      <Card title="Dune">
        <Space direction="vertical">
          <Text>Searching for: {query || 'nothing'}</Text>
          <Text tone="muted">Last action: {last}</Text>
        </Space>
      </Card>
    </Page>
  );
}
```

### Bottom nav

`bottomNav` reserves space under the content so the last card clears the
floating `NavMobile`. Pass it on every page shown under that bar.

```tsx
import { Card, NavMobile, Page, Text } from '@korzun/design/component';
import { Book2Icon, HomeIcon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';

export default function BottomNav() {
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
        </Card>
      </Page>
    </>
  );
}
```

### Minimal

`type="minimal"` drops the page's width, margin, padding, gap and header row,
for a sign-in or splash screen. You lay it out yourself.

```tsx
import { Space, Page, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Minimal() {
  const [name, setName] = useState<string | undefined>('');
  const [signedIn, setSignedIn] = useState(false);
  return (
    <Page type="minimal">
      <Space direction="vertical">
        <TextInput name="username" label="Username" value={name} onChange={setName} />
        <Space>
          <Button type="primary" onClick={() => setSignedIn(true)}>
            Sign in
          </Button>
        </Space>
        {signedIn && <Text tone="muted">Signed in as {name || 'nobody'}</Text>}
      </Space>
    </Page>
  );
}
```

### Document title

`documentTitle` sets the browser tab's title when the page renders and
whenever it changes. It is not restored on unmount, so omit it when the app
manages titles itself. Under a `DocumentTitleProvider` it is the page part of the
app's title scheme.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function DocumentTitle() {
  const [title, setTitle] = useState<string | undefined>('Library');
  return (
    <Page documentTitle={title}>
      <Card title="Tab title">
        <Space direction="vertical">
          <TextInput name="title" label="Title" value={title} onChange={setTitle} />
          <Text tone="muted">Tab title: {title}</Text>
        </Space>
      </Card>
    </Page>
  );
}
```

### Widths

`width` sets how wide the content column may grow: `'default'` is 800px,
`'wide'` 1400px for tables and dashboards, `'full'` has no limit. Below the
limit the column is as wide as the screen allows.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useState } from 'react';

const WIDTHS = [
  { value: 'default', label: 'Default' },
  { value: 'wide', label: 'Wide' },
  { value: 'full', label: 'Full' },
] as const;

export default function Widths() {
  const [width, setWidth] = useState<(typeof WIDTHS)[number]['value']>('wide');
  return (
    <Page width={width}>
      <Card title="Content width">
        <Space direction="vertical" align="start">
          <SegmentedControl label="Width" options={WIDTHS} value={width} onChange={setWidth} />
          <Text tone="muted">Width: {width}</Text>
        </Space>
      </Card>
    </Page>
  );
}
```

### Form

`type="form"` centres a `layout.formWidth` column in the viewport, for a sign-in
or a set-password screen. `header` (a logo) sits above the children, with
`space.xxxxl` between them and `space.xxl` between the children. There is no
actions bar or back button: `headerActions`, `back` and `footerActions` are ignored.

```tsx
import { Card, Heading, Page, Space } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Form() {
  const [email, setEmail] = useState<string | undefined>();
  return (
    <Page type="form" documentTitle="Reset password" header={<Heading level={1}>Acme</Heading>}>
      <Card>
        <Space as="form" direction="vertical" gap="xxl">
          <TextInput
            name="email"
            ariaLabel="Email"
            placeholder="Email"
            value={email}
            onChange={setEmail}
          />
          <Button type="primary" submit>
            Send reset link
          </Button>
        </Space>
      </Card>
      <Button to="/sign-in">Back to sign in</Button>
    </Page>
  );
}
```

### Back

`back` puts a back button at the start of the header row on desktop, and the
round button in the sticky row at the top on a phone. On desktop it is a
`Button` link with a left chevron, labelled "Back" without `backLabel`. It
fits the header row, so a page with `back` starts its content at the same
height as one without.

```tsx
import { Card, Page, Text } from '@korzun/design/component';

export default function Back() {
  return (
    <Page back="/library">
      <Card title="Dune">
        <Text>Frank Herbert, 1965.</Text>
      </Card>
    </Page>
  );
}
```

### Back label

`backLabel` names where `back` goes. On desktop it is the button's label, and
the accessible name is "Back to Library". The back button is the same Button
as the primary action and "More…" beside it, so all three are one height.

```tsx
import { Card, Page, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

export default function BackLabel() {
  const [last, setLast] = useState('nothing yet');
  return (
    <Page
      back="/library"
      backLabel="Library"
      headerActions={[
        { label: 'Edit metadata', onClick: () => setLast('Edit metadata'), primary: true },
        { label: 'Download', onClick: () => setLast('Download') },
        { label: 'Delete', onClick: () => setLast('Delete'), danger: true, separatorBefore: true },
      ]}
    >
      <Card title="Dune">
        <Space direction="vertical">
          <Text>Frank Herbert, 1965.</Text>
          <Text tone="muted">Last action: {last}</Text>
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
| `children` | `ReactNode` |  | The screen's content, usually one `Card` per feature. Direct children get the column gap. |
| `actionsLabel` | `string` | `'More…'` | Label of the desktop overflow trigger, e.g. "Actions" when every action lives in the menu. |
| `back` | `string` |  | Route path for the back control, which shows at every width. On desktop it is a `Button` link, the same size and variant as the actions bar's, with a left chevron and `backLabel`, leading the header row; on mobile it is the round `BackButton` in the sticky row at the top, beside the actions menu. Both navigate to the path with `state: { restoreScroll: true }` (a new history entry); needs a react-router router above the page. Ignored on `form`; `minimal` has no header row, so there it shows on mobile only. |
| `backLabel` | `string` |  | Names where `back` goes ("Library", a series name). On desktop it is the button's visible label, and the accessible name at every width is "Back to {backLabel}". Unset, the desktop label and the accessible name are both "Back". Ignored without `back`. |
| `bottomNav` | `boolean` | `false` | Mobile only: reserves space under the content for a floating `NavMobile`. |
| `documentTitle` | `string` |  | Sets `document.title` when given. Under a [DocumentTitleProvider](./document-title.md) it is the page part of the app's title scheme, and a page without it shows the app name. The title is not restored on unmount. An empty string counts as not given. |
| `footerActions` | [FooterAction](../control/page-footer-actions.md#footeraction)`[]` |  | Buttons in a row after the children (type from `@korzun/design/control`), rendered as a `PageFooterActions` row. Not sticky. |
| `header` | `ReactNode` |  | Content for the header row, leading the desktop actions bar in the same row; ignored on `minimal`. On `form` it sits above the children. See [Header slot](#header-slot). |
| `headerActions` | [PageActionItem](../control/page-actions-menu.md#pageactionitem)`[]` |  | Page-level actions (type from `@korzun/design/control`). On desktop `primary` items are buttons and the rest sit in a "More…" menu; on mobile all of them sit in a floating menu next to the back button. |
| `type` | `'default' \| 'minimal' \| 'form'` | `'default'` | `'minimal'` drops all layout styles (no width, margin, padding or gap) and the header row, for a screen with no chrome such as a sign-in. `'form'` is a centred form column (the `layout.formWidth` token) in the middle of the viewport, with `header` above the children (a logo) and no actions bar or back button: `headerActions`, `back` and `footerActions` are ignored. See [Form](#form). |
| `width` | `'default' \| 'wide' \| 'full'` | `'default'` | The width limit of the content column: `'wide'` suits tables and dashboards, `'full'` has no limit. Ignored on `minimal`. |

### Types

```ts
type PageTypeValue = 'default' | 'minimal' | 'form';
type PageWidthValue = 'default' | 'wide' | 'full';
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.breakpoint.normal` | `@media (min-width: 641px)` | `@media (min-width: 641px)` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.layout.floatingControlTopBase` | `max(1.25rem, calc(env(safe-area-inset-top) + 1.5rem))` | `max(1.25rem, calc(env(safe-area-inset-top) + 1.5rem))` |
| `theme.layout.formWidth` | `400px` | `400px` |
| `theme.layout.navHeightMobile` | `96px` | `96px` |
| `theme.layout.pageWidth` | `800px` | `800px` |
| `theme.layout.pageWidthWide` | `1400px` | `1400px` |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.space.xxxxl` | `1.5rem` | `1.5rem` |
| `theme.space.xxxxxl` | `2rem` | `2rem` |
| `theme.transition.medium` | `0.2s ease-in` | `0.2s ease-in` |
| `theme.zIndex.sticky` | `1000` | `1000` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.15.0** (2026-12-02): **Visible change:** the desktop back button is a `Button` like the actions bar's. Before (0.13.0), `Page back` put the mobile glass circle, shrunk to 36px, at the start of the header row: its glass shadow made it look like it floated over the content, it was taller than the "Edit" and "More…" buttons beside it, and a bare chevron did not say where it went. Now the header row leads with the same default `Button` the actions bar renders (so height, radius, border, background and shadow match), with a left chevron before a label, at its natural width. It is a real `<a href>` link (`Button to` with `state: { restoreScroll: true }`), so a middle-click or Cmd-click opens the destination in a new tab; navigation is otherwise unchanged. The header row keeps its `2.25rem` floor, so content starts at the same height with or without `back`, and the actions trigger stays hard right. Mobile is unchanged: the 46px glass circle in the sticky controls row, with no label. In jsdom the desktop copy is now `getByRole('link', { name: 'Back' })`; the mobile one is still a `button`.
- **0.15.0** (2026-12-02): New `backLabel`, naming where `back` goes ("Library", a series name). On desktop it is the back button's visible label (unset: "Back"); the accessible name at both widths is "Back to {backLabel}" (unset: "Back"). Ignored without `back`.
- **0.13.0** (2026-12-02): **Visible change:** `back` now shows a back button on desktop too. Before, `Page back` showed the button on mobile only; every app that passes `back` now also gets one on desktop, at the start of the header row, before `header` and the actions bar. It is the same glass circle with a left chevron as on mobile, sized to the header row (`2.25rem`, 36px) rather than 46px, so the row is no taller and a page with `back` starts its content at the same height as one without. It keeps its size; `header` and the actions bar share the rest of the row, and the actions trigger stays hard right. Mobile is unchanged: the 46px button in the sticky controls row. Each width hides the other copy with `display: none`, so one "Back" button is in the accessibility tree at a time; in jsdom both are in the DOM, so scope queries with `within(document.querySelector('header'))`. `type="form"` still ignores `back`, and `type="minimal"` (no header row) still shows it on mobile only. Navigation is unchanged (`to` with `state: { restoreScroll: true }`, Enter and Space).
- **0.9.0** (2026-11-30): The default and `wide` column widths now come from the `layout.pageWidth` and `layout.pageWidthWide` tokens (same values by default), so `StickyBar` still lines up with `Page` after an `extend` override.
- **0.9.0** (2026-11-30): New `type="form"`: a `layout.formWidth` column centred both ways in the viewport (`min-height: 100dvh`, side gutter `space.xxl`, a shrinkable grid track so it narrows on a phone), for sign-in and similar screens. `header` is drawn above the children with `space.xxxxl` between them, and the children are `space.xxl` apart. It has no actions bar or back button: `headerActions`, `back` and `footerActions` are ignored. Depth 0 and `documentTitle` apply as on any page. The Sign in recipe uses it instead of its own grid.
- **0.9.0** (2026-11-30): **Breaking** for TypeScript: `PageActionItem` takes `to` (a router path) like a `Menu` link item: a primary item in the bar renders a link Button, an overflow or menu item a menu link. `PageActionItem` is now `MenuActionItem | MenuLinkItem` plus the bar fields, so code that assumed `onClick` is always present on it needs a check.
- **0.8.0** (2026-11-28): New `width` (`'default'` 800px, `'wide'` 1400px, `'full'` no limit); new `PageWidthValue` type export. Under a `DocumentTitleProvider`, `documentTitle` is the page part of the app's title; without one it still sets the tab to exactly that text. An empty `documentTitle` counts as none: the app name under a provider, the tab left alone without one.
- **0.8.0** (2026-11-28): Reserves room under the content while a `StickyBar` inside it is open (an internal context; no new prop).
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): **Visible changes:**
  - Buttons in a Card default to 8px (they were 16px unless `radius="card"` was set), and Buttons in a Dialog body are 8px.
  - Selects directly on a Page get the page look (16px and the card shadow); in a Card or Dialog they stay 8px. This includes Selects in your own boxes on a Page (a `useModalDialog` modal, a `recipe.card.shell` or `recipe.row` box), because depth cannot see hand-drawn boxes: wrap their contents in `Surface`, or pass `surface="card"`.
  - Without a Page, a bare `Card` counts as depth 0: its Buttons go from 16px to 8px, a Card nested in it steps down, and a `CardRow` in it is 8px.
  - A Card nested in a Card or Dialog steps down (8px, then 4px), and so do its Buttons and Selects; `size="small"` keeps its extra 1px.
  - `CardRow` is 16px on a Page and 8px inside a Card (it was always 16px).
  - Buttons and Selects inside a Popover or Menu are 4px.

<!-- /generated:changelog -->
