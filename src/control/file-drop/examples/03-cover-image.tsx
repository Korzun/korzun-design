/** Custom children
 * `children` renders inside the zone under the hint, here a preview of the chosen image. Keep it non-interactive: the zone is a button. Dropping or picking another image replaces it.
 */
import { Space, Text } from '@korzun/design/component';
import { FileDrop } from '@korzun/design/control';
import { useEffect, useRef, useState } from 'react';

export default function CoverImage() {
  const [cover, setCover] = useState<{ name: string; url: string }>();
  const current = useRef<string>(undefined);
  // Free the last preview when the page goes away.
  useEffect(() => () => (current.current ? URL.revokeObjectURL(current.current) : undefined), []);
  return (
    <FileDrop
      label="Drop a cover image or click to browse"
      hint="Any image"
      accept="image/*"
      onFiles={([file]) => {
        if (current.current) URL.revokeObjectURL(current.current);
        current.current = URL.createObjectURL(file);
        setCover({ name: file.name, url: current.current });
      }}
    >
      {cover && (
        <Space as="span" direction="vertical" align="center" gap="xs">
          <img src={cover.url} alt="" width={96} />
          <Text as="span" size="sm" tone="muted">
            {cover.name}
          </Text>
        </Space>
      )}
    </FileDrop>
  );
}
