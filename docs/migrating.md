---
title: Migrating
description: A grep checklist for moving an app onto the library: patterns agents got wrong, each with its replacement.
category: Guide
---
# Migrating

Run these searches over an app after moving it onto the library, or after an
upgrade. Each pattern is something an agent wrote in a real migration while
the library already had a better way. Fix every hit with the replacement and
read the linked doc. When a later migration finds a new one, add a line here
and a rule in `AGENTS.md`.

## Checklist

- `from '@korzun/design/icon'` importing anything but `SpinnerIcon`, an `*EmojiIcon`, `IconProps` or the default prop sets, or `ChevronIcon`, `MoreIcon`, `BookIcon`, `DeviceIcon`: since 0.21.0 every drawn icon comes from `@korzun/design/icon/outline` or `/icon/filled` by its Tabler name. See [upgrading](upgrading.md) for the full rename table and a script.
- `onClick={() => navigate(`: navigation is `to` (a route) or `href` (any other URL), so the link is a real `<a>` that opens in a new tab. Button, Menu items, footer and page actions all take `to`; see [button](control/button.md), [menu](control/menu.md), [page-footer-actions](control/page-footer-actions.md) and [page-actions-bar](control/page-actions-bar.md).
- `<Button type="link"` inside a sentence, or `<Anchor` used as a link: a link inside text is [TextLink](control/text-link.md); `Anchor` is a page outline ([anchor](control/anchor.md)).
- `{open && <Modal` or `&& <ConfirmModal`: keep the modal mounted and toggle `open`; for fresh state on every open pass `keepMounted={false}`, and for a confirm per row open one modal for a target row. See [modal](control/modal.md) and [confirm-modal](control/confirm-modal.md).
- `HTMLDialogElement.prototype`: delete the `showModal`/`close` stubs; dialogs work in jsdom without them, and an open one is found by role. See [modal](control/modal.md) and [use-modal](control/use-modal.md).
- `surface="page"` on a control outside any `Page`: wrap that chrome in `<Surface depth={0}>` and drop the `surface` prop. See [surface](component/surface.md).
- `display: 'contents'` on a `<form>` around several cards: make the stack the form with `<Space as="form" direction="vertical" id="…">`, and put the submit in `Page` `footerActions` with `form`. See [space](component/space.md) and [patterns](patterns.md).
- `tone="status"` on a Chip: it is a deprecated alias; use `stage` for where an item is in a workflow the user moves it through, and a status tone (`success`, `warning`, `danger`, `info`, `neutral`) for health. See [chip](component/chip.md).
- `textTransform`: use `<Text uppercase>`. See [text](component/text.md).
- `wordBreak` or `overflowWrap`: use `<Text breakWords>`. See [text](component/text.md).
- `textDecoration`: a struck-out old value is `<Text as="del">`; a link is [TextLink](control/text-link.md). See [text](component/text.md).
- `fontFamily` with a mono font, or `textAlign`: use `<Text mono>` and `<Text align="center">`. See [text](component/text.md).
- `style={{ width:`: a progress fill is [ProgressBar](component/progress-bar.md); a full-width field is `fullWidth` on [text-input](control/text-input.md) and [combobox](control/combobox.md); a page column width is `theme.layout.pageWidth` (see [page](component/page.md)).
- `maxWidth: 800`: read `theme.layout.pageWidth` (and `pageWidthWide`) instead. See [page](component/page.md) and [tokens](tokens.md).
- A hidden `type="file"` input with a button that clicks it: use `<FileDrop variant="button">`; `takeFirst` keeps the first of a multi-file drop and `showRejections` shows the error. Tests upload through `data-testid="file-drop-input"`. See [file-drop](control/file-drop.md).
- A `RadioGroup` in a scroll box used to pick one item: use [PickList](control/pick-list.md). For pick-and-close, `onPick` acts at once; for pick-then-confirm, keep the choice in state and pass it as `selectedKey`, so the row shows selected and Tab lands there. A `RadioGroup` that is a form field (it submits with the form) stays a `RadioGroup`.
- A hand-drawn pull-to-refresh spinner: render [PullToRefreshIndicator](component/pull-to-refresh-indicator.md) with `usePullToRefresh`'s `phase` and `offset` (see [use-pull-to-refresh](hooks/use-pull-to-refresh.md)).
- `<MetaLine>`: if items run together, pass `separator="·"`. See [meta-line](component/meta-line.md).
- `div[role="button"]` in CSS or tests, or a test that expects a `DIV`: an action Button is a native `<button type="button">` since 0.9.0. Select it with `getByRole('button', { name })`, which never depended on the tag. See [button](control/button.md).
- A `Button` placed directly in a Card body or other block flow that was full width: it is as wide as its label now. Put it in a `Space` (`<Space justify="end">`, or `direction="vertical"` with `align="stretch"` to fill), or give it a width through `className`. See [button](control/button.md).
- `onClick={() => navigate(` on a `Chip`, `Card` or `CardRow`: they take `to` (a route) or `href` since 0.10.0, so the whole card is a real link; a linked `Card` needs a non-empty `title` (without one it renders no link and warns) and a `CardRow` needs `linkLabel` with `to`/`href`; a `Button` inside a linked `Card` still works on its own. A conditional link is a spread, `<Chip {...(path ? { to: path } : {})}>`. See [chip](component/chip.md), [card](component/card.md) and [card-row](component/card-row.md).
- A `Combobox` `onSelect` that looks the option back up by `value` (`items.find((i) => i.id === option.value)`): put the record in the option's `data` and `onSelect` hands it back typed. See [combobox](control/combobox.md).
- A hand-built grid of switches or checkboxes inside a `Card` (a settings toggle matrix): use `<Table variant="tiles">`. See [table](component/table.md).
- Several inline `CopyField`s stacked with width overrides to line them up: wrap them in `CopyFieldList`, which shares the label, value and actions columns. See [copy-field-list](control/copy-field-list.md) and [copy-field](control/copy-field.md).
- `{row && <Modal open={open}`: gating a modal on data is fine only if `row` cannot vanish while the modal is open; if it can, focus is lost, as with `{open && …}`, so keep the modal mounted and hold the last row in state. See [modal](control/modal.md).
- A literal `rem` passed to `maxHeight` (`PickList`, `Combobox`) or `minWidth` (`Table`): feed it from `useTheme()`, as ``maxHeight={`calc(${theme.layout.controlHeight} * 7)`}``. See [pick-list](control/pick-list.md), [combobox](control/combobox.md) and [table](component/table.md).
