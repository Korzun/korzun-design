/** With a description
 * `description` adds helper text under the label. A screen reader reads it after the name, and clicking it toggles the box too.
 */
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

export default function WithDescription() {
  const [digest, setDigest] = useState(true);
  return (
    <Checkbox
      label="Weekly digest"
      description="One email on Mondays with what was added to your library."
      checked={digest}
      onChange={setDigest}
    />
  );
}
