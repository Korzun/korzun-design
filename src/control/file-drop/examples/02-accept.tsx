/** Accept and reject
 * `accept` takes extensions (matched in any case), MIME types and wildcards such as `image/*`; it is checked on drops and picks, since the browser only filters the picker. With `multiple`, the valid files of a drop reach `onFiles` and `onReject` hears the rest with the reason: `'type'`, `'size'` (over `maxSize`) or `'count'` (several files without `multiple`).
 */
import { ErrorMessage, Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useState } from 'react';

const REASONS = {
  type: 'is not an EPUB',
  size: 'is over 1 KB',
  count: 'was one of several files; drop one at a time',
};

export default function AcceptAndReject() {
  const [names, setNames] = useState<string[]>([]);
  const [error, setError] = useState('');
  return (
    <Space direction="vertical" align="stretch">
      <FileDrop
        label="Drop EPUB files here or click to browse"
        hint="EPUB, up to 1 KB each"
        accept=".epub,application/epub+zip"
        maxSize={1024}
        multiple
        onFiles={(files) => {
          setError('');
          setNames(files.map((file) => file.name));
        }}
        onReject={(files, reason) =>
          setError(`${files.map((f) => f.name).join(', ')} ${REASONS[reason]}`)
        }
      />
      <ErrorMessage>{error}</ErrorMessage>
      <Text tone="muted">
        {names.length > 0 ? `Accepted: ${names.join(', ')}` : 'Nothing accepted yet'}
      </Text>
    </Space>
  );
}
