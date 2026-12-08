/** Success
 * Something finished. `success` and `info` are polite (`role="status"`).
 */
import { Alert } from '@korzun/design/component';
import { CheckFilledIcon } from '@korzun/design/icon/filled';

export default function Success() {
  return (
    <Alert tone="success" title="Library synced" Icon={CheckFilledIcon}>
      42 books are up to date on this device.
    </Alert>
  );
}
