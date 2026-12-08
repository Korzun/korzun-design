/** Revealed from the card
 * Pass `revealed` with `secret` and the app decides when the value shows: here a Reveal link in the `Card` header, so the field draws no Show button of its own. While it is hidden the value is dots, with no hover title, and Copy still copies the real key. `renderValue` cannot do this: inline, the title would still give the value away.
 */
import { Card } from '@korzun/design/component';
import { Button, CopyField } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function RevealFromTheCard() {
  const [revealed, setRevealed] = useState(false);
  return (
    <Card
      title="Secret Key"
      headerAction={[
        <Button key="reveal" type="link" onClick={() => setRevealed((on) => !on)}>
          {revealed ? 'Hide' : 'Reveal'}
        </Button>,
      ]}
    >
      <CopyField
        layout="inline"
        prefix={KeyIcon}
        value="A1-47WLY-GO5EU-PFZUO-QS7V6-NLY4ZY"
        secret
        revealed={revealed}
        copyLabel="Copy Secret Key"
      />
    </Card>
  );
}
