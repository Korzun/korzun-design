/** Stacked with a prefix
 * `prefix` puts a faint decorative icon left of the value box in the stacked layout too. The box still fills the row, however short the value, so a column of keys lines up.
 */
import { Space } from '@korzun/design/component';
import { CopyField } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon/outline';

export default function StackedPrefix() {
  return (
    <Space direction="vertical" gap="lg">
      <CopyField
        prefix={KeyIcon}
        label="Publishable key"
        value="pk_live_51Hx"
        copyLabel="Copy publishable key"
      />
      <CopyField
        prefix={KeyIcon}
        secret
        label="Secret key"
        value="demo_secret_4Rk9Qx7Lm0Zk3VnPcR5yT2b"
        copyLabel="Copy secret key"
      />
    </Space>
  );
}
