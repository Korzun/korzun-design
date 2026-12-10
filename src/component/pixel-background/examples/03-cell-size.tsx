/** Cell size
 * `cellSize` is each cell's side in CSS pixels. Cells and the pattern keep their
 * size whatever the box, so a wider screen shows more of the pattern, not a
 * larger copy; smaller cells draw the same pattern at a finer grain.
 * @viewport screen
 */
import { Card, Page, PixelBackground, Space, Text } from '@korzun/design/component';
import { Slider } from '@korzun/design/control';
import { useState } from 'react';

export default function CellSize() {
  const [size, setSize] = useState(24);
  return (
    <PixelBackground cellSize={size}>
      <Page type="form" documentTitle="Cell size">
        <Card>
          <Space direction="vertical" gap="md">
            <Slider
              ariaLabel="Cell size"
              name="cellSize"
              min={8}
              max={64}
              step={4}
              value={size}
              onChange={setSize}
              startLabel="Fine"
              endLabel="Coarse"
            />
            <Text tone="muted" align="center">
              {size}px cells
            </Text>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
