---
title: Button
description: A clickable action with a visual variant, optional icons, and a loading state.
category: Inputs
---
# Button

<!-- generated:import -->

```ts
import {
  Button,
  type ButtonProps,
  type ButtonRadiusValue,
  type ButtonTypeValue,
} from '@korzun/design/control';
```

<!-- /generated:import -->

A clickable action with a visual variant, optional icons, and a loading state.
Renders a native `<button type="button">`, so it never submits a form it
sits in, unless `submit` is set, in which case it renders a
`<button type="submit">`, or `to` or `href` is set, in which case it renders
a link drawn as a button. Enter and Space activate it once and stop there, so a
clickable `Card` or `CardRow` around it does not fire too; Enter is
preventDefaulted, so focus that `onClick` moves (a menu's first item) gets no
stray activation. While `disabled` or `loading` it is `aria-disabled`, not
natively disabled, so a focused button keeps focus. Like any `<button>`, it is
as wide as its label even directly in block flow (a link Button still
stretches there). Don't put a Button inside a `<button>` or an `<a>`: nested
interactive elements are invalid HTML.

Use something else for: navigating back (`BackButton`), page-level actions in
the header (`PageActionsBar`, `PageActionsMenu`), sticky footer actions
(`PageFooterActions`), picking one of several options (`SegmentedControl`).

Every button but `link` is 32px tall: it pins its own line-height, so a
parent's (a Modal's 1.3) does not stretch it, and an icon-only button matches
a text one. Keyboard focus (`:focus-visible`) on `text` and `link` draws a solid
`border.focus` ring, since they have no border or fill of their own.

## Usage

### Choosing a variant

- `primary`: the one main action of a card, modal, or page (Save, Confirm).
- `default`: secondary actions; bordered.
- `text`: Cancel in a modal footer.
- `link`: inline row actions (Remove, Load more). It has no padding, so `radius`
  doesn't matter for it.
- `dashed`: an "add a row" affordance (as in `FieldList`).
- Add `danger` for destructive actions (Delete, Log out), on `primary` in a
  confirm or on `default` otherwise.
- Add `warning` for a button that reports a state rather than acting: on
  `default`, yellow text and border; on `primary`, a solid
  yellow fill with dark text; such as "Revoked" opening what that
  means. With `danger`, `danger` wins. Page actions take it too, on primary items.
- To show an action is done (Copy turning into Copied!), change the label and
  add a `CheckFilledIcon` prefix; there is no green button.

### Corners

The radius follows where the button sits (16px on a page, 8px in a `Card` or
`Modal`, 4px in a `Popover` or nested Card), so pass no `radius`; see
[corners](../corners.md). Pass it only to override.

### Submitting a form

`submit` renders a native submit button and `onClick` is then ignored: handle
the form's `action` or `onSubmit`. For a button outside its form (a `Card`
footer), pass the form's id as `form`. While the form action is pending the
button shows its spinner by itself.

### Buttons that navigate

Pass `to` to go to a route: it renders a react-router `<Link>`, so it needs a
router above it. Pass `href` for a URL outside the app (a file, another site):
a plain `<a>`, no router needed. Add `external` to open an `href` in a new tab
(`target="_blank"`, `rel="noopener noreferrer"`). `to`, `href` and `submit`
exclude each other.

With `to`, `state` is router state for the destination, read there with
`useLocation().state`. A back link passes `state={{ restoreScroll: true }}`,
as `Page`'s desktop back button does. Prefer it to navigating in `onClick`:
the button stays a real `<a href>`, so a middle-click or Cmd-click still opens
the path in a new tab (without the state).

A link is a real link: Enter follows it, Space does not (the button's Enter and
Space handling is not applied), and `ref` is the `<a>`. `onClick` still runs on
click. While `disabled` or `loading` it renders an `<a>` with no `href`, with
`aria-disabled="true"` and `tabIndex` `-1`: nothing to follow, and clicks do
nothing.

## Do / don't

- Don't set `radius` to match the surface; it follows depth. Pass it only to
  override.
- Do give repeated row actions a distinguishing `ariaLabel` ("Remove Kindle").
- Don't pass `type="submit"`: it is not a valid variant. Use `submit`.
- Don't pass `onClick` to a submit button and expect it to run.
- Don't pass an element to `prefix`/`suffix` (`prefix={<SearchIcon />}`); pass
  the component.
- Don't wrap Button in a `<button>` or `<a>`: it is already interactive. To
  navigate, pass `to` or `href`.
- Don't use `to` outside a router; use `href` there.

<!-- generated:examples -->

## Examples

### Basic

One `primary` action for the main step and a `default` button beside it.
`onClick` takes no arguments: the button passes no event.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [saves, setSaves] = useState(0);
  return (
    <Space direction="vertical" align="start">
      <Space>
        <Button onClick={() => setSaves(0)}>Reset</Button>
        <Button type="primary" onClick={() => setSaves((n) => n + 1)}>
          Save
        </Button>
      </Space>
      <Text tone="muted">Saves: {saves}</Text>
    </Space>
  );
}
```

### Variants

`type` picks the look, not the HTML attribute. `primary` is the one main action,
`default` a secondary one, `text` a Cancel in a modal footer, `link` an inline
row action, and `dashed` an "add a row" affordance. The second row adds
`danger`, on `default` and on `primary`.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Variants() {
  const [pressed, setPressed] = useState('nothing yet');
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button type="primary" onClick={() => setPressed('Primary')}>
          Primary
        </Button>
        <Button onClick={() => setPressed('Default')}>Default</Button>
        <Button type="text" onClick={() => setPressed('Text')}>
          Text
        </Button>
        <Button type="link" onClick={() => setPressed('Link')}>
          Link
        </Button>
        <Button type="dashed" onClick={() => setPressed('Dashed')}>
          Dashed
        </Button>
      </Space>
      <Space wrap>
        <Button danger onClick={() => setPressed('Danger')}>
          Danger
        </Button>
        <Button type="primary" danger onClick={() => setPressed('Primary danger')}>
          Primary danger
        </Button>
      </Space>
      <Text tone="muted">Pressed: {pressed}</Text>
    </Space>
  );
}
```

### Danger

Add `danger` to a destructive action: on `primary` when it confirms the
deletion, on `default` otherwise.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Danger() {
  const [pressed, setPressed] = useState('nothing yet');
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button danger onClick={() => setPressed('Log out')}>
          Log out
        </Button>
        <Button type="primary" danger onClick={() => setPressed('Delete book')}>
          Delete book
        </Button>
      </Space>
      <Text tone="muted">Pressed: {pressed}</Text>
    </Space>
  );
}
```

### Icons

`prefix` and `suffix` take an icon component (`prefix={SearchIcon}`), not an
element. An icon-only button needs an `ariaLabel` so it has an accessible name.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { ChevronRightIcon, SearchIcon, SettingsIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function Icons() {
  const [pressed, setPressed] = useState('nothing yet');
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button prefix={SearchIcon} onClick={() => setPressed('Search')}>
          Search
        </Button>
        <Button type="primary" suffix={ChevronRightIcon} onClick={() => setPressed('Next')}>
          Next
        </Button>
        <Button prefix={SettingsIcon} ariaLabel="Settings" onClick={() => setPressed('Settings')} />
      </Space>
      <Text tone="muted">Pressed: {pressed}</Text>
    </Space>
  );
}
```

### Loading

`loading` swaps the icons for a spinner, softens the colour and blocks clicks;
the button leaves the tab order until it finishes. Every type has a loading
look, `danger` included. Press Upload to watch one go through it.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function Loading() {
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState(0);
  const upload = () => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      setUploads((n) => n + 1);
    }, 1500);
  };
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button type="primary" loading>
          Primary
        </Button>
        <Button loading>Default</Button>
        <Button type="dashed" loading>
          Dashed
        </Button>
        <Button type="text" loading>
          Text
        </Button>
        <Button type="link" loading>
          Link
        </Button>
      </Space>
      <Space wrap>
        <Button danger loading>
          Danger
        </Button>
        <Button type="primary" danger loading>
          Primary danger
        </Button>
      </Space>
      <Space wrap>
        <Button type="primary" prefix={UploadIcon} loading={uploading} onClick={upload}>
          {uploading ? 'Uploading' : 'Upload'}
        </Button>
        <Text tone="muted">Uploaded {uploads} times</Text>
      </Space>
    </Space>
  );
}
```

### Disabled

`disabled` greys the button out, shows a not-allowed cursor, blocks clicks and
takes it out of the tab order. Every type has a disabled look, `danger`
included. The switch enables Save.

```tsx
import { Space } from '@korzun/design/component';
import { Button, Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function Disabled() {
  const [changed, setChanged] = useState(false);
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button type="primary" disabled>
          Primary
        </Button>
        <Button disabled>Default</Button>
        <Button type="dashed" disabled>
          Dashed
        </Button>
        <Button type="text" disabled>
          Text
        </Button>
        <Button type="link" disabled>
          Link
        </Button>
      </Space>
      <Space wrap>
        <Button danger disabled>
          Danger
        </Button>
        <Button type="primary" danger disabled>
          Primary danger
        </Button>
      </Space>
      <Space wrap>
        <Switch name="changed" label="Has changes" checked={changed} onChange={setChanged} />
        <Button type="primary" disabled={!changed} onClick={() => setChanged(false)}>
          Save
        </Button>
      </Space>
    </Space>
  );
}
```

### Submit button in a card footer

`submit` renders a native submit button; `form` points it at a form elsewhere
in the card. `onClick` is ignored on a submit button, so handle the form's
`action`. Inside a Card the corners step down by themselves: no `radius` prop.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function SubmitInCard() {
  const [name, setName] = useState<string | undefined>('Ada');
  const [saved, setSaved] = useState<string | null>(null);
  return (
    <Card
      title="Profile"
      footer={
        <Button type="primary" submit form="profile-form">
          Save
        </Button>
      }
    >
      <form id="profile-form" action={(data) => setSaved(String(data.get('name') ?? ''))}>
        <Space direction="vertical">
          <TextInput name="name" label="Name" value={name} onChange={setName} />
          {saved !== null && <Text tone="success">Saved as {saved}</Text>}
        </Space>
      </form>
    </Card>
  );
}
```

### Confirm dialog footer

A `text` Cancel beside a `primary danger` action. `loading` shows the spinner
and blocks a second click while the deletion runs; `canDismiss={!deleting}`
keeps the dialog open until it finishes. Inside a Modal the corners step down
by themselves: no `radius` prop.

```tsx
import { Space } from '@korzun/design/component';
import { Button, Modal } from '@korzun/design/control';
import { useState } from 'react';

export default function DialogFooter() {
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const close = () => {
    setDeleting(false);
    setOpen(false);
  };
  const confirm = () => {
    setDeleting(true);
    setTimeout(close, 1000);
  };
  return (
    <Space direction="vertical" align="start">
      <Button danger onClick={() => setOpen(true)}>
        Delete book
      </Button>
      <Modal
        open={open}
        onClose={close}
        canDismiss={!deleting}
        title="Delete this book?"
        footer={
          <>
            <Button type="text" disabled={deleting} onClick={close}>
              Cancel
            </Button>
            <Button type="primary" danger loading={deleting} onClick={confirm}>
              Delete
            </Button>
          </>
        }
      >
        It is removed from every device. This cannot be undone.
      </Modal>
    </Space>
  );
}
```

### Links

`to` renders a router link and `href` a plain anchor, both drawn as a button.
`external` opens an `href` in a new tab. A link keeps native keyboard
behaviour (Enter follows it); `disabled` or `loading` leaves it with no
destination and `aria-disabled`. A Ctrl, Cmd, Shift or middle click is left to
the browser (a new tab), and `onClick` still runs. The gallery links point at
the page you are on, so they go nowhere.

```tsx
import { Space } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

export default function Links() {
  return (
    <Space wrap>
      <Button to="" type="primary">
        Library
      </Button>
      <Button href="https://github.com/Korzun/korzun-design" external>
        Source
      </Button>
      <Button to="" disabled>
        Disabled
      </Button>
      <Button to="" loading>
        Loading
      </Button>
    </Space>
  );
}
```

### Warning

`warning` gives a `default` button yellow text and border (a `primary` one a solid yellow fill), for a button that
reports a state and opens more on it, such as an assistant's "Revoked" in the
page header, where the live one had Revoke. It is not for actions.

```tsx
import { Space } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Warning() {
  const [opened, setOpened] = useState(false);
  return (
    <Space>
      <Button warning onClick={() => setOpened(!opened)}>
        Revoked
      </Button>
      {opened && <span>Its access was revoked.</span>}
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

Three forms: an action (the default, or `submit`), a router link (`to`) or a plain anchor (`href`, with `external`). `to`, `href` and `submit` exclude each other.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The label. |
| `ariaControls` | `string` |  | For a disclosure button: the id of the element it controls. |
| `ariaDescribedBy` | `string` |  | Ids of the elements that describe the button (a hint, an error message), space-separated, as `aria-describedby`. Rendered in every mode. |
| `ariaExpanded` | `boolean` |  | For a disclosure button: whether the element it controls is expanded. |
| `ariaHasPopup` | `'menu' \| 'listbox' \| 'dialog' \| boolean` |  | Announces that the button opens a popup of this kind (`'menu'` for a menu trigger). Rendered in both modes. |
| `ariaLabel` | `string` |  | Accessible name when the visible children are not distinguishing enough on their own — several "Remove" buttons in a list, each belonging to a different row. |
| `ariaPressed` | `boolean` |  | For a toggle button: whether it is on. Unset, the button is not a toggle and exposes no pressed state. |
| `className` | `string` |  | Extra class; win specificity with `'&&'` in your sheet, never `!important`. |
| `danger` | `boolean` | `false` | Red treatment for destructive actions, on `default` or `primary`. |
| `disabled` | `boolean` | `false` | Greys the button out and blocks activation. It stays `aria-disabled` and leaves the tab order (`tabIndex` `-1`) rather than natively disabled, so a focused button keeps focus; see the disabled guide. |
| `external` | `boolean` | `false` | With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). |
| `form` | `never` |  |  |
| `href` | `string` |  | Render a plain `<a href>` looking like a button, for a URL outside the app's router (a file, another site). Works without a router. |
| `loading` | `boolean` | `false` | Shows a spinner in place of the icons and blocks clicks. |
| `onClick` | `() => void` | `() => {}` | Click and Enter/Space handler. **Ignored when `submit` is set**; the form submits instead. Receives no event. Not called while `disabled` or `loading`. |
| `prefix` | `ComponentType<IconProps>` |  | Icon component shown before the label (`prefix={SearchIcon}`), not an element. |
| `radius` | `'background' \| 'card' \| 'inset' \| 'modal'` |  | Unset, it follows surface depth: 16px on a page or outside any surface, 8px in a Card or Modal, 4px in a Popover or nested Card. Set, it names the surface the button sits on, which sets its corner radius. Pass it only to override; see [corners](../corners.md). |
| `ref` | `Ref<HTMLElement>` |  | Ref to the root element (the `<button>` in action and submit modes, or the `<a>` of a link), e.g. to `.focus()` it. A plain prop; no `forwardRef`. |
| `state` | `unknown` |  | With `to`: router state for the destination, passed to react-router's `Link` and read there with `useLocation().state` (`{ restoreScroll: true }` from a back link). It is still a real `<a href>`, so a modified click opens the path in a new tab, without state. |
| `submit` | `boolean` | `false` | Render a native `<button type="submit">`. Also shows the spinner while the enclosing form action is pending (`useFormStatus`). `onClick` is then ignored. |
| `suffix` | `ComponentType<IconProps>` |  | Icon component shown after the label (`suffix={ChevronRightIcon}`), not an element. |
| `tabIndex` | `number` | `0` | In action mode the button gets `tabIndex={0}` by default; an explicit value wins, except it is forced to `-1` while `disabled` or `loading`. Submit and link modes pass it through to the native element, which is focusable anyway (a disabled or loading link gets `-1`). |
| `title` | `string` |  | Native tooltip; passed through. |
| `to` | `string` |  | Render a react-router `<Link>` to this path, looking like a button. Needs a router above it. `onClick` still runs on click, and also on a modified click (Ctrl, Cmd, Shift, Alt or a non-primary button), which is otherwise left entirely to the browser, as with react-router's `Link`. While `disabled` or `loading` it renders an `<a>` with no `href` and `aria-disabled`. |
| `type` | `'default' \| 'primary' \| 'text' \| 'link' \| 'dashed'` | `'default'` | **Visual variant**, not the HTML `type`. Use `submit` for a submit button. |
| `warning` | `boolean` | `false` | Marks a button that reports a state, as `danger` marks a destructive one: on `default`, `text.warning` text and a `color.warning` border on the usual fill; on `primary`, a solid `color.warning` fill with `text.onWarning`. For a button that reports a state the user should know about and opens more on it, such as "Revoked". Not for an action; with `danger`, `danger` wins. |

### Types

```ts
type ButtonRadiusValue = 'background' | 'card' | 'inset' | 'modal';
type ButtonTypeValue = 'default' | 'primary' | 'text' | 'link' | 'dashed';
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.bg.hover` | `rgba(0, 0, 0, 0.07)` | `rgba(255, 255, 255, 0.12)` |
| `theme.color.bg.input` | `#FFFFFF` | `#1A1B1E` |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.border.loading` | `#e6e6e6` | `#34353A` |
| `theme.color.brand.active` | `#0758d9` | `#91CAFF` |
| `theme.color.brand.default` | `#1777FF` | `#3696fe` |
| `theme.color.brand.hover` | `#3696fe` | `#87BAFF` |
| `theme.color.brand.linkHover` | `#87BAFF` | `#91CAFF` |
| `theme.color.brand.loading` | `#73A6FF` | `#3E5A8A` |
| `theme.color.brand.loadingActive` | `#6893e7` | `#33507F` |
| `theme.color.brand.loadingHover` | `#87BAFF` | `#1D4ED8` |
| `theme.color.brand.outline` | `#91CAFF` | `rgba(54, 150, 254, 0.45)` |
| `theme.color.danger.active` | `#D9373e` | `#D9373e` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.danger.hover` | `#ff7874` | `#FF8E8E` |
| `theme.color.danger.light` | `#fff1f0` | `rgba(255, 77, 79, 0.18)` |
| `theme.color.danger.loading` | `#FF8E8E` | `#FF8E8E` |
| `theme.color.danger.loadingActive` | `#e98182` | `#D9373e` |
| `theme.color.danger.loadingHover` | `#FFA8A6` | `#e98182` |
| `theme.color.danger.outline` | `rgba(255, 120, 116, 0.5)` | `rgba(255, 120, 116, 0.5)` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.color.text.onPrimary` | `#FFFFFF` | `#FFFFFF` |
| `theme.color.text.onWarning` | `#1C1917` | `#1C1917` |
| `theme.color.text.primary` | `#111` | `#F5F5F7` |
| `theme.color.text.warning` | `#A16207` | `#FDE047` |
| `theme.color.warning` | `#ca8a04` | `#EAB308` |
| `theme.fontFamily.body` | `system-ui, sans-serif` | `system-ui, sans-serif` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.spinner` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.shadow.brandStack` | `0px 2px 0px rgba(23, 119, 255, 0.2)` | `0px 2px 0px rgba(0, 0, 0, 0.4)` |
| `theme.shadow.cardStack` | `0px 2px 0px rgba(217, 217, 217, 0.2)` | `0px 2px 0px rgba(0, 0, 0, 0.4)` |
| `theme.shadow.dangerStack` | `0px 2px 0px rgba(255, 77, 79, 0.1)` | `0px 2px 0px rgba(0, 0, 0, 0.4)` |
| `theme.shadow.warningStack` | `0px 2px 0px rgba(202, 138, 4, 0.1)` | `0px 2px 0px rgba(0, 0, 0, 0.4)` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xxl` | `1rem` | `1rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.20.0** (2026-12-06): `warning` now works like `danger`. On `default` it keeps the usual fill, no longer the warning chip's tint, with a solid `color.warning` border, a new `color.text.warning` label (`#A16207` in light, 4.9:1 on white, a shade darker than the border), and a new `shadow.warningStack` (the warning colour at 10% in light, as `dangerStack` is red). On `primary` it is a solid `color.warning` fill with dark text, from the new `color.text.onWarning` token. A theme passed to `ThemeProvider` in full now needs the three new tokens.
- **0.19.0** (2026-12-06): New `warning` on `Button` (`default` type): the warning chip's yellow (its tint, border and text), for a button that reports a state rather than acting and opens more on it, such as "Revoked". With `danger`, `danger` wins. `PageActionItem` takes `warning` too, which `PageActionsBar` passes to a primary item's Button; menus ignore it, so on a phone, where every page action is in the menu, the item shows as plain text. New gallery example, "Warning".
- **0.15.0** (2026-12-02): New `state` on the link form (`to`): router state passed to react-router's `Link`, read at the destination with `useLocation().state`. TypeScript rejects it with `href`, `submit` or an action button.
- **0.9.0** (2026-11-30): **Breaking:** action mode (no `submit`, `to` or `href`) renders a native `<button type="button">` instead of a `<div role="button">`, with the native-chrome reset `submit` mode already used, so it looks the same in a `Space`, a footer or any flex or grid container. Placed directly in block flow (a Card body, a plain `<div>`) it is now as wide as its label, like a `submit` Button, where the div stretched to the container width; give it a width through `className` if you relied on that. `getByRole('button')` is unaffected, but CSS or tests that select `div[role="button"]` or expect a `DIV` break. It never submits a form it sits in. Disabled or loading it stays focusable with `aria-disabled` and `tabIndex` `-1`, not native `disabled`. Enter and Space still activate it once and stop there, so a clickable `Card` or `CardRow` around it does not fire; Enter is still preventDefaulted, and Space now activates natively on key up. Don't nest a Button in a `<button>` or an `<a>` (invalid HTML). No prop changes.
- **0.9.0** (2026-11-30): New `ariaDescribedBy` (ids, as `aria-describedby`), rendered in every mode: action, submit, `to` and `href` links, inert links included.
- **0.8.0** (2026-11-28): New `to` (a react-router `Link`, needs a router) and `href` (a plain `<a>`, with `external` for a new tab): the button's look as a link. A link keeps native keyboard behaviour; `disabled` or `loading` drops its destination and sets `aria-disabled`. **Breaking** for TypeScript: `ButtonProps` is now a union (`to`, `href` and `submit` are mutually exclusive), so `interface X extends ButtonProps` no longer compiles; use a type alias or `Omit` on a member.
- **0.8.0** (2026-11-28): A link `Button` left to the browser on a modified click: Ctrl, Cmd, Shift, Alt or a non-primary button neither calls `stopPropagation` nor `preventDefault` (`onClick` still runs), so open-in-new-tab works and document-level listeners see the click. Link variants also type `form?: never`.
- **0.8.0** (2026-11-28): The disabled rule is now one rule (see the disabled guide): fields use native `disabled`; actions are `aria-disabled` with `tabIndex` `-1`, so a focused action keeps focus while it turns disabled or loading. A `submit` Button (so `ConfirmModal`'s Confirm in form mode) was a natively disabled `<button>`; it is now `aria-disabled`, off the tab order and blocks its own click, so Enter in a form field still never submits through it. A disabled `FileDrop` leaves the tab order.
- **0.8.0** (2026-11-28): New `ariaPressed` for a toggle button: renders `aria-pressed` in every mode.
- **0.7.0** (2026-11-28): **Breaking:** the `success` prop is removed. It only tinted a `default` button green (a `primary` one stayed blue), which read as a fourth kind of button. For a done state such as Copy turning into Copied!, change the label and add a `CheckIcon` prefix. The `color.bg.success` and `color.border.success` tokens stay. The Button examples now show every type, and `danger` on both `default` and `primary`.
- **0.7.0** (2026-11-28): A `link` button's spinner and `prefix`/`suffix` icons sit 0.5em from the label and centred on the text, like the other types; before they touched the label and sat high on the baseline. An icon-only link gets no extra space.
- **0.7.0** (2026-11-28): `text` and `link` buttons show a solid 2px `border.focus` ring on keyboard focus (`:focus-visible`); before they showed nothing. Mouse clicks still leave no ring.
- **0.7.0** (2026-11-28): Height no longer follows an inherited line-height: Buttons in a Dialog footer are 32px, not 35px, and an icon-only Button is 32px (was 31px, sitting 1px low) beside text Buttons. The label's line-height is pinned to 14px; `link` stays text-sized.
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): **Visible changes:**
  - Buttons in a Card default to 8px (they were 16px unless `radius="card"` was set), and Buttons in a Dialog body are 8px.
  - Selects directly on a Page get the page look (16px and the card shadow); in a Card or Dialog they stay 8px. This includes Selects in your own boxes on a Page (a `useModalDialog` modal, a `recipe.card.shell` or `recipe.row` box), because depth cannot see hand-drawn boxes: wrap their contents in `Surface`, or pass `surface="card"`.
  - Without a Page, a bare `Card` counts as depth 0: its Buttons go from 16px to 8px, a Card nested in it steps down, and a `CardRow` in it is 8px.
  - A Card nested in a Card or Dialog steps down (8px, then 4px), and so do its Buttons and Selects; `size="small"` keeps its extra 1px.
  - `CardRow` is 16px on a Page and 8px inside a Card (it was always 16px).
  - Buttons and Selects inside a Popover or Menu are 4px.
- **0.5.0** (2026-11-24): The internal `ButtonRadiusContext` is removed; Dialog footer Buttons are unchanged (8px).
- **0.4.0** (2026-11-23): `Button` takes a `ref` and `ariaHasPopup`. Its interactive `<div role="button">` now defaults to `tabIndex={0}` so it is reachable by keyboard (`-1` when disabled or loading; an explicit `tabIndex` wins). Its keydown now calls `preventDefault()` on Enter and Space, so Space no longer scrolls the page and Enter opening a menu does not also activate its first item.
- **0.3.0** (2026-11-22): Buttons in a `Dialog` footer default to `radius="modal"`; an explicit `radius` still wins. The radius applies to the footer only (a Dialog nested in a footer is unaffected), and `footer={false}`, `''` and `null` render no footer bar.

<!-- /generated:changelog -->
