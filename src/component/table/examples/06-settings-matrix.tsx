/** Settings matrix
 * `variant="tiles"` draws each row as a shaded tile with a gap between, the way a Switch sits in a card, and quiet column headings above. It has no frame and never stacks, so the headings stay over their toggles on a phone and the table scrolls sideways if it must. `rowHeader` makes the event column `<th scope="row">` and `hideTitle` keeps its "Event" heading for screen readers only, since each tile names itself, `align: 'end'` puts the headings over the toggles, and each Switch is named "event (channel)", so a screen reader hears both.
 */
import { Card, Table } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

const events = ['Comment on my post', 'New follower', 'Weekly digest'] as const;
const channels = ['Email', 'Push'] as const;
type Event = (typeof events)[number];
type Channel = (typeof channels)[number];
type Row = { event: Event };

export default function SettingsMatrix() {
  const [on, setOn] = useState<Record<string, boolean>>({
    'Comment on my post:Email': true,
    'Comment on my post:Push': true,
    'New follower:Push': true,
    'Weekly digest:Email': true,
  });
  const toggle = (event: Event, channel: Channel, value: boolean) =>
    setOn((prev) => ({ ...prev, [`${event}:${channel}`]: value }));

  return (
    <Card title="Notifications">
      <Table<Row>
        ariaLabel="Notification settings"
        variant="tiles"
        rowKey="event"
        rows={events.map((event) => ({ event }))}
        columns={[
          { key: 'event', title: 'Event', rowHeader: true, hideTitle: true },
          ...channels.map((channel) => ({
            key: channel,
            title: channel,
            align: 'end' as const,
            render: ({ event }: Row) => (
              <Switch
                name={`${event}-${channel}`}
                ariaLabel={`${event} (${channel})`}
                checked={on[`${event}:${channel}`] ?? false}
                onChange={(value) => toggle(event, channel, value)}
              />
            ),
          })),
        ]}
      />
    </Card>
  );
}
