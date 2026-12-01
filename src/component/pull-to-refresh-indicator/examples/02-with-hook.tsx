/** With usePullToRefresh
 * Pass the hook's `phase` and `offset` straight through. The hook reads the page's rubber-band overscroll, so only a touch pull
 * past the top on iOS moves it; with a mouse the phase stays `idle` and the disc stays out of sight. Releasing while `armed` runs
 * `onRefresh`, and the indicator spins until its promise settles.
 * @viewport mobile
 */
import { PullToRefreshIndicator, Space, Text } from '@korzun/design/component';
import { usePullToRefresh } from '@korzun/design/hooks';
import { useState } from 'react';

export default function WithHook() {
  const [refreshes, setRefreshes] = useState(0);
  const { phase, offset } = usePullToRefresh(async () => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    setRefreshes((n) => n + 1);
  });
  return (
    <>
      <PullToRefreshIndicator phase={phase} offset={offset} label="Refreshing the workspace" />
      <Space direction="vertical" align="start">
        <Text>
          Phase: {phase}, offset: {Math.round(offset)}px
        </Text>
        <Text tone="muted">Refreshed {refreshes} times</Text>
      </Space>
    </>
  );
}
