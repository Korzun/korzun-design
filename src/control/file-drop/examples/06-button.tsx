/** Button variant
 * `variant="button"` draws a `Button` labelled with `label`, typed by `buttonType` and with a `prefix` icon, for a row with no room for a zone. It opens the picker, takes drops (ringed while a drag is over it) and runs the same checks; `hint` and `children` are ignored.
 */
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { UploadIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function ButtonVariant() {
  const [name, setName] = useState('');
  return (
    <Space direction="vertical" align="start">
      <Space align="start">
        <FileDrop
          variant="button"
          label="Upload a document"
          prefix={UploadIcon}
          accept=".pdf"
          showRejections
          onFiles={([file]) => setName(file.name)}
        />
        <FileDrop
          variant="button"
          buttonType="primary"
          label="Replace file"
          accept=".pdf"
          showRejections
          onFiles={([file]) => setName(file.name)}
        />
      </Space>
      <Text tone="muted">{name ? `Chosen: ${name}` : 'Nothing chosen yet'}</Text>
    </Space>
  );
}
