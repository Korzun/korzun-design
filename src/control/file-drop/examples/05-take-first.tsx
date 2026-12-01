/** Take the first file, with built-in messages
 * Without `multiple`, `takeFirst` keeps the first valid file of a drop of several instead of refusing them all; the others are rejected as `'count'`. `showRejections` shows the refusal under the zone and links it with `aria-describedby`; the next accepted file clears it. `rejectionMessages` replaces the text of one reason, here `'count'`.
 */
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useState } from 'react';

export default function TakeFirst() {
  const [name, setName] = useState('');
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop a PDF here or click to browse"
        hint="One PDF, up to 20 MB"
        accept=".pdf"
        maxSize={20 * 1024 * 1024}
        takeFirst
        showRejections
        rejectionMessages={{ count: 'Only the first file was kept: drop one at a time.' }}
        onFiles={([file]) => setName(file.name)}
      />
      <Text tone="muted">{name ? `Kept: ${name}` : 'Nothing kept yet'}</Text>
    </Space>
  );
}
