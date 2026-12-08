---
title: NavDesktop
description: The top navigation bar: a centred row of icon tabs for an app, or a site header with a brand, text links and a trailing slot.
category: Navigation
---
# NavDesktop

<!-- generated:import -->

```ts
import {
  NAV_DESKTOP_MOBILE_HEIGHT,
  NavDesktop,
  type NavDesktopProps,
  type NavItem,
} from '@korzun/design/component';
```

<!-- /generated:import -->

The top navigation bar: a centred row of icon tabs for an app, or a site
header with a brand, text links and a trailing slot. The default
`variant="tabs"` is a centred row of icon + label links on the page
background, the active one underlined. By default it is hidden below the
mobile breakpoint (`max-width: 640px`), so render it alongside `NavMobile`
and let CSS pick. Each item is a react-router `<Link>`, so it **must render
inside a router**.

Use something else for: mobile navigation (`NavMobile`), in-page tabs or a
mode switch (`SegmentedControl`), page-level actions (`Page` `headerActions`).

## Usage

### Items

Each item is a `NavItem`, shared with `NavMobile`; its fields are in the
generated tables below. `active` is yours to compute from the route, in one
place, and both navs take the same items:

```tsx
const { pathname } = useLocation();
const items: NavItem[] = [
  { to: '/library', label: 'Library', Icon: Book2Icon, active: pathname.startsWith('/library') },
  { to: '/upload', label: 'Upload', Icon: UploadIcon, active: pathname === '/upload', badge: pendingFixes },
];

// In the layout route, above <Outlet />.
<NavDesktop items={items} />
<NavMobile main={{ items, collapsed: { ...items[0], Icon: Book2Icon } }} settings={…} expanded="main" />
<Outlet />
```

### Variants and slots

- `variant="tabs"` (the default): centred tabs, icons and labels, the active
  one underlined, on `bg.page`. `brand` and `end` sit at the far left and
  right, and the tabs stay centred between them.
- `variant="links"`: a site header. `brand` leads, the text links follow it
  in `text.secondary` with the current one in `brand.default` and no
  underline, and `end` (a theme switch, an account menu) trails, on
  `bg.card` with a bottom rule. The content sits in a 1200px column. See
  [Links](#links).
- `mobile="scroll"` keeps the bar on phones as a sticky header: `brand` and
  `end` on a 44px first row, the links on a 44px second row that scrolls
  sideways, each link at least 44px square. Its height is exported as
  `NAV_DESKTOP_MOBILE_HEIGHT`; offset anchor targets by it
  (`scroll-margin-top`) so the header does not cover them.
- The `<nav>` is labelled `ariaLabel` ("Main" unless set). Name it after
  what it lists ("Site") when a page has more than one.

### Styling

No `className`.

### Behaviour to know

- On a wide screen it is **not** fixed or sticky; it is a normal `<header>` in
  flow at the top of the document, so render it before your routes' content.
- An item without `Icon` shows its label alone.
- `active: true` sets `aria-current="page"`; `active: 'section'` sets
  `aria-current="true"`, for a page inside the item's section. Both are drawn
  as current.
- A count above `badgeMax` (9 unless set) reads `9+`. Screen readers hear the
  label, then `badgeLabel` ("12 new" for a count, "New" for a dot, unless set);
  the visible count is left out of the link's name.

## Do / don't

- Do render both `NavDesktop` and `NavMobile`; each hides itself at the other's
  breakpoint.
- Do derive `active` from the current route in one place and share the items.
- Don't pass an element as `Icon` (`Icon: <HomeIcon />`); pass the component.
- Don't use `mobile="scroll"` alongside `NavMobile`; pick one phone navigation.
- Don't render it outside a react-router `Router`.

<!-- generated:examples -->

## Examples

### Basic

Icon and label links in a centred row, the active one underlined. `active` is
yours to compute from the route; here Library is the current page.

```tsx
import { NavDesktop, type NavItem } from '@korzun/design/component';
import { Book2Icon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';

const items: NavItem[] = [
  { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
  { to: '/upload', label: 'Upload', Icon: UploadIcon, active: false },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false },
];

export default function Basic() {
  return <NavDesktop items={items} />;
}
```

### Badges

A positive `badge` number draws a red count on the icon's corner and `0` draws
nothing, so a count can be passed as it is. Above `badgeMax` (9 unless set)
it reads `9+`. `'dot'` draws a red dot. Screen readers hear the label,
then `badgeLabel`: "Inbox 12 new" by default, "Upload 3 pending fixes"
here. Without an `Icon` the badge follows the label.

```tsx
import { Space, NavDesktop, type NavItem } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { Book2Icon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function Badges() {
  const [pending, setPending] = useState(3);
  const items: NavItem[] = [
    { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
    {
      to: '/upload',
      label: 'Upload',
      Icon: UploadIcon,
      active: false,
      badge: pending,
      badgeLabel: `${pending} pending fixes`,
    },
    { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false, badge: 'dot' },
    { to: '/inbox', label: 'Inbox', active: false, badge: 12 },
  ];
  return (
    <Space direction="vertical">
      <NavDesktop items={items} />
      <Space>
        <Button onClick={() => setPending((n) => n + 1)}>Add a fix</Button>
        <Button onClick={() => setPending((n) => n + 5)}>Add five</Button>
        <Button onClick={() => setPending(0)}>Clear fixes</Button>
      </Space>
    </Space>
  );
}
```

### Links

`variant="links"` is a site header: `brand` on the leading side, text links
after it with the current one in brand colour, and `end` on the trailing
side. Items need no `Icon`. `active: 'section'` marks a page inside a
section (`aria-current="true"`), drawn like the page itself. With
`mobile="scroll"` the bar stays on phones as a sticky header whose links
scroll sideways.

```tsx
import { NavDesktop, Text, type NavItem } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useThemeSetting } from '@korzun/design/theme';

const items: NavItem[] = [
  { to: '/', label: 'Components', active: false },
  { to: '/guides', label: 'Guides', active: 'section' },
  { to: '/tokens', label: 'Tokens', active: false },
  { to: '/changelog', label: 'Changelog', active: false },
];

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
] as const;

export default function Links() {
  const [setting, setSetting] = useThemeSetting();
  return (
    <NavDesktop
      variant="links"
      mobile="scroll"
      ariaLabel="Site"
      brand={<Text weight="semibold">Handbook</Text>}
      end={
        <SegmentedControl label="Theme" value={setting} options={THEMES} onChange={setSetting} />
      }
      items={items}
    />
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `'Main'` | The `<nav>` landmark's accessible name. |
| `brand` | `ReactNode` |  | A logo or name on the leading side, such as a link home. |
| `end` | `ReactNode` |  | Content on the trailing side, such as a theme switch or an account menu. |
| `items` (required) | [NavItem](#navitem)`[]` |  | Destinations, rendered in order and keyed by `to`, so each `to` must be unique. |
| `mobile` | `'hide' \| 'scroll'` | `'hide'` | Below the mobile breakpoint: `'hide'` hides the bar (pair it with `NavMobile`); `'scroll'` keeps it as a sticky header, brand and end on the first row and the links on a second that scrolls sideways, `NAV_DESKTOP_MOBILE_HEIGHT` tall. |
| `variant` | `'tabs' \| 'links'` | `'tabs'` | `'tabs'`: centred icon and label tabs on `bg.page`, the active one underlined. `'links'`: a site header, text links left-aligned after `brand` on `bg.card` with a rule under it, the active one in brand colour. |

### NavItem

A single navigation destination, shared by the desktop and mobile layouts.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `active` (required) | `boolean \| 'section'` |  | You compute this, for example from `useLocation().pathname`: the nav does not match routes. `true` is the current page (`aria-current="page"`); `'section'` is a page inside this item's section (`aria-current="true"`). Both are drawn as current. |
| `badge` | `number \| 'dot'` |  | A positive number draws a red count (on the icon's corner, or after the label without an icon) and `0` draws nothing. `'dot'` draws a red dot for "active, nothing to decide yet". |
| `badgeLabel` | `string` |  | What screen readers hear for the badge, read after the label. Defaults to `` `${badge} new` `` for a count and `'New'` for a dot. |
| `badgeMax` | `number` |  | The largest count shown as it is; above it the badge reads `9+` (for the default 9). Anything but a positive integer (`0`, a negative or a fraction) falls back to 9. |
| `Icon` | `(props: IconProps) => ReactElement` |  | An icon component (`HomeIcon`), not an element. Drawn at 14×14 in a tab and 18×18 in a `NavMobile` circle. Without one the item shows its label alone. |
| `label` (required) | `string` |  | Visible text. |
| `to` (required) | `string` |  | Route path passed to react-router `<Link to>`. Must be unique within a list, as it is the key. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.breakpoint.mobile` | `@media (max-width: 640px)` | `@media (max-width: 640px)` |
| `theme.color.bg.card` | `#FCFCFC` | `#1A1B1E` |
| `theme.color.bg.page` | `#F6F6F9` | `#242527` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.secondary` | `#5A6375` | `#C8CBD2` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.radius.pill` | `999px` | `999px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.lg` | `0.625rem` | `0.625rem` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |
| `theme.space.xxxxl` | `1.5rem` | `1.5rem` |
| `theme.space.xxxxxl` | `2rem` | `2rem` |
| `theme.zIndex.header` | `10` | `10` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): **Breaking** for TypeScript: `NavItem.Icon` is optional, so code that renders `<item.Icon />` from a `NavItem` no longer compiles without a check. Without one, NavDesktop shows the label alone and a NavMobile tab shows its label in the pill.
- **0.8.0** (2026-11-28): **Breaking** for TypeScript: `NavItem.active` widens to `boolean | 'section'`, so code that reads it as a `boolean` needs a check. `'section'` sets `aria-current="true"` (a page inside that section) and is drawn as current; `true` still sets `aria-current="page"`.
- **0.8.0** (2026-11-28): A badge count above the new `badgeMax` (default 9) now shows as `9+`; before, every count was shown in full. A `badgeMax` that is not a positive integer (`0`, a negative, a fraction) counts as 9.
- **0.8.0** (2026-11-28): Badges now have accessible text: the new `badgeLabel` (default "`n` new" for a count, "New" for a dot) is read after the label, and the link's name leaves out the visible count. Before, a screen reader heard the bare number run into the label. On an item with no icon the badge sits after the label. NavMobile's minimised "Show navigation" button carries the same words ("Show navigation, 4 new").
- **0.8.0** (2026-11-28): New `variant`: `'tabs'` (default) is the 0.7.0 look; `'links'` is a site header with left-aligned text links, the current one in brand colour with no underline, on `bg.card` with a bottom rule.
- **0.8.0** (2026-11-28): New `brand` and `end` slots (a logo or name before the links; a theme switch or account menu after them), `ariaLabel` (default "Main"; the `<nav>` was unnamed before) and `mobile`: `'hide'` (default) is the 0.7.0 behaviour, `'scroll'` keeps the bar on phones as a sticky header with the links on a second row that scrolls sideways. New `NAV_DESKTOP_MOBILE_HEIGHT` export, that header's height, for anchor offsets. The root now carries `data-testid="nav-desktop"`.
- **0.8.0** (2026-11-28): Links show the theme's focus ring (`border.focus`) on keyboard focus, 3px clear of the link; before, they had only the browser's default outline. With `mobile="scroll"` the ring is inset so the scrolling row cannot clip it.

<!-- /generated:changelog -->
