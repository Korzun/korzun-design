/** Selected
 * `selectedKey` draws one row selected and starts the Tab stop there. `onPick` still fires for every choice, so pick a row, then confirm with the button.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, PickList } from '@korzun/design/control';
import { useState } from 'react';

const CITIES = [
  { key: 'lisbon', title: 'Lisbon', description: 'Portugal' },
  { key: 'osaka', title: 'Osaka', description: 'Japan' },
  { key: 'quito', title: 'Quito', description: 'Ecuador' },
];

export default function Selected() {
  const [picked, setPicked] = useState<string | undefined>('osaka');
  const [confirmed, setConfirmed] = useState<string | undefined>();
  return (
    <Space direction="vertical" align="stretch">
      <PickList items={CITIES} ariaLabel="Cities" selectedKey={picked} onPick={setPicked} />
      <Space>
        <Button type="primary" disabled={!picked} onClick={() => setConfirmed(picked)}>
          Confirm
        </Button>
        <Text tone="muted">{confirmed ? `Confirmed: ${confirmed}` : 'Nothing confirmed yet'}</Text>
      </Space>
    </Space>
  );
}
