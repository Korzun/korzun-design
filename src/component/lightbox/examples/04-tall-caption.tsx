/** Caption with a tall picture
 * The caption always stays on screen: a tall picture shrinks to leave room for it, and a long caption wraps under the picture instead of pushing it off. Open it in a short window to see the figure (picture plus caption) held to 90% of the viewport height.
 */
import { Lightbox } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const SRC =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="2400"><rect width="600" height="2400" fill="#274c77"/><rect x="20" y="20" width="560" height="2360" fill="none" stroke="#a3cef1" stroke-width="10"/><text x="300" y="1200" font-size="72" text-anchor="middle" fill="white" font-family="sans-serif">1:4 poster</text></svg>'
  );

export default function TallCaption() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open the poster</Button>
      <Lightbox
        open={open}
        onClose={() => setOpen(false)}
        src={SRC}
        alt="A one to four poster"
        caption="A very tall poster, shown whole above its caption, which is long enough to wrap onto a second line on a narrow screen without moving the picture off the viewport."
      />
    </>
  );
}
