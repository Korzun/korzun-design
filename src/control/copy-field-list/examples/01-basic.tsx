/** Basic
 * Inline `CopyField`s inside a `CopyFieldList` share three columns, so the labels, the values and the Copy buttons line up down the list. A field without a label keeps an empty label cell, and a stacked field spans every column.
 */
import { Card } from '@korzun/design/component';
import { CopyField, CopyFieldList } from '@korzun/design/control';

export default function Basic() {
  return (
    <Card title="Connections">
      <CopyFieldList>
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
          label="Staging environment"
          value="https://staging.example.com/feeds/team/index.xml"
          copyLabel="Copy staging URL"
        />
        <CopyField layout="inline" value="project-7f3k92ma" copyLabel="Copy project id" />
        <CopyField label="Webhook secret" value="whsec_example0000000000" copyLabel="Copy secret" />
      </CopyFieldList>
    </Card>
  );
}
