/** Disabled
 * `disabled` fades the checkbox and blocks it, checked or not. It leaves the tab order and is not submitted.
 */
import { Space } from '@korzun/design/component';
import { Checkbox } from '@korzun/design/control';

export default function Disabled() {
  return (
    <Space direction="vertical" gap="xs" align="start">
      <Checkbox label="Unchecked" checked={false} disabled onChange={() => {}} />
      <Checkbox label="Checked" checked disabled onChange={() => {}} />
      <Checkbox label="Mixed" checked={false} indeterminate disabled onChange={() => {}} />
    </Space>
  );
}
