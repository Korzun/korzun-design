---
title: DocumentTitleProvider
description: One browser-tab title scheme for every Page of the app, such as "Settings · Bookplate".
category: Layout
---
# DocumentTitleProvider

<!-- generated:import -->

`import { DocumentTitleProvider, type DocumentTitleProviderProps } from '@korzun/design/component'`

<!-- /generated:import -->

One browser-tab title scheme for every `Page` of the app. Wrap the app once with
the app's name; a `Page` with `documentTitle="Settings"` then sets the tab to
"Settings · Bookplate", and a `Page` with no `documentTitle` sets it to
"Bookplate". The provider renders nothing itself.

Use something else for: a title the app sets itself (leave `documentTitle` out
of `Page`, and render no provider).

## Usage

### Format

The default format is the page title, ` · `, then the app name. Pass `format`
to change it, for example `format={(page, app) => app + ': ' + page}`. Define `format`
at module level: a new function on every render changes the provider's value,
so every `Page` below re-renders each time.

### Behaviour

- Only `Page` reads it. Without a provider, `documentTitle` sets the tab to
  exactly that text, and a page without one (or with an empty string) leaves the
  tab alone.
- With a provider, every `Page` sets the tab, including one with no title.
- The title is not restored when a `Page` unmounts; the next page sets its own.

## Do / don't

- Do render it once, above the router's pages.
- Don't nest providers to vary the scheme per page; pass `documentTitle`.

<!-- generated:examples -->

## Examples

### Basic

Wrap the app once. A `Page` with `documentTitle="Settings"` then sets the tab
to "Settings · Bookplate", and a `Page` with no title sets it to "Bookplate".
Pass `format` to change the scheme.

```tsx
import { Card, DocumentTitleProvider, Page, Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [title, setTitle] = useState<string | undefined>('Settings');
  return (
    <DocumentTitleProvider appName="Bookplate">
      <Page documentTitle={title}>
        <Card title="Page title">
          <Space direction="vertical">
            <TextInput name="title" label="Page title" value={title} onChange={setTitle} />
            <Text tone="muted">Tab title: {title ? `${title} · Bookplate` : 'Bookplate'}</Text>
          </Space>
        </Card>
      </Page>
    </DocumentTitleProvider>
  );
}
```

<!-- /generated:examples -->

<!-- generated:props -->

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `ReactNode` |  | The app, with its `Page`s. |
| `appName` (required) | `string` |  | The app's name: the whole tab title on a `Page` with no `documentTitle`, and the app part of every other. |
| `format` | `(page: string, app: string) => string` | ``(page, app) => `${page} · ${app}` ("Page · App")`` | Builds the tab title of a `Page` that has a `documentTitle`, from that title and `appName`. Define it at module level: a new function on every render changes the provider's value, so every `Page` below re-renders each time. |

<!-- /generated:props -->

<!-- generated:tokens -->

## Tokens

This module has no styles of its own.

<!-- /generated:tokens -->

<!-- generated:changelog -->

## Changelog

- **0.8.0** (2026-11-28): New `DocumentTitleProvider` (component): `appName` and an optional `format` (default "Page · App") give every `Page` below it one tab-title scheme. A `Page` with no `documentTitle` (or an empty one) shows the app name.

<!-- /generated:changelog -->
