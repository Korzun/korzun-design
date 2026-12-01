---
title: CopyFieldList
description: Aligns inline CopyFields in shared label, value and actions columns, so a list of settings rows reads as a table.
category: Inputs
---
# CopyFieldList

<!-- generated:import -->

`import { CopyFieldList, type CopyFieldListProps } from '@korzun/design/control'`

<!-- /generated:import -->

`CopyFieldList` wraps `CopyField`s so that their inline rows share three
columns: the labels, the values and the Copy buttons line up down the list, with
the label column as wide as the longest label. Use it for a settings card of feed
URLs or keys.

Use something else for: a single field (`CopyField` alone), or rows that edit
values (`FieldList`).

## Usage

### Columns

The label column fits its longest label, the value takes the rest and shrinks
with an ellipsis, and the actions column fits the widest set of buttons, with
each row's buttons at its end. The gap between columns and rows is `space.md`.

On a narrow screen the value shrinks first, then the label column, whose labels
end in an ellipsis (each keeps its full text in a `title`). The actions column
never shrinks, so the buttons never overlap a label.

### Mixed children

A stacked `CopyField` in the list spans all three columns, as a block. An inline
field with no `label` keeps an empty label cell (hidden from assistive tech), so
its value and buttons stay in their columns.

### Without subgrid

In a browser without CSS subgrid the list is a plain column of fields and each
inline row sizes its own columns, so nothing breaks but the alignment.

### Styling

`className` lands on the root `<div>`, and `ref` is that element.

## Do / don't

- Do give every inline field a `label` unless the value stands alone.
- Don't put anything but `CopyField`s in the list; other children land in the
  grid's cells.

<!-- generated:examples -->

## Examples

### Basic

Inline `CopyField`s inside a `CopyFieldList` share three columns, so the labels, the values and the Copy buttons line up down the list. A field without a label keeps an empty label cell, and a stacked field spans every column.

```tsx
import { Card } from '@korzun/design/component';
import { CopyField, CopyFieldList } from '@korzun/design/control';

export default function Basic() {
  return (
    <Card title="Connections">
      <CopyFieldList>
        <CopyField
          layout="inline"
          truncate="start"
          label="Default"
          value="https://projects.example.com/feeds/default/index.xml"
          copyLabel="Copy default URL"
        />
        <CopyField
          layout="inline"
          truncate="start"
          label="Staging environment"
          value="https://staging.example.com/feeds/team/index.xml"
          copyLabel="Copy staging URL"
        />
        <CopyField layout="inline" value="project-7f3k92ma" copyLabel="Copy project id" />
        <CopyField label="Webhook secret" value="whsec_example0000000000" copyLabel="Copy secret" />
      </CopyFieldList>
    </Card>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` |  | The `CopyField`s to align. Inline fields share three columns (label, value, actions); a stacked field spans all of them. |
| `className` | `string` |  | Extra class on the root, merged after the component's own. |
| `ref` | `Ref<HTMLDivElement>` |  | Ref to the root `<div>`. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

| Token | Light | Dark |
| --- | --- | --- |
| `theme.space.md` | `0.5rem` | `0.5rem` |

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.10.0** (2026-12-01): New `CopyFieldList` (control): wraps inline `CopyField`s in three shared columns (label, value, actions) so they line up, with each row's buttons at the end of the actions column. On a narrow screen the value shrinks first, then the label column (its labels end in an ellipsis); the actions column always holds its buttons, so they never overlap a label. An unlabelled inline field keeps an empty label cell, and a stacked field spans every column. Without subgrid support the fields stack as ordinary rows.

<!-- /generated:changelog -->
