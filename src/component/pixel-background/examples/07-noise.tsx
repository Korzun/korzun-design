/** Noise
 * `noise` picks the pattern under the field: `shimmer` (the default) no pattern,
 * only each cell's own slow twinkle; `perlin` soft clouds; `cells` a mosaic of
 * flat Voronoi polygons; or `slice` a plane moving through a scene of turning
 * solids. `levels` rounds it to a few bands so the gradients step instead of
 * blending; fewer is coarser, `0` or `1` is smooth.
 * @viewport screen
 */
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { SegmentedControl, Slider, Switch } from '@korzun/design/control';
import { useState } from 'react';

type Kind = 'shimmer' | 'perlin' | 'cells' | 'slice';

// A tick for each band count between the ends; every other one labelled, so the
// labels have room beside "Smooth".
const BANDS = Array.from({ length: 10 }, (_, i) => ({
  value: i + 2,
  label: (i + 2) % 2 === 0 && i + 2 >= 4 ? String(i + 2) : undefined,
}));
export default function Noise() {
  const [kind, setKind] = useState<Kind>('cells');
  const [levels, setLevels] = useState(4);
  const [sized, setSized] = useState(true);
  return (
    <PixelBackground noise={kind} levels={levels} sizeByShade={sized}>
      <Page type="form" documentTitle="Noise">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Noise"
              showLabels
              value={kind}
              onChange={setKind}
              options={[
                { value: 'shimmer', label: 'Shimmer' },
                { value: 'perlin', label: 'Perlin' },
                { value: 'cells', label: 'Cells' },
                { value: 'slice', label: 'Slice' },
              ]}
            />
            <Slider
              ariaLabel="Levels"
              name="levels"
              min={1}
              max={12}
              step={1}
              detents={BANDS}
              value={levels}
              onChange={setLevels}
              startLabel="Smooth"
              endLabel="12"
            />
            <Switch name="sizeByShade" label="Size by shade" checked={sized} onChange={setSized} />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
