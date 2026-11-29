/** Unsaved changes
 * The bar opens while the form has unsaved edits and closes on Save or Discard. `status` says what is pending and the Buttons are the actions. Inside a `Page` it reserves its height, so the last card stays reachable.
 */
import { Card, Page, StickyBar, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [saved, setSaved] = useState('The Dispossessed');
  const [draft, setDraft] = useState(saved);
  const dirty = draft !== saved;
  return (
    <Page>
      <Card title="Book">
        <TextInput name="title" label="Title" value={draft} onChange={(v) => setDraft(v ?? '')} />
      </Card>
      <Card title="Saved title">
        <Text>{saved}</Text>
      </Card>
      <StickyBar open={dirty} status="1 unsaved change">
        <Button onClick={() => setDraft(saved)}>Discard</Button>
        <Button type="primary" onClick={() => setSaved(draft)}>
          Save
        </Button>
      </StickyBar>
    </Page>
  );
}
