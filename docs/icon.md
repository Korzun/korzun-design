---
title: Icons
description: Every Tabler icon, outline and filled, by its Tabler name, plus the spinner and emoji icons; all take the surrounding text colour and the shared IconProps.
category: Foundations
---
# Icons

<!-- generated:import -->

```ts
import {
  HandLoveYouEmojiIcon,
  HandOkEmojiIcon,
  HandPeaceEmojiIcon,
  HandsClapEmojiIcon,
  SpinnerIcon,
  ThumbDownEmojiIcon,
  defaultFilledIconProps,
  defaultStrokeIconProps,
  type IconProps,
} from '@korzun/design/icon';
```

<!-- /generated:import -->

Inline SVG icon components on a 24×24 view box. Each one paints in
`currentColor`, so it takes the text colour of wherever it sits, in both
themes, including hover and selected states. Put one inside a toned `Text`
(for example `tone="brand"` or `tone="danger"`) and it takes that tone
through `currentColor`.

Use something else for: a determinate progress mark (`ProgressCircle`), a
loading state on a button (`Button`'s `loading`, which draws the spinner for
you).

## Usage

### Where icons come from

Every drawn icon is a [Tabler](https://tabler.io/icons) icon (Tabler Icons
3.56.0, MIT licensed), named after its Tabler file, so one name always means
one drawing:

| Import | Contents | Name |
|---|---|---|
| `@korzun/design/icon/outline` | 5,543 stroke icons | Tabler's file name in PascalCase plus `Icon`: `arrow-up-right` → `ArrowUpRightIcon`, `a-b-2` → `AB2Icon` |
| `@korzun/design/icon/filled` | 1,373 filled icons | The same plus `FilledIcon`: `home` → `HomeFilledIcon` |
| `@korzun/design/icon` | what Tabler does not draw | `SpinnerIcon`, five `*EmojiIcon`s, `IconProps`, `defaultStrokeIconProps`, `defaultFilledIconProps` |

Find an icon by searching [tabler.io/icons](https://tabler.io/icons) and
converting its name, or by searching the entry's `index.d.ts`
(`node_modules/@korzun/design/dist/icon/outline/index.d.ts`), which lists
every icon with its Tabler name. Each icon is its own export and the package
has no side effects, so a bundler keeps only the icons you import. The root
`@korzun/design` entry exports `@korzun/design/icon` only, not the Tabler
sets.

Before 0.21.0, `@korzun/design/icon` had Tabler drawings under names of its
own (`ChevronIcon`, `MoreIcon`); [upgrading](upgrading.md) maps each to its
Tabler name.

### Props

Every icon takes the same `IconProps`, listed below. `defaultStrokeIconProps`
and `defaultFilledIconProps` are exported for building your own icon with the
same defaults.

### Sizing and colour

- Size with `width`/`height` props (`<HomeIcon width={14} height={14} />`), or
  with `height: '1em', width: '1em'` in a class so it scales with the text (this
  is what `Button` does for `prefix`/`suffix`).
- Colour by setting `color` on the icon or any ancestor. Don't pass `stroke` or
  `fill` colours; they bypass the theme.

### Passing icons to other components

Components take the icon **component**, never an element:

```tsx
<Button prefix={SearchIcon}>Search</Button>                 // ComponentType<IconProps>
<ConfirmModal icon={AlertOctagonFilledIcon} danger … />
const item: NavItem = { to: '/', label: 'Home', Icon: HomeIcon, active };
options={[{ value: 'grid', label: 'Grid', Icon: BooksIcon }]} // SegmentedControl
```

### Kinds of icon

- **Outline** icons draw strokes and take `stroke` and `strokeWidth`.
- **Filled** icons (`*FilledIcon`) ignore `stroke` and `strokeWidth`.
- **Emoji** icons (`HandLoveYouEmojiIcon`, `HandOkEmojiIcon`,
  `HandPeaceEmojiIcon`, `HandsClapEmojiIcon`, `ThumbDownEmojiIcon`) draw the
  platform's colour-emoji glyph as an alpha mask over `currentColor`, so they
  recolour like the others but their exact shape depends on the OS emoji font.
  They ignore `fill`, `stroke` and `strokeWidth`. The docs site shows them as
  a grid.
- `SpinnerIcon` is a quarter arc that **does not spin by itself**; use
  `Spinner` (component) for a ready-made loader, not a hand-built
  `SpinnerIcon`:

```tsx
<Spinner label="Loading books" />
```

### Common meanings

The library, its examples and Bookplate use these icons for these meanings;
use the same ones for the same meaning in an app.

| Meaning | Icon | Import from |
|---|---|---|
| Success, done | `CheckFilledIcon` | `icon/filled` |
| Danger, warning; confirm modals | `AlertOctagonFilledIcon` | `icon/filled` |
| Info | `InfoCircleFilledIcon` | `icon/filled` |
| Clear, error | `CircleXFilledIcon` | `icon/filled` |
| Close, dismiss, error toast | `XIcon` | `icon/outline` |
| Overflow menu | `DotsIcon` | `icon/outline` |
| Next, expand; rotate via `className` for other directions | `ChevronRightIcon` | `icon/outline` |
| Card's collapse toggle | `CircleChevronRightIcon` | `icon/outline` |
| Copy to clipboard | `CopyIcon` | `icon/outline` |
| Show or hide a value | `EyeIcon`, `EyeOffIcon` | `icon/outline` |
| Search | `SearchIcon` | `icon/outline` |
| Settings | `SettingsIcon` | `icon/outline` |
| Filters | `AdjustmentsHorizontalIcon` | `icon/outline` |
| Download, upload | `DownloadIcon`, `UploadIcon` | `icon/outline` |
| Ratings 1 to 5 ("Bad" to "Love") | `ThumbDownEmojiIcon`, `HandOkEmojiIcon`, `HandPeaceEmojiIcon`, `HandsClapEmojiIcon`, `HandLoveYouEmojiIcon` | `icon` |

## Do / don't

- Do pass `aria-hidden` when the icon sits next to a text label.
- Do give a standalone meaningful icon `role` and `aria-label`.
- Don't pass `<Icon />` elements where a component is expected.
- Don't draw an icon of your own when Tabler has one; import it by its Tabler name.
- Don't import from icon file paths; only `@korzun/design/icon`,
  `@korzun/design/icon/outline` and `@korzun/design/icon/filled` are exported.

<!-- generated:examples -->

## Examples

### Basic

An icon next to a text label is decorative, so it takes `aria-hidden`. A standalone icon that carries meaning takes `role="img"` and an `aria-label`. The button flips the state, and both icons follow it.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { AlertOctagonFilledIcon, CheckFilledIcon } from '@korzun/design/icon/filled';
import { useState } from 'react';

export default function Basic() {
  const [valid, setValid] = useState(true);
  const Icon = valid ? CheckFilledIcon : AlertOctagonFilledIcon;
  return (
    <Space direction="vertical" gap="md" align="start">
      <Text size="sm" tone="muted">
        Decorative, beside a label
      </Text>
      <Space gap="xs">
        <Icon width={15} height={15} aria-hidden />
        <Text>{valid ? 'Book is valid' : 'Book has problems'}</Text>
      </Space>
      <Text size="sm" tone="muted">
        Standalone, named for screen readers
      </Text>
      <Icon width={24} height={24} role="img" aria-label={valid ? 'Valid' : 'Has problems'} />
      <Space>
        <Button onClick={() => setValid(!valid)}>
          {valid ? 'Mark as broken' : 'Mark as valid'}
        </Button>
      </Space>
    </Space>
  );
}
```

### Size and colour

Size an icon with `width` and `height`, or give it `1em` in a class so it scales with the text around it. Colour comes from `color` on the icon or any ancestor; pass no `stroke` or `fill` colour.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { HomeIcon, SearchIcon, SettingsIcon } from '@korzun/design/icon/outline';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  scaled: { height: '1em', width: '1em' },
  brand: { color: theme.color.brand.default },
  danger: { color: theme.color.danger.default },
}));

const sizes = [16, 24, 32] as const;

export default function SizeAndColour() {
  const styles = useStyle();
  const [danger, setDanger] = useState(false);
  return (
    <Space direction="vertical" gap="lg" align="start">
      <Space gap="lg">
        {sizes.map((size) => (
          <Space direction="vertical" key={size} gap="xs" align="center">
            <HomeIcon width={size} height={size} aria-hidden />
            <Text size="sm" tone="muted">
              {size}px
            </Text>
          </Space>
        ))}
      </Space>
      <Space gap="xs">
        <SearchIcon className={styles.scaled} aria-hidden />
        <Text size="lg">Scales with this text</Text>
      </Space>
      <Space gap="xs" className={danger ? styles.danger : styles.brand}>
        <SettingsIcon aria-hidden />
        <Text>{danger ? 'Colour set to danger' : 'Colour set to brand'}</Text>
      </Space>
      <Space>
        <Button onClick={() => setDanger(!danger)}>Switch colour</Button>
      </Space>
    </Space>
  );
}
```

### Stroke width and icon kinds

`strokeWidth` thickens a stroke icon. Filled icons such as `CheckFilledIcon` and the emoji icons such as `HandOkEmojiIcon` ignore it. The button steps the width.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { HandOkEmojiIcon } from '@korzun/design/icon';
import { CheckFilledIcon } from '@korzun/design/icon/filled';
import { SearchIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

const widths = [1, 2, 3] as const;

export default function Stroke() {
  const [strokeWidth, setStrokeWidth] = useState<number>(2);
  return (
    <Space direction="vertical" gap="lg" align="start">
      <Space gap="xl">
        <Space direction="vertical" gap="xs" align="center">
          <SearchIcon width={32} height={32} strokeWidth={strokeWidth} aria-hidden />
          <Text size="sm" tone="muted">
            Stroke
          </Text>
        </Space>
        <Space direction="vertical" gap="xs" align="center">
          <CheckFilledIcon width={32} height={32} strokeWidth={strokeWidth} aria-hidden />
          <Text size="sm" tone="muted">
            Filled
          </Text>
        </Space>
        <Space direction="vertical" gap="xs" align="center">
          <HandOkEmojiIcon width={32} height={32} strokeWidth={strokeWidth} aria-hidden />
          <Text size="sm" tone="muted">
            Emoji
          </Text>
        </Space>
      </Space>
      <Space>
        {widths.map((width) => (
          <Button
            key={width}
            type={strokeWidth === width ? 'primary' : 'default'}
            onClick={() => setStrokeWidth(width)}
          >
            {`strokeWidth ${width}`}
          </Button>
        ))}
      </Space>
    </Space>
  );
}
```

### Passing icons to components

Components take the icon component, never an element: `prefix={SearchIcon}`, not `prefix={<SearchIcon />}`. A Button sizes the icon to its text itself.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { ChevronRightIcon, SearchIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function InComponents() {
  const [searches, setSearches] = useState(0);
  const [pages, setPages] = useState(1);
  return (
    <Space direction="vertical" gap="md" align="start">
      <Space>
        <Button prefix={SearchIcon} onClick={() => setSearches((n) => n + 1)}>
          Search
        </Button>
        <Button suffix={ChevronRightIcon} onClick={() => setPages((n) => n + 1)}>
          Next page
        </Button>
      </Space>
      <Text tone="muted">
        Searches: {searches}, page {pages}
      </Text>
    </Space>
  );
}
```

### Every Tabler icon

`@korzun/design/icon/outline` and `@korzun/design/icon/filled` carry all of Tabler's icons, named after their Tabler file: `heart` is `HeartIcon` in outline and `HeartFilledIcon` in filled. The button swaps the set.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { BellFilledIcon, HeartFilledIcon, StarFilledIcon } from '@korzun/design/icon/filled';
import { BellIcon, HeartIcon, StarIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

const outline = [
  ['HeartIcon', HeartIcon],
  ['StarIcon', StarIcon],
  ['BellIcon', BellIcon],
] as const;
const filled = [
  ['HeartFilledIcon', HeartFilledIcon],
  ['StarFilledIcon', StarFilledIcon],
  ['BellFilledIcon', BellFilledIcon],
] as const;

export default function TablerSets() {
  const [isFilled, setFilled] = useState(false);
  const icons = isFilled ? filled : outline;
  return (
    <Space direction="vertical" gap="lg" align="start">
      <Space gap="xl">
        {icons.map(([name, Icon]) => (
          <Space direction="vertical" key={name} gap="xs" align="center">
            <Icon width={32} height={32} aria-hidden />
            <Text size="sm" tone="muted">
              {name}
            </Text>
          </Space>
        ))}
      </Space>
      <Space>
        <Button onClick={() => setFilled(!isFilled)}>
          {isFilled ? 'Show outline' : 'Show filled'}
        </Button>
      </Space>
    </Space>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

Props shared by every icon component.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `aria-hidden` | `boolean \| 'true' \| 'false'` |  | Pass it for a decorative icon next to a text label. It is not set unless you pass it. |
| `aria-label` | `string` |  | Accessible name for a meaningful standalone icon; pair it with `role="img"`. |
| `className` | `string` | `''` | Class on the `<svg>`, for size, colour (`color: …`) or animation. |
| `fill` | `string` |  | Unset, it follows the icon: unfilled for a stroke icon, the text colour for a filled one. Ignored by `SpinnerIcon` and the emoji icons. A colour passed here bypasses the theme. |
| `height` | `number` | `24` | Height in pixels. Set it together with `width`. A `className` with CSS `width` and `height` overrides both. |
| `role` | `string` |  | `'img'` for a meaningful standalone icon, `'status'` for a loading spinner. |
| `stroke` | `string` | `'currentColor'` | Stroke colour, for stroke icons only. A colour passed here bypasses the theme. |
| `strokeWidth` | `number` | `2` | Stroke width, for stroke icons only; filled and emoji icons ignore it. |
| `width` | `number` | `24` | Width in pixels. Set it together with `height`. A `className` with CSS `width` and `height` overrides both. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

This module has no styles of its own.

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.21.0** (2026-12-08): Breaking: every drawn icon is now a Tabler icon under its Tabler name. New entry points `@korzun/design/icon/outline` and `@korzun/design/icon/filled` carry all of Tabler Icons 3.56.0 (MIT): 5,543 outline icons as `<Name>Icon` and 1,373 filled icons as `<Name>FilledIcon`, named after Tabler's file names (`arrow-up-right` is `ArrowUpRightIcon`, filled `home` is `HomeFilledIcon`). They take `IconProps`, and a bundler keeps only the icons used. The 26 Tabler drawings `@korzun/design/icon` had under names of its own moved there, some renamed: `ChevronIcon` is `ChevronRightIcon`, `MoreIcon` is `DotsIcon`, `CheckIcon` is `CheckFilledIcon`, `BookIcon` is `Book2Icon`, and so on. `DeviceTabletIcon`, `ListCheckIcon` and `AlertOctagonFilledIcon` now use Tabler's current drawings, which differ a little. The emoji icons are renamed `*EmojiIcon` (`HandOkEmojiIcon`), so no name is shared between entry points. `@korzun/design/icon` and the root entry keep `SpinnerIcon`, the emoji icons, `IconProps` and the default prop sets. New doc `docs/upgrading.md` has the full rename table and a script to apply it. Tabler's licence ships as `src/icon/TABLER-LICENSE`; `scripts/icons/tabler.mjs` regenerates the sets from a Tabler download. New gallery example, "Every Tabler icon".
- **0.8.0** (2026-11-28): New `CopyIcon`, `DownloadIcon`, `EyeIcon` and `EyeOffIcon` (Tabler outline icons).

<!-- /generated:changelog -->
