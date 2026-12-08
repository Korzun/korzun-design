---
title: Upgrading
description: Breaking changes by version, each with the exact renames and moves an app needs, and how to apply them.
category: Guide
---
# Upgrading

Breaking changes, newest first. Each section lists every rename and move an
app needs, and how to apply them. After upgrading, run `tsc`: an import this
guide missed fails as "has no exported member". Then run the
[migrating](migrating.md) checklist.

## 0.21.0: every icon is a Tabler icon, by its Tabler name

`@korzun/design/icon` used to hold 26 hand-picked Tabler drawings under names
of their own (`ChevronIcon`, `MoreIcon`) beside the full Tabler sets. Now every
Tabler drawing comes from `@korzun/design/icon/outline` (`<Name>Icon`) or
`@korzun/design/icon/filled` (`<Name>FilledIcon`), named after its Tabler
file, so one name always means one drawing. `@korzun/design/icon` keeps what
Tabler does not draw: `SpinnerIcon`, the five emoji icons (renamed
`*EmojiIcon`), `IconProps` and the default prop sets. The root
`@korzun/design` entry no longer exports the moved icons. See [icon](icon.md).

### Renames and moves

| Was, in `@korzun/design/icon` | Now | Import from | Looks |
|---|---|---|---|
| `AdjustmentsHorizontalIcon` | `AdjustmentsHorizontalIcon` | `icon/outline` | same |
| `AlertOctagonIcon` | `AlertOctagonFilledIcon` | `icon/filled` | redrawn by Tabler: slightly smaller octagon |
| `BookIcon` | `Book2Icon` | `icon/outline` | same |
| `BooksIcon` | `BooksIcon` | `icon/outline` | same |
| `CheckIcon` | `CheckFilledIcon` | `icon/filled` | same |
| `ChevronCircleIcon` | `CircleChevronRightIcon` | `icon/outline` | same |
| `ChevronIcon` | `ChevronRightIcon` | `icon/outline` | same |
| `CircleXIcon` | `CircleXFilledIcon` | `icon/filled` | same |
| `ClockIcon` | `ClockIcon` | `icon/outline` | same |
| `CopyIcon` | `CopyIcon` | `icon/outline` | same |
| `DeviceIcon` | `DeviceTabletIcon` | `icon/outline` | redrawn by Tabler: a wider tablet with square corners and a dot for the button |
| `DownloadIcon` | `DownloadIcon` | `icon/outline` | same |
| `EyeIcon` | `EyeIcon` | `icon/outline` | same |
| `EyeOffIcon` | `EyeOffIcon` | `icon/outline` | same |
| `HomeIcon` | `HomeIcon` | `icon/outline` | same |
| `InfoCircleIcon` | `InfoCircleFilledIcon` | `icon/filled` | same up to rounding |
| `KeyIcon` | `KeyIcon` | `icon/outline` | same |
| `ListCheckIcon` | `ListCheckIcon` | `icon/outline` | Tabler's: three checked rows; the old one had two |
| `MoreIcon` | `DotsIcon` | `icon/outline` | same |
| `RowRemoveIcon` | `RowRemoveIcon` | `icon/outline` | same |
| `SearchIcon` | `SearchIcon` | `icon/outline` | same |
| `SettingsIcon` | `SettingsIcon` | `icon/outline` | same |
| `UploadIcon` | `UploadIcon` | `icon/outline` | same |
| `UserIcon` | `UserIcon` | `icon/outline` | same |
| `UsersIcon` | `UsersIcon` | `icon/outline` | same |
| `XIcon` | `XIcon` | `icon/outline` | same |
| `HandLoveYouIcon` | `HandLoveYouEmojiIcon` | `icon` | same |
| `HandOkIcon` | `HandOkEmojiIcon` | `icon` | same |
| `HandPeaceIcon` | `HandPeaceEmojiIcon` | `icon` | same |
| `HandsClapIcon` | `HandsClapEmojiIcon` | `icon` | same |
| `ThumbDownIcon` | `ThumbDownEmojiIcon` | `icon` | same |

`SpinnerIcon`, `IconProps`, `defaultStrokeIconProps` and
`defaultFilledIconProps` are unchanged. Components that draw an icon of their
own (Button's chevron, Card's collapse toggle, toasts, copy buttons) moved with
the library and need no change.

### Applying it

Rename before moving imports. Several old names are also Tabler names for a
different drawing: `CheckIcon`, `BookIcon`, `AlertOctagonIcon`, `CircleXIcon`,
`InfoCircleIcon`, `HandLoveYouIcon` and `ThumbDownIcon` all exist in
`icon/outline`. An old `CheckIcon` import moved there unrenamed type-checks
but draws Tabler's outline check instead of the filled one.

1. Rename. This runs the renames above over `src/` (Perl, so it behaves the
   same on macOS and Linux); names that keep their name are not in it:

   ```sh
   grep -rlE '\b(AlertOctagon|Book|Check|ChevronCircle|Chevron|CircleX|Device|InfoCircle|More|HandLoveYou|HandOk|HandPeace|HandsClap|ThumbDown)Icon\b' src \
     | xargs -r perl -pi -e '
       s/\bAlertOctagonIcon\b/AlertOctagonFilledIcon/g;
       s/\bBookIcon\b/Book2Icon/g;
       s/\bCheckIcon\b/CheckFilledIcon/g;
       s/\bChevronCircleIcon\b/CircleChevronRightIcon/g;
       s/\bChevronIcon\b/ChevronRightIcon/g;
       s/\bCircleXIcon\b/CircleXFilledIcon/g;
       s/\bDeviceIcon\b/DeviceTabletIcon/g;
       s/\bInfoCircleIcon\b/InfoCircleFilledIcon/g;
       s/\bMoreIcon\b/DotsIcon/g;
       s/\b(HandLoveYou|HandOk|HandPeace|HandsClap|ThumbDown)Icon\b/$1EmojiIcon/g;'
   ```

   `-r` skips Perl when nothing matches. Check the diff for a name of the
   app's own that matched, such as a local `CheckIcon` component.
2. Move imports. In every `from '@korzun/design/icon'` (or root
   `@korzun/design`) import, move each name whose row says `icon/outline` to
   `from '@korzun/design/icon/outline'`, and each `icon/filled` one to
   `from '@korzun/design/icon/filled'`.
3. Run the app's formatter (`npm run lint:fix`, or `oxfmt` on `src`): moved
   imports usually leave import order or quote style off, and the lint check
   fails until it runs.
4. Run `tsc` and the tests. Look at screens that show `DeviceTabletIcon`,
   `ListCheckIcon` or `AlertOctagonFilledIcon`, whose drawings changed.
