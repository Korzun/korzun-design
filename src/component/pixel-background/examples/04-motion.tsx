/** Motion
 * `speed` scales how fast the pattern drifts; `0` holds it still while the
 * cursor still lights it. `interactive={false}` stops the cursor's glow.
 * @viewport screen
 */
import { Card, Page, PixelBackground, Space } from '@korzun/design/component';
import { SegmentedControl, Switch } from '@korzun/design/control';
import { useState } from 'react';

type Pace = 'still' | 'slow' | 'medium' | 'brisk';
const speeds: Record<Pace, number> = { still: 0, slow: 1, medium: 2, brisk: 4 };

export default function Motion() {
  const [pace, setPace] = useState<Pace>('brisk');
  const [interactive, setInteractive] = useState(true);
  return (
    <PixelBackground speed={speeds[pace]} interactive={interactive}>
      <Page type="form" documentTitle="Motion">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Speed"
              showLabels
              value={pace}
              onChange={setPace}
              options={[
                { value: 'still', label: 'Still (0)' },
                { value: 'slow', label: 'Slow (1)' },
                { value: 'medium', label: 'Medium (2)' },
                { value: 'brisk', label: 'Brisk (4)' },
              ]}
            />
            <Switch
              name="interactive"
              label="Follow the cursor"
              checked={interactive}
              onChange={setInteractive}
            />
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
