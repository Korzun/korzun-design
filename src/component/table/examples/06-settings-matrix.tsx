/** Settings matrix
 * `stack={false}` keeps the grid and the visible header row on a phone, and the table scrolls sideways if it must, so a toggle is still under its channel. `rowHeader` makes the first column `<th scope="row">`, and each Switch is named "event (channel)", so a screen reader hears both.
 */
import { Table } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

const events = ['New comment', 'Mention', 'Weekly digest'] as const;
const channels = ['Email', 'Push', 'SMS'] as const;
type Event = (typeof events)[number];
type Channel = (typeof channels)[number];
type Row = { event: Event };

export default function SettingsMatrix() {
  const [on, setOn] = useState<Record<string, boolean>>({
    'New comment:Email': true,
    'New comment:Push': true,
    'Mention:Push': true,
    'Weekly digest:Email': true,
  });
  const toggle = (event: Event, channel: Channel, value: boolean) =>
    setOn((prev) => ({ ...prev, [`${event}:${channel}`]: value }));

  return (
    <Table<Row>
      ariaLabel="Notification settings"
      stack={false}
      minWidth="28rem"
      rowKey="event"
      rows={events.map((event) => ({ event }))}
      columns={[
        { key: 'event', title: 'Event', rowHeader: true },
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
  );
}
