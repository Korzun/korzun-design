/** Basic
 * Wrap the app once. A `Page` with `documentTitle="Settings"` then sets the tab
 * to "Settings · Bookplate", and a `Page` with no title sets it to "Bookplate".
 * Pass `format` to change the scheme.
 */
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
