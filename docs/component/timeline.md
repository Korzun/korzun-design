---
title: Timeline
description: A vertical list of events, each a coloured dot or icon joined by a line, with a title, meta line, description and optional side branches.
category: Data display
---

# Timeline

<!-- generated:import -->

```ts
import {
  Timeline,
  type TimelineBranch,
  type TimelineItem,
  type TimelineProps,
} from '@korzun/design/component';
```

<!-- /generated:import -->

A vertical list of events, such as a record's history. Each entry has a dot or an
icon in a tone colour, a title, and optionally a meta line and a description;
a line joins each node to the next. An entry may carry branches: entries
that join the line from the side, such as records merged into this one. It only
displays: the entries have no interaction of their own.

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
component, not an element (`icon: CheckFilledIcon`), and replaces the dot. The node
is decorative and hidden from screen readers, so the title must say what
happened.

### Branches

`branches` hangs entries off an item: each has the same `title`, `meta`,
`description`, `icon` and `tone` as an item, and sits under the item's text,
its node in line with the item's title, joined to the main line by a curve. Use
them for something that fed into one entry rather than following it in order,
such as a duplicate merged into a book or a branch merged into a release.
Branches do not nest: a branch has no `branches` of its own.

On a middle item the main line passes the branches on its way to the next item.
On the last item it runs on from the node to the last branch and stops there.

### Layout

The node stays beside the title's first line when the title wraps, and the
connector runs from under one node to just above the next however tall the
entry grows. Long unbroken words wrap instead of widening the list.

### Semantics

An ordered list (`ol`) with one `li` per entry, in the order given. Pass the
newest first or last as the reading needs. An item's branches are a nested `ol`
inside its `li`, so a screen reader announces them as a list within the entry.

### Styling

`className` goes on the list. Spacing, sizes and colours come from theme
tokens. The dot is a fixed circle, a glyph smaller than a line of text, so it
does not follow surface depth (see [corners](../corners.md)).

## Do / don't

- Do pass a stable `key` per entry; it keys the list.
- Do pick `tone` by meaning (`success`, `danger`), as for `Chip`.
- Do use `branches` for what joined an entry from outside the sequence, and plain items for what followed it.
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
import { CheckFilledIcon } from '@korzun/design/icon/filled';
import { ClockIcon, UploadIcon, XIcon } from '@korzun/design/icon/outline';

export default function Icons() {
  return (
    <Timeline
      items={[
        {
          key: 'done',
          title: 'Import finished',
          meta: 'Just now',
          icon: CheckFilledIcon,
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

### Branches

`branches` hangs entries off an item, such as copies merged into a record: each sits under the item's text and joins the main line on a curve. On the last item the line runs on to its last branch.

```tsx
import { Code, Timeline } from '@korzun/design/component';

export default function Branches() {
  return (
    <Timeline
      items={[
        {
          key: 'current',
          title: <Code>9f86d081</Code>,
          meta: 'Current · 28 Nov 2026',
          tone: 'info',
        },
        {
          key: 'edited',
          title: <Code>60303ae2</Code>,
          meta: 'Metadata edited · 3 Nov 2026',
          branches: [
            { key: 'dup', title: <Code>fd61a03a</Code>, meta: 'Merged duplicate · 2 Nov 2026' },
          ],
        },
        {
          key: 'imported',
          title: <Code>a1b2c3d4</Code>,
          meta: 'Imported · 14 Oct 2026',
          branches: [
            { key: 'kobo', title: <Code>e5f6a7b8</Code>, meta: 'Merged from Kobo · 16 Oct 2026' },
            {
              key: 'calibre',
              title: <Code>c9d0e1f2</Code>,
              meta: 'Merged from Calibre · 15 Oct 2026',
              description: 'Its reading progress moved to this book.',
              tone: 'success',
            },
          ],
        },
      ]}
    />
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

### TimelineBranch

An entry that joins the main line from the side, such as a record merged into this one.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | `ReactNode` |  | Longer text under the meta. May hold links. |
| `icon` | `ComponentType<IconProps>` |  | An icon component (not an element) drawn in place of the dot. It is decorative: hidden from screen readers. |
| `key` (required) | `string` |  | Identifies the branch across renders; unique among its entry's branches. |
| `meta` | `ReactNode` |  | A smaller line under the title, such as a time or an author. May hold a link. |
| `title` (required) | `ReactNode` |  | The branch's first line, in semibold weight. May hold a link. |
| `tone` | `'stage' \| 'status' \| 'author' \| 'series' \| 'subject' \| 'collection' \| 'book' \| 'entryType' \| 'user' \| 'rating' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` |  | Colour of the dot or icon, from the theme's `color.chip` text colours. Unset is `neutral`. |

### TimelineItem

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `branches` | [TimelineBranch](#timelinebranch)`[]` |  | Entries that join this one from the side, drawn under its text as a nested list, each joined to the main line by a curve. On the last item the main line runs on to its last branch. See [Branches](#branches). |
| `description` | `ReactNode` |  | Longer text under the meta. May hold links. |
| `icon` | `ComponentType<IconProps>` |  | An icon component (not an element) drawn in place of the dot. It is decorative: hidden from screen readers. |
| `key` (required) | `string` |  | Identifies the item across renders; unique in the list. |
| `meta` | `ReactNode` |  | A smaller line under the title, such as a time or an author. May hold a link. |
| `title` (required) | `ReactNode` |  | The item's first line, in semibold weight. May hold a link. |
| `tone` | `'stage' \| 'status' \| 'author' \| 'series' \| 'subject' \| 'collection' \| 'book' \| 'entryType' \| 'user' \| 'rating' \| 'neutral' \| 'success' \| 'warning' \| 'danger' \| 'info'` |  | Colour of the dot or icon, from the theme's `color.chip` text colours. Unset is `neutral`. |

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
| `theme.color.chip.collection.bg` | `rgba(91, 108, 2, 0.08)` | `rgba(132, 155, 17, 0.16)` |
| `theme.color.chip.collection.border` | `rgba(91, 108, 2, 0.22)` | `rgba(132, 155, 17, 0.3)` |
| `theme.color.chip.collection.text` | `#5b6c02` | `#b5c87d` |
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
| `theme.radius.md` | `8px` | `8px` |
| `theme.space.md` | `0.5rem` | `0.5rem` |
| `theme.space.xs` | `0.25rem` | `0.25rem` |
| `theme.space.xxl` | `1rem` | `1rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.16.0** (2026-12-04): New label tone `collection`, for a named, ordered list a thing has a place in (a reading list such as "The 100 Best Novels"), so it no longer has to borrow `subject` and look like a keyword. Olive (light text `#5b6c02`, dark `#b5c87d`), in the widest gap between the label hues: between `subject`'s amber and `author`'s green, far from `series`' blue, so the three read as different kinds in one suggestion list or row of filter chips. Text holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader` in both modes. No existing tone changes colour.
- **0.11.0** (2026-12-02): New `branches` on an item (`TimelineBranch[]`, type exported from `@korzun/design/component`): entries that join the line from the side, such as records merged into this one, ported from Bookplate's lineage merge rows. Each branch takes an item's `title`, `meta`, `description`, `icon` and `tone`, sits under the item's text as a nested `ol`, and joins the main line on a `radius.md` curve. On the last item the line runs on to its last branch. Items without branches render as before; the bottom spacing moved from the text column to the `li`, with the same result.
- **0.8.0** (2026-11-28): New `Timeline` (component): a vertical list of events from `items` (`key`, `title`, optional `meta`, `description`, `icon` (an icon component, drawn in place of the dot) and `tone` (a `Chip` tone, neutral when unset)), each node joined to the next by a line. The node stays beside the title's first line however the entry wraps. Display only; content may hold links. New `TimelineItem` type export. Titles are semibold. Takes a `ref` to the list.

<!-- /generated:changelog -->
