---
title: Patterns
description: How screens are built: forms in cards, confirmations, menus, modals, toasts and style overrides.
category: Guide
---
# Patterns

How screens are put together from the library, as Bookplate does it.

## A screen

A screen is a `Page` holding a vertical stack of `Card`s, one card per feature.
Page-level buttons sit between the cards with no `radius` prop, because they are
on the page background.

```tsx
import { Page, Card, ThemeSetting } from '@korzun/design/component';
import { Button, Switch } from '@korzun/design/control';

export const SettingsPage = () => (
  <Page back="/" documentTitle="Settings">
    <ThemeSetting />
    <Card title="Notifications">
      <Switch name="digest" label="Email digests" checked={digest} onChange={setDigest} />
    </Card>
    <Button danger onClick={logOut}>Log out</Button>
  </Page>
);
```

## A form in a card

- Fields go in the card body, in a `<Space direction="vertical" gap="md">`. Keep each
  input's default `horizontal` layout (label and control on one shaded row).
- Every field needs a `name`. It is required, and it is the key passed to
  `onValidChange`.
- The submit button goes in the `footer`: `type="primary"`, `submit`, and `form` set to the id of the `<form>` in the body.
- To lay out several footer actions, put a `<Space justify="between">` directly in the `footer` (or a `Modal`'s): it grows to the footer's width. A lone Button stays at the end.

```tsx
<Card
  title="Change password"
  footer={
    <Button type="primary" submit form="change-password">Save</Button>
  }
>
  <form id="change-password" action={save}>
    <Space direction="vertical" gap="md">
      <TextInput name="current" label="Current" password value={current} onChange={setCurrent} />
      <TextInput name="next" label="New" password value={next} onChange={setNext} />
    </Space>
  </form>
</Card>
```

## A form spanning several cards

When one form's fields span several cards, make the page's vertical stack the
form: `<Space as="form" direction="vertical" id="…">` around the cards, so
the form is the stack itself and needs no wrapper (never a `<form>` with
`display: 'contents'`). Placed directly in a `Page` with no `gap`, it takes
the Page's own column gap, so the cards are spaced as they are on the page. The submit goes in `Page` `footerActions`, with
`submit` and `form` set to that id, because the row sits outside the form.
A Cancel that leaves the page is a link item with `to`.

```tsx
<Page
  back="/projects"
  footerActions={[
    { label: 'Cancel', to: `/projects/${id}` },
    { label: 'Save', submit: true, form: 'project-edit', onClick: () => {}, emphasis: true, loading: saving },
  ]}
>
  <Space as="form" direction="vertical" id="project-edit" action={save}>
    <Card title="Details">
      <Space direction="vertical" gap="md">
        <TextInput name="name" label="Name" value={name} onChange={setName} />
      </Space>
    </Card>
    <Card title="Owner">
      <Space direction="vertical" gap="md">
        <TextInput name="owner" label="Owner" value={owner} onChange={setOwner} />
      </Space>
    </Card>
  </Space>
</Page>
```

See [space](component/space.md) and
[page-footer-actions](control/page-footer-actions.md).

## A confirmation

Use `ConfirmModal` for yes/no confirmations. Pass `loading` while the request
is in flight; it disables Cancel and blocks Escape and backdrop dismissal.

```tsx
<ConfirmModal
  isOpen={confirming}
  title="Delete document?"
  confirmText="Delete"
  danger
  loading={deleting}
  onCancel={() => setConfirming(false)}
  onConfirm={remove}
>
  This can't be undone.
</ConfirmModal>
```

## Status banner in a card

An `Alert` inside a `Card` is one step squarer than the Card, and its action
Button one step squarer again. No radius props anywhere.

```tsx
<Card title="Frame">
  <Alert tone="warning" title="Frame is overdue" action={<Button onClick={retry}>Retry</Button>}>
    No check-in for 2h 14m.
  </Alert>
</Card>
```

## Row or card actions menu

Use `Menu` for a list of actions or links behind a button. Spread the trigger
props onto a `Button`; put a link first, and a destructive action last behind
a separator. A link item takes `to`, never an `onClick` that calls
`navigate()`.

```tsx
<Menu
  align="end"
  items={[
    { label: 'Open', to: `/documents/${id}`, Icon: EyeIcon },
    { label: 'Delete', onClick: () => setConfirming(true), danger: true, separatorBefore: true },
  ]}
  trigger={(p) => <Button {...p} ariaLabel="Document actions">Actions</Button>}
/>
```

## A custom modal

Use `Modal` for anything that is not a yes/no question: a title, a body, and
an optional footer. Put form errors in the form's `Space` with `ErrorMessage`,
and show loading with `Spinner` (or `loading` on the Button).

```tsx
const [open, setOpen] = useState(false);
const [saving, setSaving] = useState(false);
const [error, setError] = useState<string>();

async function save(formData: FormData) {
  setSaving(true);
  setError(undefined);
  try {
    await updateProgress(Number(formData.get('page')));
    setOpen(false);
  } catch {
    setError('Could not save. Try again.');
  } finally {
    setSaving(false);
  }
}

<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Edit progress"
  canDismiss={!saving}
  footer={
    <>
      <Button type="text" onClick={() => setOpen(false)} disabled={saving}>Cancel</Button>
      <Button type="primary" submit form="edit-progress" loading={saving}>Save</Button>
    </>
  }
>
  <form id="edit-progress" action={save}>
    <Space direction="vertical" gap="md">
      <NumberInput name="page" label="Page" value={page} onChange={setPage} />
      <ErrorMessage>{error}</ErrorMessage>
    </Space>
  </form>
</Modal>
```

- A panel that loads on its own shows a `Spinner`:
  `<Space direction="vertical" align="center"><Spinner label="Loading documents" /></Space>`.
- Buttons in the footer get Modal's corners from depth; don't set `radius`.
- `Modal` stays mounted: toggle `open`, never render it conditionally
  (`{open && <Modal>}` loses focus on close). For fresh state on every open,
  pass `keepMounted={false}`; see [modal](control/modal.md).
- Escape and backdrop clicks call `onClose`, unless `canDismiss` is false.
- `Select` and `ChipsInput` work inside a `Modal`.
- Only for a custom native `<dialog>` that `Modal` can't express, build on
  `useModal` (see [use-modal](control/use-modal.md)).

## Notifications

`const toast = useToast()` inside `ToastProvider`. See [toast](toast.md).

## Overriding a library style

Pass `className` (only some components accept it; each module doc says so) and
win specificity with `'&&'`:

```ts
searchButton: { '&&': { borderRadius: theme.radius.md } },
```

Never use `!important`, and never target the library's internal class names.

## Layout and text

Use `Space` for layout and `Text` and `Heading` for text, not
style files. Recipes:

- Body text: a bare `<Text>`; it takes the surrounding look.
- Meta line: `<Text size="sm" tone="muted">`.
- Caption: `<Text size="xs" tone="faint">`.
- Section title: `<Heading level={2}>`.
- Spread row: `<Space justify="between">`.

```tsx
<Space direction="vertical" gap="md">
  <Heading level={2}>Devices</Heading>
  <Space justify="between">
    <Text>Kindle</Text>
    <Text size="sm" tone="muted">Synced today</Text>
  </Space>
  <Text size="xs" tone="faint">Up to five devices.</Text>
</Space>
```

See [space](component/space.md),
[text](component/text.md), and [heading](component/heading.md).
