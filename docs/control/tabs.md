---
title: Tabs
description: An underlined row of tabs that switches a panel, or marks the current page of a set of routes.
category: Navigation
---
# Tabs

<!-- generated:import -->

`import { Tabs, type TabItem, type TabsProps } from '@korzun/design/control'`

<!-- /generated:import -->

`Tabs` draws a row of text tabs with a rule under it and a heavier underline on
the current one, the look of `NavDesktop`'s icon tabs without the icons. It runs
in one of two modes, chosen by whether the items carry `content`.

Use something else for: two or three short options that set a value
(`SegmentedControl`), links between the pages of an app (`NavDesktop`), a choice
inside a form (`RadioGroup`).

## Usage

### Content tabs and route tabs

- With `content` on the items, `Tabs` renders the current item's panel under the
  row (`role="tabpanel"`, labelled by its tab) and only that panel. Tabs
  activate as the arrow keys move focus.
- Without `content`, no panel renders and the tabs only report the choice: use
  them for routes, with the page below rendered by your router. Arrow keys move
  focus only, and Enter or Space activates the focused tab.
- Controlled: `value` is the current tab's `key`; without a change to it the
  current tab does not move. `onChange` receives a `key`, never for a disabled
  tab. A `value` that names a disabled item is still shown (its panel renders and
  its tab is `aria-selected`): disabled stops the user choosing a tab, not your
  app showing one.

For route tabs, take `value` from the location and navigate in `onChange`:

```tsx
const { pathname } = useLocation();
const navigate = useNavigate();
return <Tabs ariaLabel="Browse" items={ROUTES} value={pathname} onChange={navigate} />;
```

It needs the app's router, so it is shown as code.

### Keyboard

Tab enters the row at the current tab, and the next Tab leaves it for the panel
or the page. While focus is in the row the focused tab is the Tab stop (a roving
tabindex), so after moving by arrow in route tabs Shift+Tab leaves the row instead
of landing on the selected tab; once focus is out, the selected tab is the stop
again. The panel is a Tab stop (`tabindex="0"`) only when its content holds
nothing focusable; otherwise Tab goes straight to the content. ArrowRight and ArrowLeft move to the next and previous enabled tab,
wrapping at the ends; Home and End go to the first and last enabled one. Other
keys are not handled, so Escape reaches a surrounding dialog.

### Overflow

The row stays on one line and scrolls sideways when the tabs outgrow it, with no
scrollbar. The focus ring is drawn inside each tab so the scrolling row never
clips it, above the 2px underline rather than over it. On a touch screen each tab is at least 44px tall.

### Badges

An item's `badge` draws the shared red count after its label, `9+` above nine.
The tab's accessible name is its label plus "N new".

### Styling

The root takes `className`.

### Corners

Tabs have no corners, so they do not step with their surroundings. See
[corners](../corners.md).

<!-- generated:examples -->

## Examples

### Basic

Tabs that switch a panel. Give each item `content` and `Tabs` shows the current one's panel under the row. Arrow keys move focus and open the tab as they go; Home and End jump to the ends.

```tsx
import { Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: 'overview', label: 'Overview', content: <Text>A summary of the book.</Text> },
  { key: 'chapters', label: 'Chapters', content: <Text>Twelve chapters, one per month.</Text> },
  { key: 'notes', label: 'Notes', content: <Text>Your highlights and notes.</Text> },
];

export default function Basic() {
  const [tab, setTab] = useState('overview');
  return <Tabs ariaLabel="Book sections" items={ITEMS} value={tab} onChange={setTab} />;
}
```

### Route tabs

Items without `content` mark the current page of a set of routes: the tabs are buttons, no panel is rendered and you show the page yourself. Arrow keys only move focus here; Enter or Space opens the tab. In an app, `onChange` calls `navigate(key)` and `value` comes from the location (see Usage); here a state stands in for the location.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: '/library', label: 'Library' },
  { key: '/shelves', label: 'Shelves' },
  { key: '/series', label: 'Series' },
];

export default function RouteTabs() {
  const [path, setPath] = useState('/library');
  return (
    <Space direction="vertical" align="start">
      <Tabs ariaLabel="Browse" items={ITEMS} value={path} onChange={setPath} />
      <Text tone="muted">Showing the page at {path}</Text>
    </Space>
  );
}
```

### Disabled

An item's `disabled` fades and blocks that tab, and the arrow keys skip it.

```tsx
import { Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

const ITEMS = [
  { key: 'general', label: 'General', content: <Text>General settings.</Text> },
  { key: 'billing', label: 'Billing', content: <Text>Billing settings.</Text>, disabled: true },
  { key: 'members', label: 'Members', content: <Text>Who has access.</Text> },
];

export default function Disabled() {
  const [tab, setTab] = useState('general');
  return <Tabs ariaLabel="Settings" items={ITEMS} value={tab} onChange={setTab} />;
}
```

### Badges

An item's `badge` draws a count after its label, capped at `9+` and left out for 0. A screen reader hears the count with the label ("Requests 3 new"). Choosing a tab here clears its count.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Tabs } from '@korzun/design/control';
import { useState } from 'react';

export default function Badges() {
  const [tab, setTab] = useState('all');
  const [unread, setUnread] = useState({ requests: 3, mentions: 12 });
  const items = [
    { key: 'all', label: 'All' },
    { key: 'requests', label: 'Requests', badge: unread.requests },
    { key: 'mentions', label: 'Mentions', badge: unread.mentions },
  ];
  return (
    <Space direction="vertical" align="start">
      <Tabs
        ariaLabel="Inbox"
        items={items}
        value={tab}
        onChange={(key) => {
          setTab(key);
          if (key === 'requests' || key === 'mentions') setUnread((u) => ({ ...u, [key]: 0 }));
        }}
      />
      <Text tone="muted">Viewing {tab}</Text>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` (required) | `string` |  | The tablist's accessible name (`aria-label`), e.g. what the tabs switch between. Not rendered visibly. |
| `className` | `string` |  | Extra class on the root, added last. |
| `items` (required) | [TabItem](#tabitem)`[]` |  | The tabs, in order. |
| `onChange` (required) | `(key: string) => void` |  | Receives the chosen tab's `key`. Not called for a disabled tab. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root element. |
| `value` (required) | `string` |  | The `key` of the current tab. |

### TabItem

One tab of a `Tabs`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `badge` | `number` |  | A count drawn beside the label, capped at `9+`. Nothing is drawn for 0; a screen reader hears "3 new". |
| `content` | `ReactNode` |  | The panel shown while this tab is current. If any item has it, `Tabs` renders the panel and activates on arrow keys; without it on every item, the tabs are route links you render the page for yourself. |
| `disabled` | `boolean` |  | Fades and blocks the tab, and the arrow keys skip it. A `value` that names it still shows its panel: disabled stops the user choosing it, not the app showing it. |
| `key` (required) | `string` |  | Identifies the tab: `value` holds it, and `onChange` receives it. Unique among the items. |
| `label` (required) | `ReactNode` |  | The tab's visible text, and its accessible name together with a badge. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.page` | `#F6F6F9` | `#242527` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.radius.pill` | `999px` | `999px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): New `Tabs` (control): an underlined, sideways-scrolling tab row from `items` (`key`, `label`, optional `badge`, `disabled`, `content`), with `value`, `onChange` and `ariaLabel`. With `content` it renders the current panel and activates on arrow keys; without it (route tabs) arrows only move focus and Enter or Space activates, and the focused tab is the Tab stop while focus is in the row. A `value` naming a disabled item still shows its panel and marks it selected. The panel is a Tab stop only when its content holds nothing focusable (a hidden, `inert`, `display: none` or disabled element does not count). A tab that was focused when it was disabled or removed does not become the Tab stop again when it returns. The focus ring sits above the 2px underline instead of covering it. New `TabItem` type export.

<!-- /generated:changelog -->
