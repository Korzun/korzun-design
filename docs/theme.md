---
title: Theme
description: ThemeProvider, the light and dark themes, and createUseStyles for writing token-based styles.
category: Foundations
---
# Theme

<!-- generated:import -->

```ts
import {
  GlobalStyles,
  ThemeProvider,
  createUseStyles,
  darkTheme,
  labelTone,
  lightTheme,
  useTheme,
  useThemeGlobalStyles,
  useThemeSetting,
  type ChipColourway,
  type ChipTones,
  type LabelTone,
  type SpaceValue,
  type Theme,
  type ThemeExtension,
  type ThemeMode,
  type ThemeProviderProps,
  type ThemeSetting,
} from '@korzun/design/theme';
```

<!-- /generated:import -->

Every visual value comes from the theme. App styles use `createUseStyles` (the
same function react-jss exports, re-exported here) with a typed `theme`
argument. Don't add another CSS-in-JS library, and don't write literal colours,
spacing, font sizes, or radii.

Use something else for: a ready-made light/dark/auto picker (`ThemeSetting`),
the full list of token keys ([tokens](tokens.md)).

## Usage

### Setup

```tsx
<ThemeProvider identity={userId /* or null when signed out */}>
  <ToastProvider>{app}</ToastProvider>
</ThemeProvider>
```

- `ThemeProvider` renders `GlobalStyles`: the page background, the body font,
  a 16px input floor on iOS, scroll lock while a `<dialog>` is open, and the
  `theme-rotation` and `theme-slide-*` keyframes. Don't render
  `GlobalStyles` yourself, or `useThemeGlobalStyles()`, the hook it calls.
- `lightTheme` / `darkTheme` are the two concrete themes (for tests).

### `useThemeSetting()`

```ts
useThemeSetting(): [ThemeSetting, (setting: ThemeSetting) => void]
```

Returns `[setting, setSetting]`, where `ThemeSetting` is `'light' | 'dark' |
'auto'`. `'auto'` follows the OS `prefers-color-scheme` live. The
`ThemeSetting` component is a ready-made picker for it. Without a
`ThemeProvider` above it, the setter does nothing.

### `useTheme()`

```ts
useTheme(): Theme
```

Returns the current `Theme` object, for values needed outside a stylesheet.
`theme.colorScheme` is the mode it resolved to, `'light'` or `'dark'`.

### Moving an app onto the library theme

Replace the app's own provider with `ThemeProvider` and pass the app's tokens
through `extend`, one object per mode. Define it at module level: the theme is
rebuilt only when an object you pass changes, so an inline literal rebuilds it
on every render.

```tsx
// `cover` type-checks once `Theme` is augmented, as shown below.
const extend: { light: ThemeExtension; dark: ThemeExtension } = {
  light: { color: { brand: { default: '#7c3aed' } }, cover: { accent: '#db2777' } },
  dark: { color: { brand: { default: '#a78bfa' } }, cover: { accent: '#f472b6' } },
};

<ThemeProvider extend={extend}>{app}</ThemeProvider>
```

`ThemeExtension` is `Theme` with every key optional, recursively (it is
`DeepPartial<Theme>`, a helper type that is not exported). An extension is
merged deeply over the library's theme: a key you give replaces
that token, every other token stays, and arrays and strings are replaced whole.
Type the keys you add by augmenting `Theme`:

```ts
declare module '@korzun/design/theme' {
  interface Theme {
    cover: { accent: string };
  }
}
```

`ThemeExtension` (any part of `Theme`) types an extension object. Once `Theme`
is augmented, `cover` is required in `Theme` but optional in an extension, so
add the new keys to both modes.

### Adding a label tone

A label tone names a kind of thing (an author, a series, a collection). When an app
has a kind of thing that no library tone fits, it adds one: `labelTone(hue)` builds
the colourway for both modes from one OKLCH hue (0–360) by the rule below, add its
`light` and `dark` under `color.chip` through `extend`, and type the key by
augmenting `ChipTones`. `Chip`, `ChipsInput` and `Timeline` then take the new tone.

```tsx
import { labelTone, type ChipColourway, type ThemeExtension } from '@korzun/design/theme';

declare module '@korzun/design/theme' {
  interface ChipTones {
    podcast: ChipColourway;
  }
}

const podcast = labelTone(190);
const extend: { light: ThemeExtension; dark: ThemeExtension } = {
  light: { color: { chip: { podcast: podcast.light } } },
  dark: { color: { chip: { podcast: podcast.dark } } },
};

<ThemeProvider extend={extend}>{app}</ThemeProvider>; // then <Chip tone="podcast">
```

The rule, which every hue passes (`label-tone.test.ts` checks all 360):

| | Text | Tint (`bg`) | `border` |
|---|---|---|---|
| Light | The hue at OKLCH chroma 0.13, as light as it can be (from lightness 0.75 down) while holding 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader` | the text at 0.08 | the text at 0.22 |
| Dark | The hue at lightness 0.80, chroma 0.10, lighter only where that is needed for 4.5:1 on its tint over the dark surfaces | a mid-tone of the hue (lightness 0.65, chroma 0.15) at 0.16 | the mid-tone at 0.30 |

Chroma drops where a colour falls outside sRGB. Choose the hue so the new kind reads as its own: at least 25° from every label tone in use. The library's label hues are about: `entryType` 10, `rating` 39, `subject` 77, `collection` 120, `author` 160, `book` 215, `series` 254, `stage` 295, `user` 333 (and the status tones `danger` 24, `warning` 62, `success` 150, `info` 261). Choose by hue, never by copying hex values: the rule is what keeps a new tone legible in both modes. Pass a hue only; the rule fixes the rest.

### Writing styles

```ts
// style.ts, next to the component
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { applyTransparency } from '@korzun/design';

export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    padding: theme.space.md,
    backgroundColor: theme.color.bg.card,
  },
  highlight: { backgroundColor: applyTransparency(theme.color.brand.default, 0.12) },
  [theme.breakpoint.mobile]: { root: { padding: theme.space.sm } },
}));
```

- Style files are for padding, borders, backgrounds, and one-offs (borders come from the border tokens). Lay out with
  `Space` and set text with `Text`/`Heading`.
- `applyTransparency(color, alpha)` turns a hex or rgb token into an `rgba()`
  string. Use it for tints instead of writing an rgba literal.
- Media queries: use the `theme.breakpoint.mobile` / `.normal` strings as keys.

### Tokens

The token groups (`color`, `space`, `radius`, `fontSize`, `shadow`, `zIndex`,
`breakpoint` and the rest) are listed key by key in [tokens](tokens.md). Use the
semantic tokens, never the primitive `gray`, `blue` and `red` scales. Radii are
chosen by nesting depth; see [corners](corners.md).

| Group | Keys | Notes |
|---|---|---|
| `color.text` | `primary`, `secondary`, `muted`, `faint`, `description`, `onPrimary`, `onDanger` | `muted` for labels and meta, `faint` for placeholders |
| `color.bg` | `page`, `card`, `cardHeader`, `track`, `switchOff`, `input`, `footer`, `glass`, `glassFallback`, `glassActive`, `selected`, `hover`, `success`, `placeholder` | `cardHeader` is also the shaded-row and inset-box fill; `hover` is a translucent scrim |
| `color.border` | `default`, `strong`, `light`, `focus`, `hover`, `danger`, `glass`, `glassActive`, `faint`, `loading`, `success`, `section` | Cards and dividers use `strong`; inputs use `default`; `light` is a hairline rule inside a card |
| `color.brand` | `default`, `hover`, `active`, `light`, `outline`, `loading*`, `linkHover` | The primary action colour |
| `color.danger` | `default`, `hover`, `active`, `light`, `outline`, `loading*` | Destructive actions and errors |
| `color.success` | (a string) | Solid green |
| `color.warning` | (a string) | Solid amber |
| `color.info` | (a string) | Solid blue, the mode's `brand.default` |
| `color.chip.<tone>` | `{ text, bg, border }` for 15 tones (the `ChipTones` interface). Status tones: `success`, `warning`, `danger`, `info`, `neutral`. Label tones: `stage` (and its deprecated alias `status`), `author`, `series`, `subject`, `collection`, `book`, `entryType`, `user`, `rating` | Used by `Chip`, `ChipsInput` and `Timeline`; `neutral` and `collection` text hold 4.5:1 on their tint. An app adds its own with `labelTone` (below) |
| `color.overlay` | `backdrop` | Modal backdrop |
| `color.gray` / `blue` / `red` | primitive scales | Don't use these in app code; use the semantic tokens above |
| `space` | `xxxs` 0.1rem, `xxs` 0.125, `xs` 0.25, `sm` 0.375, `md` 0.5, `lg` 0.625, `xl` 0.75, `xxl` 1, `xxxl` 1.25, `xxxxl` 1.5, `xxxxxl` 2rem | `md` is the default gap between stacked fields |
| `radius` | `sm` 4px, `md` 8px, `lg` 16px, `circle`, `pill` | Chosen by nesting depth; see [corners](corners.md) |
| `fontSize` | `xxs` 0.6rem, `xs` 0.7, `sm` 0.75, `md` 0.875, `lg` 1, `xl` 1.25, `xxl` 1.75rem | Control text is `'0.80rem'`, the one sanctioned literal (already applied by `recipe.input` and Button) |
| `fontWeight` | `regular` 400, `medium` 500, `semibold` 600, `bold` 700, `extrabold` 800 | |
| `lineHeight` | `tight` 1, `body` 1.3 | |
| `letterSpacing` | `caps` 0.06em | Tracking for small uppercase text, such as `Chip size="xs"` |
| `fontFamily` | `body`, `mono` | |
| `shadow` | `card`, `cardStack`, `hoverLift`, `dangerStack`, `warningStack`, `brandStack`, `glass`, `glassActive` | Floating layers use `hoverLift` |
| `transition` | `fast`, `medium`, `slide`, `slow`, `spring` | Values like `'0.2s ease-in'` |
| `zIndex` | `behind`, `base`, `stack.{lo,md,hi}`, `header`, `sticky`, `toast` | |
| `breakpoint` | `mobile` (≤640px), `normal` | Media query strings |
| `layout` | `navHeightMobile`, `modalWidth`, `formWidth`, `pageWidth`, `pageWidthWide`, `controlHeight`, `floatingControlTopBase` | Measured chrome sizes and page column widths to lay out around |

### Recipes

Recipes are style fragments that you spread into a rule: `{ ...theme.recipe.input }`.

| Recipe | Gives you |
|---|---|
| `recipe.input` | Text-input chrome: font, `md` radius, border, hover and focus colours, iOS 16px floor; `&$danger` turns the border red if your sheet declares a `danger: {}` class |
| `recipe.label` | Field label: semibold, `md`, muted; `&$danger` is `color.text.danger` |
| `recipe.focusRing` | Transparent 2px outline; set `outlineColor: theme.color.brand.outline` on `'&:focus'` |
| `recipe.spinner` | 1em rotating box. `Spinner` is the normal way to show a spinner; use the recipe only for a custom rotating element |
| `recipe.glass` / `glassHighlight` | Frosted translucent surface (floating chrome) and its active state |
| `recipe.row` | The shaded field row a control sits in inside a card: `bg.cardHeader`, `md` corners, padding `md lg md sm`. Use it for custom rows next to form fields |
| `recipe.card.shell` / `header` / `footer` | The Card surface (`lg`), its header bar, and its footer bar |
| `recipe.modal.dialog` / `header` / `footer` | A `<dialog>` surface (`lg`, shared width, backdrop), its title, and its button bar |

Recipes that use `$name` references need an empty class with that name in the
same sheet (`danger: {}`).

Recipe corners are fixed, drawn for one depth. `recipe.row` has the `md`
corners of depth 1, a row inside a card. A custom row at another depth (on the
page, or two levels in) keeps the recipe and sets `style={{ borderRadius }}`
from `useSurfaceRadius()`, the radius where the row renders (see
[Surface](component/surface.md) and [corners](corners.md)).

## Do / don't

- Do style with `theme.*` tokens and `createUseStyles`.
- Do use `applyTransparency` for a tint instead of an rgba literal.
- Don't render `GlobalStyles` yourself; `ThemeProvider` does.
- Don't use the primitive `gray`, `blue` and `red` scales in app code.

<!-- generated:examples -->

## Examples

### Writing styles

`createUseStyles` takes a function of the typed `theme`, so spacing, colours and corners all come from tokens. `applyTransparency` tints a token, and the `theme.breakpoint.mobile` string keys a media query. The Button counts the picks the tinted row shows.

```tsx
import { applyTransparency } from '@korzun/design';
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  panel: {
    padding: theme.space.xxl,
    backgroundColor: theme.color.bg.card,
    border: `1px solid ${theme.color.border.strong}`,
    borderRadius: theme.radius.lg,
  },
  highlight: {
    padding: theme.space.md,
    backgroundColor: applyTransparency(theme.color.brand.default, 0.12),
    borderRadius: theme.radius.md,
  },
  [theme.breakpoint.mobile]: { panel: { padding: theme.space.md } },
}));

export default function Styles() {
  const styles = useStyle();
  const [picks, setPicks] = useState(0);
  return (
    <div className={styles.panel}>
      <Space direction="vertical" gap="md" align="start">
        <div className={styles.highlight}>
          <Text>Picked {picks} times</Text>
        </div>
        <Button onClick={() => setPicks((n) => n + 1)}>Pick</Button>
      </Space>
    </div>
  );
}
```

### Light, dark or auto

`useThemeSetting` returns the choice and its setter; `useTheme().colorScheme` is the mode it resolved to. Pass the app's root `ThemeProvider` an `identity` and the choice is saved for that user and restored when they return; with `null` it is saved for the device, and a user with no saved choice starts from the device's. Switch the identity below and the choice follows it.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { ThemeProvider, useTheme, useThemeSetting, type ThemeSetting } from '@korzun/design/theme';
import { useState } from 'react';

const settings: ThemeSetting[] = ['light', 'dark', 'auto'];

const Picker = ({ identity }: { identity: string | null }) => {
  const [setting, setSetting] = useThemeSetting();
  const theme = useTheme();
  return (
    <Space direction="vertical" gap="md" align="start">
      <Text tone="muted">
        {identity === null ? 'Signed out' : `Signed in as ${identity}`}: setting {setting}, mode{' '}
        {theme.colorScheme}
      </Text>
      <Space>
        {settings.map((next) => (
          <Button
            key={next}
            type={setting === next ? 'primary' : 'default'}
            onClick={() => setSetting(next)}
          >
            {next}
          </Button>
        ))}
      </Space>
    </Space>
  );
};

export default function Setting() {
  const [identity, setIdentity] = useState<string | null>('ada');
  return (
    <ThemeProvider identity={identity}>
      <Space direction="vertical" gap="lg" align="start">
        <Picker identity={identity} />
        <Space>
          <Button onClick={() => setIdentity(identity === null ? 'ada' : null)}>
            {identity === null ? 'Sign in' : 'Sign out'}
          </Button>
        </Space>
      </Space>
    </ThemeProvider>
  );
}
```

### Values outside a stylesheet

`useTheme` returns the current `Theme` for a value a stylesheet cannot take, such as a label or a chart option. `lightTheme` and `darkTheme` are the two concrete themes, handy in tests. Pick one to read the same tokens from it.

```tsx
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { darkTheme, lightTheme, useTheme } from '@korzun/design/theme';
import { useState } from 'react';

export default function Values() {
  const current = useTheme();
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const picked = mode === 'light' ? lightTheme : darkTheme;
  return (
    <Space direction="vertical" gap="md" align="start">
      <Text>Page background here: {current.color.bg.page}</Text>
      <Space>
        <Button type={mode === 'light' ? 'primary' : 'default'} onClick={() => setMode('light')}>
          lightTheme
        </Button>
        <Button type={mode === 'dark' ? 'primary' : 'default'} onClick={() => setMode('dark')}>
          darkTheme
        </Button>
      </Space>
      <Text tone="muted">
        {picked.colorScheme}: page {picked.color.bg.page}, text {picked.color.text.primary}
      </Text>
    </Space>
  );
}
```

### Extend the theme with app tokens

`extend` merges the app's own tokens over the library's, per mode: it can override a library token (here the brand colour) or add keys of your own. Type your keys by augmenting `Theme` with `declare module '@korzun/design/theme'`. Define the object once, at module level, so the theme is not rebuilt on every render.

```tsx
import { Space, Text } from '@korzun/design/component';
import {
  ThemeProvider,
  createUseStyles,
  type Theme,
  type ThemeExtension,
} from '@korzun/design/theme';

type AppTheme = Theme & { cover: { accent: string } };

// `cover` is not a key of `Theme` until the app augments it, so the compiler
// rejects it in a `ThemeExtension` literal; the cast says "I know" (a real app
// would augment `Theme` and need no cast).
const extend: { light: ThemeExtension; dark: ThemeExtension } = {
  light: {
    color: { brand: { default: '#7c3aed' } },
    cover: { accent: '#db2777' },
  } as ThemeExtension,
  dark: {
    color: { brand: { default: '#a78bfa' } },
    cover: { accent: '#f472b6' },
  } as ThemeExtension,
};

const useStyle = createUseStyles((theme: AppTheme) => ({
  swatch: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.md,
    border: `1px solid ${theme.color.border.default}`,
  },
  brand: { backgroundColor: theme.color.brand.default },
  accent: { backgroundColor: theme.cover.accent },
}));

const Swatches = () => {
  const styles = useStyle();
  return (
    <Space gap="md" align="center">
      <div className={`${styles.swatch} ${styles.brand}`} />
      <Text tone="muted">brand (overridden)</Text>
      <div className={`${styles.swatch} ${styles.accent}`} />
      <Text tone="muted">cover.accent (added)</Text>
    </Space>
  );
};

export default function Extend() {
  return (
    <ThemeProvider extend={extend}>
      <Swatches />
    </ThemeProvider>
  );
}
```

### Add a label tone

`labelTone(hue)` builds a chip colourway for both modes from one OKLCH hue (0–360) by the library's rule, so its text holds 4.5:1 on its tint over every surface, light and dark. Pass its `light` and `dark` through `extend` under `color.chip`, type the key by augmenting `ChipTones` with `declare module '@korzun/design/theme'`, and every component that takes a `ChipTone` (Chip, ChipsInput, Timeline) takes the new tone. Pick a hue at least 25° from the label tones already in use.

```tsx
import { Chip, Space, type ChipTone } from '@korzun/design/component';
import { ThemeProvider, labelTone, type ThemeExtension } from '@korzun/design/theme';

// A real app types the key once, and needs no casts below:
//   declare module '@korzun/design/theme' {
//     interface ChipTones { podcast: ChipColourway }
//   }
const podcast = labelTone(190);

const extend = {
  light: { color: { chip: { podcast: podcast.light } } },
  dark: { color: { chip: { podcast: podcast.dark } } },
} as { light: ThemeExtension; dark: ThemeExtension };

export default function AddLabelTone() {
  return (
    <ThemeProvider extend={extend}>
      <Space wrap>
        <Chip tone={'podcast' as ChipTone}>In Our Time</Chip>
        <Chip tone="series">Discworld</Chip>
        <Chip tone="book">Middlemarch</Chip>
      </Space>
    </ThemeProvider>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` (required) | `ReactNode` |  | The app. |
| `extend` | `{ light?:` [ThemeExtension](#types)`; dark?:` [ThemeExtension](#types)`; }` |  | Tokens of the app's own, merged over the library's theme for each mode: any part of `Theme`, overriding a library token or adding a new key (type new keys by augmenting `Theme`). Define the object once, at module level: the theme is rebuilt only when an object you pass changes. |
| `identity` | `string \| null` | `null` | Whose light, dark or auto choice this is, for example the signed-in user's id. With `null` (the default) the choice is saved for the whole device in `localStorage` under `theme-setting`. With an identity it is saved per user under `theme-setting:<identity>` and restored when they return; a user with no saved choice starts from the device's. |

### ChipColourway

One chip colourway: text, tint and border. Every `theme.color.chip` tone is one.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `bg` (required) | `string` |  |  |
| `border` (required) | `string` |  |  |
| `text` (required) | `string` |  |  |

### ChipTones

The chip colourways, `theme.color.chip`: one `{ text, bg, border }` per tone, and the list `ChipTone` is drawn from. Label tones name a kind of thing; status tones report a state. An app adds a label tone of its own by augmenting this interface and passing the colours through `ThemeProvider extend`, built with `labelTone(hue)` so they follow the library's rule (see "Adding a label tone" in the theme docs).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `author` (required) | [ChipColourway](#chipcolourway) |  |  |
| `book` (required) | [ChipColourway](#chipcolourway) |  |  |
| `collection` (required) | [ChipColourway](#chipcolourway) |  | Label tone for a named, ordered list a thing has a place in (a reading list, a collection), as opposed to a `series` or a `subject` keyword. Built by `labelTone(120)`. |
| `danger` (required) | [ChipColourway](#chipcolourway) |  |  |
| `entryType` (required) | [ChipColourway](#chipcolourway) |  |  |
| `info` (required) | [ChipColourway](#chipcolourway) |  |  |
| `neutral` (required) | [ChipColourway](#chipcolourway) |  |  |
| `rating` (required) | [ChipColourway](#chipcolourway) |  |  |
| `series` (required) | [ChipColourway](#chipcolourway) |  |  |
| `stage` (required) | [ChipColourway](#chipcolourway) |  | Label tone for where an item is in a workflow the user moves it through (draft, in review, published). |
| `status` (required) | [ChipColourway](#chipcolourway) |  | **Deprecated.** |
| `subject` (required) | [ChipColourway](#chipcolourway) |  |  |
| `success` (required) | [ChipColourway](#chipcolourway) |  |  |
| `user` (required) | [ChipColourway](#chipcolourway) |  |  |
| `warning` (required) | [ChipColourway](#chipcolourway) |  |  |

### LabelTone

A label tone for both modes, as `labelTone` builds it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `dark` (required) | [ChipColourway](#chipcolourway) |  |  |
| `light` (required) | [ChipColourway](#chipcolourway) |  |  |

### Theme

The token object that `useTheme` returns and `createUseStyles` passes to a style function. Every key is described in [tokens](tokens.md).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `breakpoint` (required) | `{ mobile: string; normal: string; }` |  |  |
| `color` (required) | `{ gray, blue, red, text, bg, border, success, warning, info, brand, danger, overlay, code, chip }` |  |  |
| `colorScheme` (required) | `'light' \| 'dark'` |  |  |
| `fontFamily` (required) | `{ body: string; mono: string; }` |  |  |
| `fontSize` (required) | `{ xxs: string; xs: string; sm: string; md: string; lg: string; xl: string; xxl: string; }` |  |  |
| `fontWeight` (required) | `{ regular: number; medium: number; semibold: number; bold: number; extrabold: number; }` |  |  |
| `layout` (required) | `{ navHeightMobile, modalWidth, formWidth, pageWidth, pageWidthWide, controlHeight, floatingControlTopBase }` |  |  |
| `letterSpacing` (required) | `{ caps: string; }` |  | Tracking for small uppercase text, such as a `Chip` with `size="xs"`. |
| `lineHeight` (required) | `{ tight: number; body: number; }` |  |  |
| `radius` (required) | `{ sm: string; md: string; lg: string; circle: string; pill: string; }` |  |  |
| `recipe` (required) | `{ input, focusRing, label, spinner, glass, glassHighlight, row, codeBlock, inlineCode, codeColours, modal, card }` |  |  |
| `shadow` (required) | `{ card, cardStack, hoverLift, dangerStack, warningStack, brandStack, glass, glassActive }` |  |  |
| `space` (required) | `{ xxxs, xxs, xs, sm, md, lg, xl, xxl, xxxl, xxxxl, xxxxxl }` |  |  |
| `transition` (required) | `{ fast: string; medium: string; slide: string; slow: string; spring: string; }` |  |  |
| `zIndex` (required) | `{ behind: number; base: number; stack: { … }; header: number; sticky: number; toast: number; }` |  |  |

### Types

```ts
/** A rem length, so a space value can feed props that only accept rem (Popover `gap`). */
type SpaceValue = `${number}rem`;
/** What `ThemeProvider`'s `extend` takes for one mode: `Theme` with every key optional, recursively (that is what `DeepPartial<Theme>` means), merged over the library's tokens. Arrays and strings are replaced whole. Add keys of your own by augmenting `Theme`. */
type ThemeExtension = DeepPartial<Theme>;
type ThemeMode = 'light' | 'dark';
/** The user's appearance choice; `'auto'` follows the operating system. */
type ThemeSetting = 'light' | 'dark' | 'auto';
```

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

This module has no styles of its own.

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.20.0** (2026-12-06): `warning` now works like `danger`. On `default` it keeps the usual fill, no longer the warning chip's tint, with a solid `color.warning` border, a new `color.text.warning` label (`#A16207` in light, 4.9:1 on white, a shade darker than the border), and a new `shadow.warningStack` (the warning colour at 10% in light, as `dangerStack` is red). On `primary` it is a solid `color.warning` fill with dark text, from the new `color.text.onWarning` token. A theme passed to `ThemeProvider` in full now needs the three new tokens.
- **0.16.0** (2026-12-04): New label tone `collection`, for a named, ordered list a thing has a place in (a reading list such as "The 100 Best Novels"), so it no longer has to borrow `subject` and look like a keyword. Olive (light text `#5b6c02`, dark `#b5c87d`), in the widest gap between the label hues: between `subject`'s amber and `author`'s green, far from `series`' blue, so the three read as different kinds in one suggestion list or row of filter chips. Text holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader` in both modes. No existing tone changes colour.
- **0.16.0** (2026-12-04): New `labelTone(hue)`: builds a label tone for both modes from one OKLCH hue by a fixed rule (light text as light as 4.5:1 allows at chroma 0.13, tint 0.08 and border 0.22; dark text at lightness 0.80, chroma 0.10, tint 0.16 and border 0.30 of a mid-tone), which every hue passes. `collection` is `labelTone(120)`. An app adds a label tone of its own by passing it through `ThemeProvider extend` under `color.chip` and augmenting the new exported `ChipTones` interface (what `theme.color.chip` and `ChipTone` are now drawn from); `Chip`, `ChipsInput` and `Timeline` then take it. Also exported: `ChipColourway` (`{ text, bg, border }`) and `LabelTone` (`{ light, dark }`). Before, the tone list was closed. See "Adding a label tone" in the theme docs.
- **0.10.0** (2026-12-01): New token `letterSpacing.caps` (`0.06em`), the tracking for small uppercase text, in both modes and overridable through `extend`.
- **0.9.0** (2026-11-30): New layout tokens `layout.pageWidth` (`800px`) and `layout.pageWidthWide` (`1400px`): `Page`'s two column widths, now overridable through `ThemeProvider`'s `extend`.
- **0.8.0** (2026-11-28): With no `identity` the light/dark/auto choice is now saved for the device (`theme-setting`); signed in, it is saved per user as before, a user with no saved choice starts from the device's, and signing out returns to the device's choice instead of `'auto'`.
- **0.8.0** (2026-11-28): New `extend` ({ light, dark }): the app's own tokens, merged deeply over the library's theme for each mode, to override a library token or add keys (type them by augmenting `Theme`). Define it at module level; the theme is rebuilt only when an object you pass changes. New `ThemeExtension` type export.
- **0.8.0** (2026-11-28): New token `color.text.danger` (light `#B42318`, dark `red[400]`): error text at 4.5:1 or more on `bg.page`, `bg.card` and `bg.cardHeader`. The `TextInput` `error` message uses it (`chip.danger.text` was 3.96:1 on the shaded row in light mode); `chip.danger.text` is unchanged.
- **0.8.0** (2026-11-28): The `$danger` state of `recipe.label` (an invalid label, which `TextInput`, `TextArea` and `NumberInput` apply) is `color.text.danger` instead of the paler `danger.default` (about 2.8:1 on the shaded row), so the three match.
- **0.7.0** (2026-11-28): **Breaking:** `size.metadataValue` (and the `size` group) is removed; `MetadataList` was its only user.
- **0.7.0** (2026-11-28): New `color.code` palette (foreground, keyword, string, function, parameter, constant, punctuation, comment, link) for syntax colours, and `recipe.codeBlock`, `recipe.inlineCode` and `recipe.codeColours` (the ten `--code-*` variables Shiki's css-variables theme reads, from `color.code`) for code rendered outside `CodeBlock` and `Code`.
- **0.7.0** (2026-11-28): `GlobalStyles` (rendered by `ThemeProvider`) ships the reset the components are drawn against: every element is `box-sizing: border-box` with no default margin or padding, as in Bookplate's and Scribe's `index.html`. Without it a text field was 51px tall instead of `layout.controlHeight` (33px). An app that already carries this reset sees no change; one that relied on browser default margins (`p`, `h1`, `ul`) loses them.
- **0.7.0** (2026-11-28): `color-scheme` is set on `html` as well as `body`. With body alone the root's scheme was `normal`, so in dark mode the page scrollbar stayed light and an iframe whose document uses `GlobalStyles` (or is still loading) painted an opaque white box.
- **0.7.0** (2026-11-28): The unchecked track is the new `color.bg.switchOff` token (`#868686` light, `#6E7480` dark), about 3:1 on `bg.page`, `bg.card` and `bg.cardHeader`; it was `border.default` (1.16:1 on a shaded row). The loading spinner on an unchecked track is now the thumb colour.
- **0.7.0** (2026-11-28): Dark `color.border.light` is `#333439` (was `#2B2C30`, 1.10:1 on `bg.page` and 1.23:1 on `bg.card`, so hairline rules all but vanished); it is now 1.24:1 and 1.39:1, at or above light mode's step. A loading `Select`'s border in dark is a shade lighter. Light is unchanged.
- **0.7.0** (2026-11-28): `color.chip.neutral` text is a step stronger, so a neutral Tag or chip holds 4.5:1 on its tint over `bg.page`, `bg.card` and `bg.cardHeader`: light `#5E5E5E` (was `#6E6E6E`, 4.0:1 over `cardHeader`), dark `#A8ADB6`, the mode's `text.description` (was `#9CA1AB`, 4.47:1 over `page`). Fill and border are unchanged.
- **0.6.0** (2026-11-26): New `theme.layout.formWidth` (`400px`): the width of a standalone form column such as sign-in, narrower than a dialog.
- **0.2.0** (2026-11-21): New `fontWeight.regular` (400) token.
- **0.1.0** (2026-11-21): `Tag` status tones: `success`, `warning` (yellow, stronger fill), `danger`, `info` (brand blue). New `color.warning` and `color.info` solid colours. Status tones report state; label tones name things. No visual change to existing tags.
- **0.0.6** (2026-11-21): New `theme.recipe.row`: the shaded field row (`bg.cardHeader`, `radius.md`, padding `md lg md sm`), for custom rows beside form fields. `Switch`'s horizontal layout now uses it and looks the same.
- **0.0.3** (2026-11-21): New `color.chip.neutral` token: a quiet grey built from each mode's muted text colour (light 0.08 / 0.22 alphas, dark 0.16 / 0.30, matching the other chips in each mode).
- **0.0.1** (2026-11-15): Theme tokens and light/dark themes; `ThemeProvider` takes an `identity` prop (replaces Bookplate's token coupling).

<!-- /generated:changelog -->
