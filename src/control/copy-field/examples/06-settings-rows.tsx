/** Settings rows
 * Inline rows are the quiet form: a small label, the value as plain mono text, then a bordered Copy button, all on one line (on a phone too, where the value shrinks first). `truncate="start"` keeps the end of a URL visible, and `prefix` adds a faint decorative icon before a value. Use the stacked layout for a secret you also download.
 */
import { Card, Space } from '@korzun/design/component';
import { CopyField } from '@korzun/design/control';
import { KeyIcon } from '@korzun/design/icon';

export default function SettingsRows() {
  return (
    <Card title="Connections">
      <Space direction="vertical" gap="md">
        <CopyField
          layout="inline"
          truncate="start"
          label="Default"
          value="https://projects.example.com/feeds/default/index.xml"
          copyLabel="Copy default URL"
        />
        <CopyField
          layout="inline"
          truncate="start"
          label="Staging"
          value="https://staging.example.com/feeds/team/index.xml"
          copyLabel="Copy staging URL"
        />
        <CopyField
          layout="inline"
          secret
          prefix={KeyIcon}
          label="API token"
          value="tok_live_4eC39HqLyjWDarjtT1zdp7dc"
          copyLabel="Copy API token"
        />
      </Space>
    </Card>
  );
}
