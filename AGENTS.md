# @korzun/design: guide for coding agents

This package's API is **not in your training data**. Don't guess props from
other libraries such as MUI, Chakra, or shadcn. Before using a module, read its
doc in `docs/`. The doc paths below are relative to this file, so in a
consuming app they are under `node_modules/@korzun/design/`.

The same docs are on the docs site, https://korzun.github.io/korzun-design/,
with an index for agents at https://korzun.github.io/korzun-design/llms.txt.

To load this guide in a consuming app, add this line to its `CLAUDE.md` or
`AGENTS.md`:

```
@node_modules/@korzun/design/AGENTS.md
```

## Setup

- React 19 with react-jss. Peers: `react`, `react-dom`, `react-jss`, `classnames`,
  `react-router`.
- Wrap the app once: `<ThemeProvider identity={userIdOrNull}><ToastProvider>…`.
  `ThemeProvider` renders the global styles itself.
- Routing components (`BackButton`, `Page back`, the navs) need a react-router
  router above them.

## Imports

| Import                        | Contents                                                                                                                                                                                                                                                                                                                       |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@korzun/design/theme`        | `ThemeProvider`, `useTheme`, `useThemeSetting`, `createUseStyles`, `Theme`, `lightTheme`, `darkTheme`                                                                                                                                                                                                                          |
| `@korzun/design/control`      | buttons, inputs, select, switch, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Tabs`, `CopyField`, `CopyFieldList`, `FileDrop`, `Combobox`, segmented control, popover, `ConfirmModal`, `Modal`, `useModal`, page actions, `Anchor`, `Slider`, `TextLink`, `PickList`                                                            |
| `@korzun/design/component`    | `Page`, `DocumentTitleProvider`, `Alert`, `Card` family, `Space`, `Text`, `Heading`, `Code`, `CodeBlock`, `EmptyState`, `ErrorMessage`, `Spinner`, `ProgressBar`, `PixelBackground`, `pixelPalette`, `PullToRefreshIndicator`, `Table`, `Chip`, `Timeline`, `StickyBar`, `Lightbox`, metadata, navs, `ThemeSetting`, `TopFade` |
| `@korzun/design/icon`         | `SpinnerIcon`, `*EmojiIcon` components, `IconProps`; every drawn icon is in the two Tabler entries below                                                                                                                                                                                                                       |
| `@korzun/design/icon/outline` | Every Tabler outline icon (5,543) as `<Name>Icon`, such as `ArrowUpRightIcon`; see `docs/icon.md`                                                                                                                                                                                                                              |
| `@korzun/design/icon/filled`  | Every Tabler filled icon (1,373) as `<Name>FilledIcon`, such as `HomeFilledIcon`                                                                                                                                                                                                                                               |
| `@korzun/design/toast`        | `ToastProvider`, `useToast`                                                                                                                                                                                                                                                                                                    |
| `@korzun/design/hooks`        | `useMinimizeOnScroll`, `usePullToRefresh`, `PullToRefreshIndicator`, `useIsStandalone`, `useOpenKey`, `useToast`                                                                                                                                                                                                               |
| `@korzun/design`              | everything above, flat (except the Tabler icon sets), plus `applyTransparency`; the `ThemeSetting` type is renamed `ThemeSettingValue` here                                                                                                                                                                                    |

Import only from these entry points, never from `dist/…` or `src/…` paths.
Every component exports its props type as `<Name>Props` (`ButtonProps`,
`CardProps`, …), and every prop has a JSDoc comment, so hover or read the
`.d.ts` for details.

## Rules

1. **Style with tokens only.** Use `createUseStyles((theme: Theme) => …)` in a
   sibling `style.ts`. Colours, spacing, font sizes, radii, shadows, and z-index
   all come from `theme.*`; use `applyTransparency(token, alpha)` for tints. No
   literal hex, px, or rem values, no inline `style={{…}}` with literals, and no
   other CSS-in-JS or Tailwind. The CSS-length props (`maxHeight` on `PickList`
   and `Combobox`, `minWidth` on `Table`) are fed from tokens through
   `useTheme()`, as ``maxHeight={`calc(${theme.layout.controlHeight} * 7)`}``;
   they are the only sanctioned lengths in JSX, and a literal `'20rem'` is not.
   See [theme](docs/theme.md). **Tags that report state use a status tone**;
   label tones (`subject`, `author`, …) name things. For health use
   `success`/`warning`/`danger`/`info`, or `neutral` when it carries no
   meaning; for where an item is in a workflow the user moves it through
   (draft, in review, published) use the `stage` label tone, never the
   deprecated `status`; see [chip](docs/component/chip.md). A kind of thing with no fitting label tone gets its own, built with `labelTone(hue)` and added through `ThemeProvider extend` ([Adding a label tone](docs/theme.md#adding-a-label-tone)); never borrow another kind's tone, or the two look alike side by side. A chip's children
   can be any content and it stays one line: a "Key value" label is
   `<Space as="span" gap="xs">` with a bold `Text`, and an icon is 14px with
   the `space.xxs` nudge; see [chip](docs/component/chip.md#what-a-chip-can-hold). Lay out with
   `Space` and set text with `Text`/`Heading`. Don't write `display: 'flex'`,
   `gap`, `fontSize`, `fontWeight`, or text `color` in style files for that.
   Style files are for padding, borders, backgrounds, and one-offs.
2. **Corners follow depth.** On the page background use `lg`. Inside a card or
   modal use `md`. Inside one of those use `sm`. A flush child takes its
   parent's radius. Popovers, menus, and toasts use `md`, and their items `sm`.
   Step down one token per level; don't subtract padding. The one exception
   is content in a surface's corner, against its padding on both sides (a
   cover in a `CardRow`): it takes `useCornerRadius()`, called inside the
   surface, never a hand-written `radius − padding`. Never write a literal
   `borderRadius`. Library components do this for you; see
   [corners](docs/corners.md).
3. **Don't pass `radius` or `surface` by default.** `Button`, `Select`, `Card`,
   `CardRow` and `Alert` take their corners from where they sit (`Page` 0,
   `Card`/`Modal` 1, `Popover` 2). Pass `radius`/`surface` only to override. For a
   hand-made box with controls inside, wrap them in `Surface`. Chrome outside
   any `Page` (a header, a switcher) sits in `<Surface depth={0}>`, and its
   controls then need no `surface`; see [surface](docs/component/surface.md).
4. **Button `type` is a visual variant** (`default`, `primary`, `text`, `link`,
   `dashed`), not the HTML attribute. For a submit button use `submit` (and
   `form="id"` when the button is outside its form). `onClick` is ignored on a
   submit button. `danger` (on `default` or `primary`) marks a destructive
   action; `warning` (on `default` or `primary`) is a button that reports a state,
   such as "Revoked", not an action. There is no `success`. **Navigation is `to` (or `href`), never `onClick`
   with `navigate()`,** so the link is an `<a>` and middle-click and
   open-in-new-tab work: on `Button`, `TextLink`, `Chip`, `Card` and `CardRow`,
   `Menu` items (which take only `to`), `PageFooterActions` items and page
   actions alike; see [button](docs/control/button.md),
   [chip](docs/component/chip.md) and [card](docs/component/card.md). A
   conditional link needs a spread, because the link arms take `to: string`:
   `<Chip {...(path ? { to: path } : {})}>`. An action inside a sentence is
   `TextLink onClick` (a `<button>`); a link `Button` is for rows of actions.
5. **Icon props take components:** `prefix={SearchIcon}`, not
   `prefix={<SearchIcon />}`.
6. **Screens are a `Page` holding a stack of `Card`s,** one per feature. Form
   fields keep their default `horizontal` layout, and every field needs a
   `name`. A toggle matrix in a Card is `Table variant="tiles"`
   ([table](docs/component/table.md)), and several inline `CopyField`s go in a
   `CopyFieldList` ([copy-field-list](docs/control/copy-field-list.md)), not a
   hand-built grid. See [patterns](docs/patterns.md).
7. **Modals:** use `ConfirmModal` for yes/no and `Modal` for anything else
   (title, body, optional footer; pass `canDismiss={!loading}`). Keep them
   mounted and toggle `open`, never `{open && <Modal>}` (focus is lost on
   close); for fresh state on every open pass `keepMounted={false}` (state in
   the body), or key the component that holds the dialog's state with
   `useOpenKey(open)` (state the body shares with the footer, see
   [use-open-key](docs/hooks/use-open-key.md)), never a reset effect; see
   [modal](docs/control/modal.md). Reach for `useModal` only for a custom
   native `<dialog>`.
8. **Menus:** a list of actions or links behind a button is a `Menu` (`items`
   array; `to` for links, `onClick` for actions). Never hand-build
   `role="menu"` or a dropdown of buttons.
9. **Accessibility:** give repeated row actions an `ariaLabel` ("Remove
   Kindle"). Don't wrap library controls in `<button>` or `<a>`; they are
   already interactive. Disable with the `disabled` or `loading` prop, never
   by hand: fields are natively disabled, actions are `aria-disabled` and keep
   focus; see [disabled](docs/disabled.md). A link inside text is `TextLink`
   ([text-link](docs/control/text-link.md)); `Anchor` is a page outline, not a
   link.
10. **Overrides:** pass `className` where the module doc says it is accepted,
    and win specificity with `'&&'`. Never use `!important`, and never target
    internal class names.
11. **Feedback and missing pieces:** show error lines with `ErrorMessage`,
    boxed status messages with `Alert`, and loading with `Spinner`. There is no
    `Tooltip` yet. Build it in app code from tokens following these rules,
    and don't pull in another UI library.

## Testing an app that uses the library

- Dialogs work in jsdom without stubs: never patch
  `HTMLDialogElement.prototype.showModal`/`close`. Query an open dialog by role
  (`getByRole('dialog', { name: 'Title' })`), no `hidden: true`; see
  [modal](docs/control/modal.md).
- Upload to a `FileDrop` with
  `userEvent.upload(screen.getByTestId('file-drop-input'), file)`; see
  [file-drop](docs/control/file-drop.md).

## Migrating an app

Run the grep checklist in [migrating](docs/migrating.md) after moving an app
onto the library or upgrading it.

## Recipes

Before building a whole screen or a common group of parts (sign-in, …), check
`docs/recipes/` for a recipe and start from its code.

## Docs index

[docs]|theme.md: ThemeProvider, the light and dark themes, and createUseStyles for writing token-based styles.|corners.md: Corner radius by nesting depth, one radius step per level.|patterns.md: How screens are built: forms in cards, confirmations, menus, modals, toasts and style overrides.|tokens.md: Every theme token key in detail, group by group.|philosophy.md: The design rules the code enforces, and why.|icon.md: Every Tabler icon, outline and filled, by its Tabler name, plus the spinner and emoji icons; all take the surrounding text colour and the shared IconProps.|toast.md: Short, transient confirmations and errors that slide in from a corner and leave on their own.|disabled.md: How disabled works: native fields leave the tab order, actions stay focusable with aria-disabled.|migrating.md: A grep checklist for moving an app onto the library: patterns agents got wrong, each with its replacement.|upgrading.md: Breaking changes by version, each with the exact renames and moves an app needs, and how to apply them.
[docs/control]|{anchor,back-button,button,checkbox,chips-input,combobox,confirm-modal,copy-field,copy-field-list,date-time-input,field-list,file-drop,menu,modal,number-input,page-actions-bar,page-actions-menu,page-footer-actions,pick-list,popover,radio-group,segmented-control,select,slider,switch,tabs,text-area,text-input,text-link,use-modal}.md
[docs/component]|{alert,card,card-row,chip,code,code-block,collapsible-section,divider,document-title,empty-state,error-message,heading,lightbox,meta-line,nav-desktop,nav-mobile,page,pixel-background,progress-bar,progress-circle,pull-to-refresh-indicator,space,spinner,sticky-bar,surface,table,text,theme-setting,timeline,top-fade}.md
[docs/hooks]|{use-is-standalone,use-minimize-on-scroll,use-open-key,use-pull-to-refresh}.md
[docs/recipes]|{copy-button,login,reading-progress}.md
