/** Badges
 * A positive `badge` number draws a red count on the icon's corner and `0` draws
 * nothing, so a count can be passed as it is. Above `badgeMax` (9 unless set)
 * it reads `9+`. `'dot'` draws a red dot. Screen readers hear the label,
 * then `badgeLabel`: "Inbox 12 new" by default, "Upload 3 pending fixes"
 * here. Without an `Icon` the badge follows the label.
 */
import { Space, NavDesktop, type NavItem } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { Book2Icon, SettingsIcon, UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function Badges() {
  const [pending, setPending] = useState(3);
  const items: NavItem[] = [
    { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
    {
      to: '/upload',
      label: 'Upload',
      Icon: UploadIcon,
      active: false,
      badge: pending,
      badgeLabel: `${pending} pending fixes`,
    },
    { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false, badge: 'dot' },
    { to: '/inbox', label: 'Inbox', active: false, badge: 12 },
  ];
  return (
    <Space direction="vertical">
      <NavDesktop items={items} />
      <Space>
        <Button onClick={() => setPending((n) => n + 1)}>Add a fix</Button>
        <Button onClick={() => setPending((n) => n + 5)}>Add five</Button>
        <Button onClick={() => setPending(0)}>Clear fixes</Button>
      </Space>
    </Space>
  );
}
