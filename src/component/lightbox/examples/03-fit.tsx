/** Fit
 * The picture scales to fit inside 90% of the viewport's width and height and keeps its aspect ratio, so a wide panorama and a tall poster both show whole. Resize the window to see it follow.
 */
import { Lightbox, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const svg = (width: number, height: number, label: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#274c77"/><rect x="20" y="20" width="${width - 40}" height="${height - 40}" fill="none" stroke="#a3cef1" stroke-width="10"/><text x="${width / 2}" y="${height / 2}" font-size="72" text-anchor="middle" fill="white" font-family="sans-serif">${label}</text></svg>`
  );

const WIDE = { src: svg(2400, 600, '4:1 panorama'), alt: 'A four to one panorama' };
const TALL = { src: svg(600, 2400, '1:4 poster'), alt: 'A one to four poster' };

export default function Fit() {
  const [current, setCurrent] = useState<typeof WIDE | null>(null);
  return (
    <>
      <Space direction="vertical" align="start">
        <Space>
          <Button onClick={() => setCurrent(WIDE)}>Panorama</Button>
          <Button onClick={() => setCurrent(TALL)}>Poster</Button>
        </Space>
        <Text tone="muted">Showing: {current?.alt ?? 'nothing'}</Text>
      </Space>
      <Lightbox
        open={current != null}
        onClose={() => setCurrent(null)}
        src={current?.src ?? ''}
        alt={current?.alt ?? ''}
      />
    </>
  );
}
