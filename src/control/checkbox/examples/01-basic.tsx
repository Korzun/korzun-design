/** Basic
 * A controlled checkbox. `onChange` gets the new state, not an event; click the box or its label, or focus it and press Space.
 */
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [remember, setRemember] = useState(false);
  return <Checkbox label="Remember me" checked={remember} onChange={setRemember} />;
}
