/** Basic
 * A drop zone that is also a button: drop a file on it, or click it, press Enter or press Space to open the file picker. `onFiles` receives the chosen files as an array.
 */
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop a file here or click to browse"
        hint="Any file"
        onFiles={(files) => setNames(files.map((file) => file.name))}
      />
      <Text tone="muted">
        {names.length > 0 ? `Chosen: ${names.join(', ')}` : 'Nothing chosen yet'}
      </Text>
    </Space>
  );
}
