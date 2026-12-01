---
title: Disabled
description: How disabled works: native fields leave the tab order, actions stay focusable with aria-disabled.
category: Guide
---
# Disabled

Disabled means two different things in this library, and the split is by what
the control is. Pick the rule by the control, not by taste.

## The rule

| Kind | Controls | How it is disabled | Tab order |
|---|---|---|---|
| Native field | `TextInput`, `Combobox` (its input), `Checkbox` and `CheckboxGroup`, `RadioGroup`, `Tabs` (each tab is a `<button>`) | the native `disabled` attribute | leaves it |
| Action | `Button` in every mode (action and `submit` are native `<button>`s, `to` and `href` are `<a>`s), `ConfirmModal`'s Confirm, `FileDrop` | `aria-disabled="true"` and `tabIndex={-1}` | leaves it (not a Tab stop), but can keep focus |
| Custom widget | `Select` (trigger), `Switch`, `Slider` (thumb) | `aria-disabled="true"` and `tabIndex={-1}`; `Select` and `Slider` also disable their hidden form input, so nothing is submitted | leaves it, can keep focus |

`TextArea` has no `disabled` prop. `SegmentedControl` has none either: its
`readOnly` shows the value and gives the segments `aria-disabled`, ignoring
clicks and keys. `Select`'s trigger is a `div role="button"`, not a native
control, so it follows the action form for the screen reader while still not
submitting, like a native field.

**Fields** are native: a disabled `<input>` is skipped by Tab, is not submitted
with its form, and ignores typing without any code from us.

**Actions** cannot be native, because a native `disabled` control drops focus
the moment it turns disabled. That is exactly when it happens most: you press a
Save button, it turns `loading`, and focus jumps to the page. An action stays
`aria-disabled` with `tabIndex={-1}` instead, so it is announced as disabled
and is not a Tab stop, but a focused one keeps its focus. Activation is blocked
in the handler (click, Enter, Space), never by the browser.

## What to do

- Use the component's `disabled` (or `loading`) prop. Don't set `disabled` or
  `tabIndex` on these controls yourself.
- A `submit` Button inside a form is blocked in its own click, which also
  covers Enter pressed in a field (the browser routes that through the default
  submit button). Guard your submit handler as well if it can run another way.
- While something is busy and its field should keep focus, use `readOnly`
  (`TextInput`) rather than `disabled`. `ConfirmModal`'s phrase field does this
  while `loading`.
- Disabled text such as an `error` or `help` message stays at full strength: fade
  the label and the field, never the explanation.

## Why not `aria-disabled` everywhere

A field that is only `aria-disabled` still accepts typing and still submits,
so every field would need its own blocking code. The native attribute does all
of it. Actions have no native equivalent to lose, so they take the
focus-preserving form.
