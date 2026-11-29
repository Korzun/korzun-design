/** Long value
 * A value with no spaces wraps inside the box instead of widening the page, on a phone too.
 */
import { CopyField } from '@korzun/design/control';

const TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

export default function LongValue() {
  return <CopyField label="Access token" value={TOKEN} copyLabel="Copy access token" />;
}
