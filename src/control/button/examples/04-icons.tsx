/** Icons
 * `prefix` and `suffix` take an icon component (`prefix={SearchIcon}`), not an
 * element. An icon-only button needs an `ariaLabel` so it has an accessible name.
 */
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { ChevronRightIcon, SearchIcon, SettingsIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function Icons() {
  const [pressed, setPressed] = useState('nothing yet');
  return (
    <Space direction="vertical" align="start">
      <Space wrap>
        <Button prefix={SearchIcon} onClick={() => setPressed('Search')}>
          Search
        </Button>
        <Button type="primary" suffix={ChevronRightIcon} onClick={() => setPressed('Next')}>
          Next
        </Button>
        <Button prefix={SettingsIcon} ariaLabel="Settings" onClick={() => setPressed('Settings')} />
      </Space>
      <Text tone="muted">Pressed: {pressed}</Text>
    </Space>
  );
}
