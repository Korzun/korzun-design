/** Above the bottom nav
 * With `bottomNav` on the `Page` the bar sits above the floating `NavMobile` on a phone, and the page keeps the last card clear of both. This demo starts open; Dismiss closes it and Edit reopens it.
 * @viewport mobile
 */
import { Card, NavMobile, Page, StickyBar, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { Book2Icon, HomeIcon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function AboveNav() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <NavMobile
        main={{
          items: [
            { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
            { to: '/upload', label: 'Upload', Icon: UploadIcon, active: false },
          ],
          collapsed: { to: '/library', label: 'Back to library', Icon: HomeIcon, active: false },
        }}
        settings={{
          items: [],
          collapsed: { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false },
        }}
        expanded="main"
      />
      <Page bottomNav>
        <Card title="Reading now">
          <Text>Dune</Text>
        </Card>
        <Card title="Up next">
          <Text>Hyperion</Text>
          <Button onClick={() => setOpen(true)}>Edit</Button>
        </Card>
        <StickyBar open={open} status="2 unsaved changes">
          <Button onClick={() => setOpen(false)}>Dismiss</Button>
        </StickyBar>
      </Page>
    </>
  );
}
