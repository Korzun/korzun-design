/** Caption
 * `caption` sits below the picture and, when given, names the dialog in place of `alt`. It takes a node, so it can hold a title and a credit. The text colour is inherited from the lightbox, so leave `tone` unset to keep it readable on the dark backdrop.
 */
import { Lightbox, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="900" height="1200" fill="#f1e4c8"/><rect x="60" y="60" width="780" height="1080" fill="none" stroke="#7a4b1c" stroke-width="12"/><text x="450" y="560" font-size="96" text-anchor="middle" fill="#7a4b1c" font-family="serif">Dune</text><text x="450" y="660" font-size="44" text-anchor="middle" fill="#7a4b1c" font-family="serif">Frank Herbert</text></svg>'
  );

export default function Caption() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Space direction="vertical" align="start">
        <Button onClick={() => setOpen(true)}>Show the cover</Button>
      </Space>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={SRC}
        alt="Cover of Dune: a cream page with a brown frame"
        caption={
          <Space direction="vertical" gap="xs" align="center">
            <Text weight="semibold">Dune, first edition</Text>
            <Text size="sm">Chilton Books, 1965</Text>
          </Space>
        }
      />
    </>
  );
}
