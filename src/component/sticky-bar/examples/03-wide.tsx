/** Follows the page width
 * The bar lines up with the `Page` column, so a `wide` page gets a wide bar. A node works as `status`: here a Chip, beside two actions. Toggle opens and closes it.
 */
import { Card, Chip, Page, StickyBar } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Wide() {
  const [open, setOpen] = useState(true);
  return (
    <Page width="wide">
      <Card title="Import">
        <Button onClick={() => setOpen((o) => !o)}>Toggle bar</Button>
      </Card>
      <StickyBar open={open} status={<Chip tone="warning">Draft</Chip>} ariaLabel="Draft actions">
        <Button onClick={() => setOpen(false)}>Discard</Button>
        <Button type="primary" onClick={() => setOpen(false)}>
          Publish
        </Button>
      </StickyBar>
    </Page>
  );
}
