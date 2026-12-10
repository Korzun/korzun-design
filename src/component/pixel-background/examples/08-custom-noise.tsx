/** Custom noise
 * `noise` also takes your own function of `(x, y, time)`, returning −1 (the
 * palette's first colour) to 1 (its last). `x` and `y` are in pattern units of
 * about 460px from the box's centre, so the pattern keeps its size on any
 * screen; `time` advances about 0.035 a second at `speed` 1. It runs once per
 * cell per frame, so keep it cheap. The glow, shimmer, `levels` and
 * `sizeByShade` all work on top of it.
 * @viewport screen
 */
import { Card, Page, PixelBackground, type PixelNoise, Space } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useState } from 'react';

type Name = 'ripples' | 'waves' | 'checks';

const patterns: Record<Name, PixelNoise> = {
  // Rings spreading out from the centre.
  ripples: (x, y, t) => Math.sin(Math.hypot(x, y) * 9 - t * 20),
  // Diagonal bands that sway as they travel.
  waves: (x, y, t) => Math.sin((x + y) * 6 + Math.sin(y * 3 + t * 6) * 1.5 - t * 10),
  // A checkerboard sliding sideways.
  checks: (x, y, t) => (Math.sin((x + t) * 8) * Math.sin(y * 8) > 0 ? 0.8 : -0.8),
};

export default function CustomNoise() {
  const [name, setName] = useState<Name>('ripples');
  return (
    <PixelBackground noise={patterns[name]}>
      <Page type="form" documentTitle="Custom noise">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Pattern"
              showLabels
              value={name}
              onChange={setName}
              options={[
                { value: 'ripples', label: 'Ripples' },
                { value: 'waves', label: 'Waves' },
                { value: 'checks', label: 'Checks' },
              ]}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
