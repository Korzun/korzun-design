/** Link rows
 * `to` (or `href`) with a `linkLabel` makes the whole row a link: the `<a>` has no visible text,
 * so `linkLabel` names it, and its overlay covers the row; the border turns `border.hover` under
 * the pointer. A `Button` in the row sits above the overlay and keeps its own click. Tab reaches
 * the row's link first, then the Button.
 */
import { CardRow, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const files = ['roadmap.pdf', 'budget.xlsx', 'minutes.docx'];

export default function LinkRows() {
  const [shared, setShared] = useState<string | undefined>();
  return (
    <Space direction="vertical">
      {files.map((fileName) => (
        <CardRow key={fileName} to={`/files/${fileName}`} linkLabel={`Open ${fileName}`}>
          <Space justify="between">
            <Text>{fileName}</Text>
            <Button type="link" ariaLabel={`Share ${fileName}`} onClick={() => setShared(fileName)}>
              Share
            </Button>
          </Space>
        </CardRow>
      ))}
      <Text tone="muted">Shared: {shared ?? 'nothing yet'}</Text>
    </Space>
  );
}
