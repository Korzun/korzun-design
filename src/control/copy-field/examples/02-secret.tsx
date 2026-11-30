/** Secret
 * `secret` shows a fixed row of dots until the Show button is pressed, which then reads Hide. Copy works with the value hidden.
 */
import { CopyField } from '@korzun/design/control';

export default function Secret() {
  return (
    <CopyField
      secret
      label="Webhook signing secret"
      value="whsec_8d2fA91bQ7xLm0Zk3VnPcR5y"
      copyLabel="Copy signing secret"
    />
  );
}
