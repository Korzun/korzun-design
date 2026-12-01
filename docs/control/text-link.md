---
title: TextLink
description: An inline link that inherits the size of the text around it, for a link in a sentence or a heading line.
category: Navigation
---
# TextLink

<!-- generated:import -->

`import { TextLink, type TextLinkProps } from '@korzun/design/control'`

<!-- /generated:import -->

An inline link that inherits the font size, weight and line height of the text
around it. It is always a real `<a>`: `to` renders a react-router `Link` and
`href` a plain anchor (with `external` for a new tab), so right-click, copy
address and a modified click all work.

Use something else for: a link that looks like a button (`Button` with `to` or
`href`), a page outline (`Anchor`), going back (`BackButton`), a link in a tab
bar or nav (`Tabs`, the navs).

## Usage

### Navigating

Navigation is `to` (or `href`), never `onClick` with `navigate()`, so the link
is an `<a>` and middle-click and open-in-new-tab work. `onClick` is for something the page does
alongside following the link; it runs on a modified click too, which is
otherwise left entirely to the browser (the same rule as a `Button` link).

### Choosing a tone

- `brand` (the default): the link colour, `brand.active` (4.5:1 on cards and pages in both modes, as `Text`'s brand tone), underlined at rest in a softer shade that goes full on hover.
- `inherit`: the surrounding text colour, underlined the same way. Use it in muted or
  coloured text, where the brand colour would clash.

### Size

A `TextLink` sets no font size, weight or line height. Put it inside `Text` or
`Heading` and it follows. A link `Button` sets its own size, so it cannot sit
in a sentence or a heading line.

### No disabled state

A link that does nothing should be plain text, so there is no `disabled`.

### Keyboard

Tab focuses it and Enter follows it, as for any link. `:focus-visible` draws a
2px ring (`border.focus`) offset from the text, which `:hover` never does.

### Styling

`className` lands on the `<a>`. The link is inline text with no box, so it has no
corner radius to follow ([corners](../corners.md)).

## Do / don't

- Do give a vague link text ("here") an `ariaLabel` that says where it goes.
- Do use `external` for another site, so it opens in a new tab safely.
- Don't navigate with `onClick`; use `to` or `href`.
- Don't use a link `Button` inside a sentence.

<!-- generated:examples -->

## Examples

### In a sentence

A link takes the size, weight and line height of the text around it, so it sits in a
sentence like any other word. It is the brand colour, underlined softly at rest and fully on hover.
`to` is a route in the app; the gallery link points at the page you are on.

```tsx
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function Basic() {
  return (
    <Text as="p">
      Your files are kept for 30 days. Read the <TextLink to="">retention policy</TextLink> for what
      happens after that.
    </Text>
  );
}
```

### In a heading line

Unlike a link-style Button, which sets its own size, a TextLink follows the heading it sits
in, and the small text beside it.

```tsx
import { Heading, Space, Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function InHeading() {
  return (
    <Space direction="vertical" gap="md">
      <Heading level={2}>
        <TextLink to="">Release notes</TextLink>
      </Heading>
      <Text size="xs" as="p">
        Posted by the team. <TextLink to="">See all posts</TextLink>
      </Text>
    </Space>
  );
}
```

### External

`href` renders a plain anchor, and `external` opens it in a new tab with
`rel="noopener noreferrer"`. A Ctrl, Cmd, Shift or middle click is left to the browser, so
"open in a new tab" works on every link here.

```tsx
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function External() {
  return (
    <Text as="p">
      The source is on{' '}
      <TextLink href="https://github.com/Korzun/korzun-design" external>
        GitHub
      </TextLink>
      , and the page you are on is <TextLink href="#top">linked by href</TextLink> too.
    </Text>
  );
}
```

### Inherited colour

`tone="inherit"` takes the colour of the text around it and is underlined like the brand tone, so a link
in muted or coloured text keeps that text's contrast.

```tsx
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function Inherit() {
  return (
    <Text as="p" tone="muted">
      Changes are saved as you type.{' '}
      <TextLink to="" tone="inherit">
        Undo the last change
      </TextLink>
    </Text>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

Exactly one of `to` (a route in the app) or `href` (any other URL).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` |  | The link text. |
| `ariaLabel` | `string` |  | Accessible name when the visible text is not distinguishing on its own ("here", "Read more"). |
| `className` | `string` |  | Extra class on the `<a>`; win specificity with `'&&'` in your sheet, never `!important`. |
| `external` | `boolean` | `false` | With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). |
| `href` | `string` |  | Render a plain `<a href>`, for a URL outside the app's router (a file, another site, a `#section`). Works without a router. |
| `onClick` | `() => void` |  | Called on a click, and also on a modified click (Ctrl, Cmd, Shift, Alt or a non-primary button), which is otherwise left entirely to the browser. Receives no event. For something the page should do alongside following the link; never navigate from here, use `to`. |
| `ref` | `Ref<HTMLAnchorElement>` |  | Ref to the `<a>`, e.g. to `.focus()` it. A plain prop; no `forwardRef`. |
| `to` | `string` |  | Render a react-router `<Link>` to this path. Needs a router above it. |
| `tone` | `'brand' \| 'inherit'` | `'brand'` | `'brand'` is the link colour (`brand.active`). `'inherit'` takes the surrounding text colour, for a link in coloured or muted text. Both are underlined at rest in a softened colour, fully on hover. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.border.focus` | `#0758d9` | `#3696fe` |
| `theme.color.brand.active` | `#0758d9` | `#91CAFF` |
| `theme.recipe.focusRing` | [recipe](../tokens.md#recipe) | [recipe](../tokens.md#recipe) |
| `theme.transition.fast` | `0.1s ease-in` | `0.1s ease-in` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.9.0** (2026-11-30): New `TextLink` (control): an inline `<a>` that inherits the surrounding font size, weight and line height. `to` (router) or `href` (with `external`), `tone` (`brand` is the text-grade `brand.active`, `inherit` takes the text colour); both are underlined at rest in a softened colour, full on hover, so a link is not told apart by colour alone, `onClick`, `ariaLabel`, `className`, `ref`; a modified click is left to the browser, as for a link Button.

<!-- /generated:changelog -->
