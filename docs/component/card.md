---
title: Card
description: The bordered surface each feature on a screen lives in, with an optional header and footer.
category: Layout
---
# Card

<!-- generated:import -->

`import { Card, type CardProps } from '@korzun/design/component'`

<!-- /generated:import -->

The bordered surface every feature on a screen lives in: an optional header
(title, subtitle, header actions), a padded body, and an optional footer. A
screen is a `<Page>` holding a vertical stack of Cards, one per feature. It can
also be a whole clickable list row (`size="small"` with `onClick`), or a link
card (`to` or `href`) whose title is the link.

Use something else for: a "nothing here" block on the bare page (`EmptyState`),
a disclosure section with no card chrome (`CollapsibleSection`), a modal
(`Modal` / `ConfirmModal` in `@korzun/design/control`).

## Usage

The header renders only if one of `title`, `subTitle`, `headerAction`,
`onClickHeader`, or `isCollapsible` is set.

A clickable card (`onClick`, `to` or `href`; not `onClickHeader` alone) shows a `border.hover` border under the pointer, except while the pointer is on a clickable `CardRow` or `Card` inside it.

### Surprising behaviour

- **Keyboard on `onClick` is incomplete.** The root gets no `role` or
  `tabIndex`, so it is not focusable; its `onKeyDown` fires `onClick` on
  Enter/Space bubbling up from *any* focused child (an input inside a clickable
  card triggers it). Don't put form fields inside a clickable card.
- A header click on a collapsible card bubbles to the root, so `isCollapsible`
  together with `onClick` fires both.
- Collapsed content is unmounted, not hidden: child state resets on reopen.

### Link cards

`to` (a route) or `href` (any other URL, `external` for a new tab) renders the
`title` as an `<a>`, so a link card needs a `title` (a type error without one).
The link's `::after` overlay covers the card, so a click anywhere follows it,
but the card is never wrapped in the `<a>`: controls in the `headerAction`, body
and footer are raised above the overlay (`position: relative`,
`z-index: zIndex.base`) and keep their own clicks. Tab reaches the link first,
then the controls. The focus ring is drawn on the whole card while the link has
keyboard focus (`:focus-within` where `:has()` is unsupported). `onClick`, `onClickHeader` and
`isCollapsible` are type errors with `to` or `href`: the link is the card's
action, and a collapse toggle is a button that cannot hold it.

### Footer

Children in `footer` sit at the end of the bar. A `Space` placed directly in the footer grows to the footer's width, so `<Space justify="between">` pushes a Cancel to the start and Save to the end; a Button directly in the footer stays at the end. A Space nested inside that Space does not grow. `Modal`'s footer behaves the same.
### Corners

The corner follows depth: `radius.lg` on the page, `md` for a Card inside a
Card, `sm` deeper. A Card provides the next depth to its header, body and
footer, so nested Cards step down and Buttons inside take the matching radius
automatically (8px in a Card on a Page). See [corners](../corners.md).
`size="small"` insets its body by only 1px, so its corner is `calc(radius.md + 1px)`
(9px) on a page and `calc(radius.sm + 1px)` (5px) inside a Card: concentric with the `md`-cornered covers and rows flush inside it.

## Do / don't

- Do give each feature on a screen its own Card, stacked directly in `<Page>`.
- Do put row actions that must not fire by accident in `footer` of a
  collapsible card; they are unreachable while it is collapsed.
- Don't nest Cards just to group content; use `Divider`. When you do nest, corners step down automatically.
- Don't set `radius` on Buttons inside a Card: it follows depth, and an explicit `radius="card"` would stay 8px inside a nested Card, breaking the concentric corners.
- Don't expect `isCollapsible` cards to start open; pass `defaultCollapsed={false}`.
- Do use the exported `CardProps` type when wrapping Card.
- Do make a card that opens a page a link card (`to` or `href`), never `onClick` with `navigate()`, so middle-click and open-in-new-tab work.

<!-- generated:examples -->

## Examples

### Basic

A feature on a screen: `title`, a `subTitle`, a `headerAction`, a form in the body and its
submit button in the `footer`. The footer button reaches the form by `form` id, so it submits it.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [name, setName] = useState<string | undefined>('Kitchen frame');
  const [saved, setSaved] = useState('Kitchen frame');
  return (
    <Card
      title="Device name"
      subTitle="Shown on the frame"
      headerAction={
        <Button type="link" onClick={() => setName('Kitchen frame')}>
          Reset
        </Button>
      }
      footer={
        <Button type="primary" submit form="device-name">
          Save
        </Button>
      }
    >
      <form
        id="device-name"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setSaved(name ?? '');
        }}
      >
        <Space direction="vertical">
          <TextInput name="name" label="Name" value={name} onChange={setName} />
          <Text tone="muted">Saved name: {saved}</Text>
        </Space>
      </form>
    </Card>
  );
}
```

### Collapsible

`isCollapsible` turns the header into a toggle. A collapsible card starts collapsed, so the first
one is closed; pass `defaultCollapsed={false}` to start open, as the second one does. The
footer's destructive action is only reachable while the card is open.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Collapsible() {
  const [removed, setRemoved] = useState<string | undefined>();
  return (
    <Space direction="vertical">
      <Card isCollapsible title="ada" subTitle="Starts collapsed">
        <Text>ada@example.com</Text>
      </Card>
      <Card
        isCollapsible
        defaultCollapsed={false}
        title="grace"
        subTitle="Starts open"
        footer={
          <Button type="link" danger onClick={() => setRemoved('grace')}>
            Delete user
          </Button>
        }
      >
        <Text>grace@example.com</Text>
      </Card>
      <Text tone="muted">Deleted: {removed ?? 'nobody'}</Text>
    </Space>
  );
}
```

### Clickable rows

`size="small"` with `onClick` makes a whole-card list row: a pointer cursor, a `border.hover`
border under the pointer, and only 1px of body
padding, so the child supplies its own padding and corner. A `CardRow` inside is flush with the
card and concentric with it. Clicking anywhere on a row fires `onClick`.

```tsx
import { Card, CardRow, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

const books = ['Middlemarch', 'Persuasion', 'Villette'];

export default function ClickableRows() {
  const [opened, setOpened] = useState<string | undefined>();
  return (
    <Space direction="vertical">
      {books.map((book) => (
        <Card key={book} size="small" onClick={() => setOpened(book)}>
          <CardRow>
            <Text>{book}</Text>
          </CardRow>
        </Card>
      ))}
      <Text tone="muted">Opened: {opened ?? 'nothing yet'}</Text>
    </Space>
  );
}
```

### Header click

`onClickHeader` makes the header clickable. A click in `headerAction` does not reach it.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function HeaderClick() {
  const [event, setEvent] = useState('none yet');
  return (
    <Space direction="vertical">
      <Card
        title="Library"
        onClickHeader={() => setEvent('header clicked')}
        headerAction={
          <Button type="link" onClick={() => setEvent('action clicked')}>
            Sync
          </Button>
        }
      >
        <Text>42 books</Text>
      </Card>
      <Text tone="muted">Last event: {event}</Text>
    </Space>
  );
}
```

### Nested cards

A Card inside a Card steps its corner down one level: `lg` on the page, `md` inside a Card,
`sm` one level deeper. Each Card's Button follows the same depth, so pass no `radius`. Nest
for a group that is itself a feature; to split one body into sections use `Divider`.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Nested() {
  const [pressed, setPressed] = useState<string | undefined>();
  return (
    <Card
      title="Library (16px)"
      footer={<Button onClick={() => setPressed('Sync library')}>Sync library</Button>}
    >
      <Space direction="vertical">
        <Text>The feature sits on the page.</Text>
        <Card
          title="Devices (8px)"
          footer={<Button onClick={() => setPressed('Pair device')}>Pair device</Button>}
        >
          <Space direction="vertical">
            <Text>A group inside the feature, one level in.</Text>
            <Card title="Kitchen frame (4px)">
              <Text>Deeper Cards stay at the smallest step.</Text>
            </Card>
          </Space>
        </Card>
        <Text tone="muted">Pressed: {pressed ?? 'nothing yet'}</Text>
      </Space>
    </Card>
  );
}
```

### Link cards

`to` (or `href`) turns the `title` into a link whose overlay covers the card, so a click
anywhere follows it, and the border turns `border.hover` under the pointer; a link card needs a
`title`. A `headerAction` and controls in the body sit
above the overlay and keep their own clicks. Tab reaches the link first, then the controls.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const projects = [
  { slug: 'atlas', name: 'Atlas', owner: 'Ada Lovelace', city: 'Lisbon' },
  { slug: 'beacon', name: 'Beacon', owner: 'Grace Hopper', city: 'Oslo' },
  { slug: 'compass', name: 'Compass', owner: 'Alan Turing', city: 'Kyoto' },
];

export default function LinkCards() {
  const [starred, setStarred] = useState<string[]>([]);
  const toggle = (slug: string) =>
    setStarred(starred.includes(slug) ? starred.filter((s) => s !== slug) : [...starred, slug]);
  return (
    <Space direction="vertical">
      {projects.map((project) => (
        <Card
          key={project.slug}
          title={project.name}
          subTitle={project.city}
          to={`/projects/${project.slug}`}
          headerAction={
            <Button
              type="link"
              ariaPressed={starred.includes(project.slug)}
              ariaLabel={`Star ${project.name}`}
              onClick={() => toggle(project.slug)}
            >
              {starred.includes(project.slug) ? 'Starred' : 'Star'}
            </Button>
          }
        >
          <Text tone="muted">Owner: {project.owner}</Text>
        </Card>
      ))}
      <Text tone="muted">Starred: {starred.length === 0 ? 'none' : starred.join(', ')}</Text>
    </Space>
  );
}
```

### Long titles

A title stays on one line: one too long for the header ends in an ellipsis, and a string title
shows in full as a tooltip on hover. The header keeps its height, a collapsible card's chevron
keeps its size, and the subtitle and header action stay whole. To show every word instead, pass
`wrapTitle`, as the last card does: the title wraps onto as many lines as it needs.

```tsx
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

const long =
  'Updated “Hiring Manager Interview – Software Engineer, Agentic Core”: details, transcript, speakers, speaker guesses, notes, summary, tags';

export default function LongTitles() {
  return (
    <Space direction="vertical">
      <Card isCollapsible title="Added “Context – Standup”">
        <Text>Short title</Text>
      </Card>
      <Card isCollapsible title={long}>
        <Text>Long title</Text>
      </Card>
      <Card
        title={long}
        subTitle="7 fields"
        headerAction={<Button onClick={() => {}}>Revert</Button>}
      >
        <Text>With a subtitle and a header action</Text>
      </Card>
      <Card isCollapsible wrapTitle defaultCollapsed={false} title={long}>
        <Text>Wrapped title</Text>
      </Card>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

A card is plain, clickable (`onClick`, `onClickHeader`), collapsible, or a link (`to` or `href`, which need a `title`). See [Link cards](#link-cards).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | Body. A collapsible card unmounts it while collapsed, so child state resets on reopen. |
| `className` | `string` |  | On the outer element. Override with `'&&'` specificity, never `!important`. |
| `defaultCollapsed` | `boolean` | `true` | Starts a collapsible card collapsed; pass `false` to start it open. Uncontrolled: there is no `open` prop. |
| `external` | `boolean` | `false` | With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). |
| `footer` | `ReactNode` |  | Grey footer bar, children right-aligned; a `Space` placed directly in it grows to the bar's width. Clicks don't bubble to `onClick`. Hidden while a collapsible card is collapsed. |
| `headerAction` | `ReactNode \| ReactElement[]` |  | Right side of the header. Clicks and keys here don't bubble to `onClick` or the collapse toggle, and on a link card it sits above the link's overlay. |
| `href` | `string` |  | Render the title as a plain `<a href>` whose overlay covers the card, for a URL outside the app's router. Works without a router. |
| `isCollapsible` | `boolean` | `false` | Header becomes a `role="button"` toggle (Enter/Space) with a rotating chevron before the title. A header click still bubbles to `onClick`, so both fire. Excluded with `to` and `href`. |
| `onClick` | `() => void` |  | Whole-card click; adds a pointer cursor and a `border.hover` border on hover. The card is not focusable: Enter/Space bubbling from any focused child fires it, so keep form fields out of a clickable card. For navigation use `to` instead. |
| `onClickHeader` | `() => void` |  | Header click. Ignored when `isCollapsible` (the header toggles instead); its presence renders a header. |
| `size` | `'small' \| 'large'` | `'large'` | `'large'`: `space.xl` body padding. `'small'`: 1px body padding and a corner 1px over the next step down, for list rows; see [Corners](#corners). |
| `subTitle` | `string` |  | Small faint text after the title. |
| `title` | `string \| ReactNode` |  | Header title. Required with `to` or `href`, where it renders as the link; an empty one renders no link and logs a warning in development. |
| `to` | `string` |  | Render the title as a react-router `<Link>` to this path whose overlay covers the card, so a click anywhere follows it. Needs a router above it. Controls inside stay above the overlay and keep their own clicks; Tab reaches the link first. |
| `wrapTitle` | `boolean` | `false` | Let a long title wrap onto as many lines as it needs, so all of it shows. Off by default: the title stays on one line and a long one ends in an ellipsis, with the full text as a tooltip when it is a string. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.border.hover` | `#91CAFF` | `#1D4ED8` |
| `theme.color.danger.default` | `#FF4D4F` | `#FF4D4F` |
| `theme.color.text.faint` | `#9ca3af` | `#6E7480` |
| `theme.color.text.muted` | `#6E6E6E` | `#9CA1AB` |
| `theme.fontSize.md` | `0.875rem` | `0.875rem` |
| `theme.fontSize.xs` | `0.7rem` | `0.7rem` |
| `theme.fontWeight.semibold` | `600` | `600` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.radius.lg` | `16px` | `16px` |
| `theme.radius.md` | `8px` | `8px` |
| `theme.radius.pill` | `999px` | `999px` |
| `theme.radius.sm` | `4px` | `4px` |
| `theme.recipe.card.footer` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.header` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.shell` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.shell.borderColor` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.card.shell.borderWidth` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.sm` | `0.375rem` | `0.375rem` |
| `theme.space.xl` | `0.75rem` | `0.75rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |
| `theme.transition.medium` | `0.2s ease-in` | `0.2s ease-in` |
| `theme.zIndex.base` | `1` | `1` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.23.0** (2026-12-09): A card's title stays on one line: one too long for the header ends in an ellipsis instead of wrapping, so the header keeps its height. Before, a long title wrapped onto a second line and, being a flex item beside it, squeezed a collapsible card's chevron smaller. The chevron, the subtitle and the header action no longer shrink, a header action keeps at least `space.md` from the title and subtitle, and a string title shows in full as a tooltip (`title` attribute) on hover. New `wrapTitle` prop: the title wraps onto as many lines as it needs instead, so all of it shows (no tooltip then); the chevron stays its size on the first line. A real-browser test (`card.layout.test.tsx`) covers both. New gallery example, "Long titles".
- **0.14.0** (2026-12-02): A clickable surface shows it can be clicked: under the pointer its border turns `border.hover` (with a `transition.fast` border-colour fade, as on `FileDrop`). That means a `CardRow` with `onClick`, `to` or `href`, and a `Card` with `onClick`, `to` or `href`. A plain row or card, and a card with only `onClickHeader` or `isCollapsible`, are unchanged. The rule outranks the shell's `borderColor` at every depth. While the pointer is on a clickable row or card inside a clickable card, only the inner one lights up (`:has()`; a browser without it lights both). Keyboard focus is unchanged: a link surface keeps its focus ring, and hover adds no focus style. Apps that drew this hover themselves (a wrapper `<div>` around a `CardRow`) can drop it. Visual only, no API change.
- **0.11.0** (2026-12-02): New `useCornerRadius()` (`@korzun/design/component`): called inside a surface, it returns the radius for content in that surface's corner, against its padding on both sides (a cover or thumbnail in a `CardRow`): the surface's radius minus its inset (border plus padding), as a CSS length clamped at `0px`. In a `CardRow` that is `9px` on the page, `1px` in a Card and `0px` deeper. `CardRow`, `Card` (by `size`) and `Alert` now provide their radius and inset to the content, defined once beside the padding that creates them; the nearest surface wins. Inside `Page`, `Modal`, `Popover` or `Surface` it returns the depth radius, and with no surface `radius.md`. No visual change, and no token or padding changes.
- **0.10.0** (2026-12-01): **Breaking (TypeScript):** `ChipProps`, `CardProps` and `CardRowProps` are now union types (was an interface for Chip, object types for Card and CardRow), so `interface X extends ChipProps` no longer compiles (TS2312); write a `type` intersection instead (`type X = ChipProps & { … }`). Runtime behaviour is unchanged.
- **0.10.0** (2026-12-01): New `to` and `href` (with `external`): the `title` renders as an `<a>` whose `::after` overlay covers the card, so a click anywhere follows it. Interactive elements inside are raised above the overlay (`position: relative`, `z-index: zIndex.base`) and keep their own clicks, and the card draws the focus ring while the link has keyboard focus. A link card requires `title` and excludes `onClick`, `onClickHeader`, `isCollapsible` and `defaultCollapsed` in the types. `CardProps` is now a union type. In development, a link card with an empty `title` (which renders no link) logs a console warning.
- **0.9.0** (2026-11-30): A `Switch` in a Card's `headerAction` now defaults to `radius="pill"` (it was `inset` there, as anywhere); an explicit `radius` still wins. Card provides an internal header-slot context for it.
- **0.9.0** (2026-11-30): A `Space` placed directly in a Card or Modal `footer` now grows to the footer's width (`flex: 1 1 auto`), so `<Space justify="between">` spreads its children; a Space nested inside it, and a Button directly in the footer, are unchanged. Internal footer-slot context; a Space resets it for its children.
- **0.7.0** (2026-11-28): `CardDivider` is now `Divider` and works anywhere: directly in a Card or Dialog body it reaches the edges as before (cancelling `space.xl` in a large Card, 1px in a small one, `space.xxl` in a Dialog, where it used to overhang everything but a large Card), and on the page, in a `CardRow`, `Alert`, `Surface` or nested Card it spans its container. The new `bleed` prop overrides that. **Breaking:** the old names `CardDivider`, `CardDividerProps` and `CardDividerAlign` are removed; import `Divider`, `DividerProps` and `DividerAlign`.
- **0.5.0** (2026-11-24): Surface depth: corners are concentric site-wide with no radius props. `Page` provides depth 0, `Dialog` 1, and `Card`, `CardRow` and `Alert` each provide one level deeper than where they sit; `Popover` (so `Menu` and the `Select` list) provides a fixed 2. Depth 0 is `radius.lg`, 1 is `md`, 2 and deeper is `sm`. `Button`, `Select`, `Card`, `CardRow` and `Alert` follow it; an explicit `Button radius` or `Select surface` still wins. With no `Page`, `Dialog`, `Card`, `CardRow`, `Alert` or `Surface` above it, a component keeps its 0.4.0 look; a bare `Card` (no `Page`) still counts as depth 0 and gives its contents depth 1, so its Buttons and nested Cards change as below.
- **0.5.0** (2026-11-24): **Visible changes:**
  - Buttons in a Card default to 8px (they were 16px unless `radius="card"` was set), and Buttons in a Dialog body are 8px.
  - Selects directly on a Page get the page look (16px and the card shadow); in a Card or Dialog they stay 8px. This includes Selects in your own boxes on a Page (a `useModalDialog` modal, a `recipe.card.shell` or `recipe.row` box), because depth cannot see hand-drawn boxes: wrap their contents in `Surface`, or pass `surface="card"`.
  - Without a Page, a bare `Card` counts as depth 0: its Buttons go from 16px to 8px, a Card nested in it steps down, and a `CardRow` in it is 8px.
  - A Card nested in a Card or Dialog steps down (8px, then 4px), and so do its Buttons and Selects; `size="small"` keeps its extra 1px.
  - `CardRow` is 16px on a Page and 8px inside a Card (it was always 16px).
  - Buttons and Selects inside a Popover or Menu are 4px.
- **0.0.6** (2026-11-21): `CardRow` drops its off-scale `12px` corner and takes `radius.lg` from the card shell, since a row sits on the page background. Its stories now render it on the page, not inside a `Card`. **Visible change:** the corners get rounder (12px to 16px).
- **0.0.6** (2026-11-21): `Card size="small"` writes its corner as `calc(radius.md + 1px)`: md plus its 1px inset, concentric with its flush `md` children. Same 9px as before, now derived from the token.

<!-- /generated:changelog -->
