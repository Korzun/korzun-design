/** Phases
 * One disc fixed under the top safe area, driven by `phase` and `offset`. Pick a phase to hold it: `pulling` follows `offset`
 * and fades in as it nears the threshold, `armed` flips the chevron (a release now refreshes), and `refreshing` swaps it for a
 * spinner and announces `label`. `idle` parks it above its rest line, transparent and `aria-hidden`, so it can slide out.
 * @viewport mobile
 */
import { PullToRefreshIndicator, Space, Text } from '@korzun/design/component';
import { SegmentedControl, Slider } from '@korzun/design/control';
import { PULL_THRESHOLD, type PullPhase } from '@korzun/design/hooks';
import { useState } from 'react';

const PHASES = [
  { value: 'idle', label: 'Idle' },
  { value: 'pulling', label: 'Pulling' },
  { value: 'armed', label: 'Armed' },
  { value: 'refreshing', label: 'Refreshing' },
] as const;

export default function Phases() {
  const [phase, setPhase] = useState<PullPhase>('pulling');
  const [offset, setOffset] = useState(PULL_THRESHOLD / 2);
  return (
    <>
      <PullToRefreshIndicator phase={phase} offset={offset} />
      <Space direction="vertical" align="start">
        <SegmentedControl label="Phase" options={PHASES} value={phase} onChange={setPhase} />
        <Slider
          ariaLabel="Offset"
          value={offset}
          onChange={setOffset}
          min={0}
          max={PULL_THRESHOLD * 1.5}
          step={1}
        />
        <Text tone="muted">
          Phase: {phase}, offset: {offset}px
        </Text>
      </Space>
    </>
  );
}
