/** Size by shade
 * `sizeByShade` draws each cell as a square sized by its shade: the further from
 * the palette's first colour (the page colour), the more of its place in the grid
 * it fills, and page-coloured cells vanish into the background. The grid stays the same.
 * `colorByShade={false}` draws every square in one colour, so only size shows the
 * shade. Shown over `perlin` noise, whose shades vary more than the default shimmer.
 * @viewport screen
 */
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function SizeByShade() {
  const [sized, setSized] = useState(true);
  const [colored, setColored] = useState(true);
  const [follow, setFollow] = useState(true);
  return (
    <PixelBackground sizeByShade={sized} colorByShade={colored} noise="perlin" interactive={follow}>
      <Page type="form" documentTitle="Size by shade">
        <Card>
          <Space direction="vertical" gap="md">
            <Switch name="sizeByShade" label="Size by shade" checked={sized} onChange={setSized} />
            <Switch
              name="colorByShade"
              label="Colour by shade"
              checked={colored}
              onChange={setColored}
            />
            <Switch
              name="interactive"
              label="Follow the cursor"
              checked={follow}
              onChange={setFollow}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
