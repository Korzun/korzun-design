---
title: Timeline
description: A vertical list of events, each a coloured dot or icon joined by a line, with a title, meta line and description.
category: Data display
---
# Timeline

<!-- generated:import -->

`import { Timeline, type TimelineItem, type TimelineProps } from '@korzun/design/component'`

<!-- /generated:import -->

A vertical list of events, such as a record's history. Each entry has a dot or an
icon in a tone colour, a title, and optionally a meta line and a description;
a line joins each node to the next. It only displays: the entries have no
interaction of their own.

Use something else for: rows of one kind of data across records (`Table`), a
short run of facts about one record (`MetaLine`).

## Usage

### Content

`title`, `meta` and `description` take any node, so they can hold a link, a
`time` element or a `Chip`. Links in them are focusable as usual; the Timeline
adds nothing to the tab order.

### Tones and icons

`tone` takes a `Chip` tone and colours the dot, or the icon, with that tone's
text colour. An entry with no `tone` is `neutral`. `icon` takes an icon
component, not an element (`icon: CheckIcon`), and replaces the dot. The node
is decorative and hidden from screen readers, so the title must say what
happened.

### Layout

The node stays beside the title's first line when the title wraps, and the
connector runs from under one node to just above the next however tall the
entry grows. Long unbroken words wrap instead of widening the list.

### Semantics

An ordered list (`ol`) with one `li` per entry, in the order given. Pass the
newest first or last as the reading needs.

### Styling

`className` goes on the list. Spacing, sizes and colours come from theme
tokens. The dot is a fixed circle, a glyph smaller than a line of text, so it
does not follow surface depth (see [corners](../corners.md)).

## Do / don't

- Do pass a stable `key` per entry; it keys the list.
- Do pick `tone` by meaning (`success`, `danger`), as for `Chip`.
- Don't rely on the node colour alone to tell entries apart; say it in the title.
- Don't put a button in `title` to make the entry clickable; the Timeline is for reading.

<!-- generated:examples -->

## Examples

### Basic

A short history: each entry has a `title` and a `meta` line, and a line joins one dot to the next.

```tsx
import { Timeline } from '@korzun/design/component';

export default function Basic() {
  return (
    <Timeline
      items={[
        { key: 'published', title: 'Published', meta: '2 hours ago' },
        { key: 'reviewed', title: 'Reviewed by Anna', meta: 'Yesterday' },
        { key: 'drafted', title: 'Draft created', meta: '3 days ago' },
      ]}
    />
  );
}
```

### Tones

`tone` colours the dot with a chip tone's text colour; each entry here is labelled with its tone. An entry with no `tone` is neutral.

```tsx
import { Timeline } from '@korzun/design/component';

export default function Tones() {
  return (
    <Timeline
      items={[
        { key: 'success', title: 'success: render finished', tone: 'success' },
        { key: 'warning', title: 'warning: retried twice', tone: 'warning' },
        { key: 'danger', title: 'danger: upload failed', tone: 'danger' },
        { key: 'info', title: 'info: scheduled', tone: 'info' },
        { key: 'subject', title: 'subject: filed under Fiction', tone: 'subject' },
        { key: 'author', title: 'author: matched to George Eliot', tone: 'author' },
        { key: 'neutral', title: 'neutral: no change', tone: 'neutral' },
        { key: 'unset', title: 'no tone: no change' },
      ]}
    />
  );
}
```

### Icons

`icon` takes an icon component, not an element, and draws it in place of the dot in the entry's tone. The icon is decorative: the title says what happened.

```tsx
import { Timeline } from '@korzun/design/component';
import { CheckIcon, ClockIcon, UploadIcon, XIcon } from '@korzun/design/icon';

export default function Icons() {
  return (
    <Timeline
      items={[
        {
          key: 'done',
          title: 'Import finished',
          meta: 'Just now',
          icon: CheckIcon,
          tone: 'success',
        },
        {
          key: 'failed',
          title: 'Cover upload failed',
          meta: '4 minutes ago',
          icon: XIcon,
          tone: 'danger',
        },
        {
          key: 'upload',
          title: 'Upload started',
          meta: '6 minutes ago',
          icon: UploadIcon,
          tone: 'info',
        },
        { key: 'queued', title: 'Queued', meta: '7 minutes ago', icon: ClockIcon },
        { key: 'dot', title: 'An entry with no icon keeps its dot', meta: '8 minutes ago' },
      ]}
    />
  );
}
```

### With meta

`meta` is a small line under the title and `description` is longer text under that. Both take any node, so they can hold a link. A long description lets the line grow with the entry and still reach the next dot.

```tsx
import { Chip, Timeline } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';

// A link is plain content to a Timeline, so the example colours its own with theme tokens.
const useStyles = createUseStyles((theme: Theme) => ({
  link: {
    color: theme.color.brand.default,
    '&:hover': { color: theme.color.brand.linkHover },
  },
}));

export default function WithMeta() {
  const styles = useStyles();
  return (
    <Timeline
      items={[
        {
          key: 'v3',
          title: (
            <a href="https://github.com/Korzun/korzun-design/releases" className={styles.link}>
              Version 3.0 released
            </a>
          ),
          meta: (
            <>
              <time dateTime="2026-11-28">28 Nov 2026</time> · Simon
            </>
          ),
          description:
            'Adds the Timeline, Combobox and FileDrop components, and moves the theme to a device-wide setting. Upgrading needs no code changes unless you override the nav tokens, in which case read the migration notes first.',
          tone: 'success',
        },
        {
          key: 'rc',
          title: 'Release candidate',
          meta: (
            <Chip size="sm" tone="warning">
              Pre-release
            </Chip>
          ),
          tone: 'warning',
        },
        {
          key: 'start',
          title: 'Work started',
          meta: '14 Oct 2026',
          description: 'First commit.',
        },
      ]}
    />
  );
}
```

### Long text

A title that wraps keeps the dot beside its first line, and a long unbroken word wraps instead of widening the list.

```tsx
import { Card, Timeline } from '@korzun/design/component';

export default function LongText() {
  return (
    <Card title="Activity">
      <Timeline
        items={[
          {
            key: 'a',
            title:
              'Imported “The Brothers Karamazov (Translated by Constance Garnett, with an introduction and notes)” from the shared library',
            meta: 'checksum 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
            description:
              'The file was converted from MOBI, the cover was re-cut to 2:3, and three chapters whose headings were missing were given titles from the contents page.',
            tone: 'success',
          },
          { key: 'b', title: 'Short entry', meta: 'Yesterday', tone: 'info' },
        ]}
      />
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` |  | On the list element, added last. Override with `'&&'` specificity, never `!important`. |
| `items` (required) | [TimelineItem](#timelineitem)`[]` |  | The entries, in the order shown, usually newest first. A line joins each node to the next; the last has none. |
| `ref` | `Ref<HTMLOListElement>` |  | Ref to the `<ol>` element. |

### TimelineItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | `ReactNode` |  | Longer text under the meta. May hold links. |
| `icon` | `ComponentType<IconProps>` |  | An icon component (not an element) drawn in place of the dot. It is decorative: hidden from screen readers. |
| `key` (required) | `string` |  | Identifies the item across renders; unique in the list. |
| `meta` | `ReactNode` |  | A smaller line under the title, such as a time or an author. May hold a link. |
| `title` (required) | `ReactNode` |  | The item's first line, in semibold weight. May hold a link. |
| `tone` | `'stage' \| 'status' \| 'author' \| 'series' \| 'subject' \| 'book' \| 'entryType' \| 'user' \| 'rating' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` |  | Colour of the dot or icon, from the theme's `color.chip` text colours. Unset is `neutral`. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.color.border.default` | `#D9D9D9` | `#3A3B40` |
| `theme.color.chip.author.bg` | `rgba(26,122,82,0.08)` | `rgba(52,211,153,0.16)` |
| `theme.color.chip.author.border` | `rgba(26,122,82,0.22)` | `rgba(52,211,153,0.30)` |
| `theme.color.chip.author.text` | `#1a7a52` | `#7EE6B4` |
| `theme.color.chip.book.bg` | `rgba(14, 107, 125, 0.08)` | `rgba(45, 170, 190, 0.18)` |
| `theme.color.chip.book.border` | `rgba(14, 107, 125, 0.22)` | `rgba(45, 170, 190, 0.32)` |
| `theme.color.chip.book.text` | `#0e6b7d` | `#7FD0DE` |
| `theme.color.chip.danger.bg` | `rgba(255, 77, 79, 0.08)` | `rgba(255, 77, 79, 0.16)` |
| `theme.color.chip.danger.border` | `rgba(255, 77, 79, 0.22)` | `rgba(255, 77, 79, 0.3)` |
| `theme.color.chip.danger.text` | `#D9373e` | `#FF8E8E` |
| `theme.color.chip.entryType.bg` | `rgba(192, 65, 94, 0.08)` | `rgba(192, 65, 94, 0.18)` |
| `theme.color.chip.entryType.border` | `rgba(192, 65, 94, 0.22)` | `rgba(192, 65, 94, 0.32)` |
| `theme.color.chip.entryType.text` | `#c0415e` | `#E89BAC` |
| `theme.color.chip.info.bg` | `rgba(23, 119, 255, 0.08)` | `rgba(54, 150, 254, 0.18)` |
| `theme.color.chip.info.border` | `rgba(23, 119, 255, 0.24)` | `rgba(54, 150, 254, 0.36)` |
| `theme.color.chip.info.text` | `#0758d9` | `#87BAFF` |
| `theme.color.chip.neutral.bg` | `rgba(110, 110, 110, 0.08)` | `rgba(156, 161, 171, 0.16)` |
| `theme.color.chip.neutral.border` | `rgba(110, 110, 110, 0.22)` | `rgba(156, 161, 171, 0.3)` |
| `theme.color.chip.neutral.text` | `#5E5E5E` | `#A8ADB6` |
| `theme.color.chip.rating.bg` | `rgba(181,69,27,0.08)` | `rgba(181,69,27,0.18)` |
| `theme.color.chip.rating.border` | `rgba(181,69,27,0.22)` | `rgba(181,69,27,0.32)` |
| `theme.color.chip.rating.text` | `#b5451b` | `#F2A07B` |
| `theme.color.chip.series.bg` | `rgba(26,95,168,0.08)` | `rgba(96,165,250,0.16)` |
| `theme.color.chip.series.border` | `rgba(26,95,168,0.22)` | `rgba(96,165,250,0.30)` |
| `theme.color.chip.series.text` | `#1a5fa8` | `#8EC3F5` |
| `theme.color.chip.stage.bg` | `rgba(109,63,192,0.08)` | `rgba(167,139,250,0.16)` |
| `theme.color.chip.stage.border` | `rgba(109,63,192,0.22)` | `rgba(167,139,250,0.30)` |
| `theme.color.chip.stage.text` | `#6d3fc0` | `#C9B0F2` |
| `theme.color.chip.status.bg` | `rgba(109,63,192,0.08)` | `rgba(167,139,250,0.16)` |
| `theme.color.chip.status.border` | `rgba(109,63,192,0.22)` | `rgba(167,139,250,0.30)` |
| `theme.color.chip.status.text` | `#6d3fc0` | `#C9B0F2` |
| `theme.color.chip.subject.bg` | `rgba(138,94,0,0.08)` | `rgba(217,168,67,0.16)` |
| `theme.color.chip.subject.border` | `rgba(138,94,0,0.22)` | `rgba(217,168,67,0.30)` |
| `theme.color.chip.subject.text` | `#8a5e00` | `#E8C879` |
| `theme.color.chip.success.bg` | `rgba(22, 163, 74, 0.08)` | `rgba(34, 197, 94, 0.16)` |
| `theme.color.chip.success.border` | `rgba(22, 163, 74, 0.22)` | `rgba(34, 197, 94, 0.3)` |
| `theme.color.chip.success.text` | `#15803d` | `#86EFAC` |
| `theme.color.chip.user.bg` | `rgba(162,58,149,0.08)` | `rgba(162,58,149,0.16)` |
| `theme.color.chip.user.border` | `rgba(162,58,149,0.22)` | `rgba(162,58,149,0.30)` |
| `theme.color.chip.user.text` | `#a23a95` | `#E7A6DA` |
| `theme.color.chip.warning.bg` | `rgba(234,179,8,0.16)` | `rgba(234,179,8,0.20)` |
| `theme.color.chip.warning.border` | `rgba(202,138,4,0.40)` | `rgba(234,179,8,0.42)` |
| `theme.color.chip.warning.text` | `#854d0e` | `#FDE047` |
| `theme.lineHeight.body` | `1.3` | `1.3` |
| `theme.radius.circle` | `50%` | `50%` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): New `Timeline` (component): a vertical list of events from `items` (`key`, `title`, optional `meta`, `description`, `icon` (an icon component, drawn in place of the dot) and `tone` (a `Chip` tone, neutral when unset)), each node joined to the next by a line. The node stays beside the title's first line however the entry wraps. Display only; content may hold links. New `TimelineItem` type export. Titles are semibold. Takes a `ref` to the list.

<!-- /generated:changelog -->
