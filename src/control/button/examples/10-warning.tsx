/** Warning
 * `warning` gives a `default` button yellow text and border (a `primary` one a solid yellow fill), for a button that
 * reports a state and opens more on it, such as an assistant's "Revoked" in the
 * page header, where the live one had Revoke. It is not for actions.
 */
import { Space } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

export default function Warning() {
  const [opened, setOpened] = useState(false);
  return (
    <Space>
      <Button warning onClick={() => setOpened(!opened)}>
        Revoked
      </Button>
      {opened && <span>Its access was revoked.</span>}
    </Space>
  );
}
