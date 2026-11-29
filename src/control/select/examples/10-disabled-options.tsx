/** Disabled options
 * An option object takes `disabled`: it is drawn faint, the arrow keys skip it
 * and a click does nothing. Use it for choices that exist but can't be picked
 * right now. The "Add:" entry stays available.
 */
import { Space, Text } from '@korzun/design/component';
import { Select } from '@korzun/design/control';
import { useState } from 'react';

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Plus', value: 'plus' },
  { label: 'Team', value: 'team', description: 'Needs an organisation', disabled: true },
  { label: 'Enterprise', value: 'enterprise', description: 'Contact sales', disabled: true },
];

export default function DisabledOptions() {
  const [plan, setPlan] = useState<string | undefined>('free');
  return (
    <Space direction="vertical">
      <Select name="plan" label="Plan" value={plan} options={PLANS} onChange={setPlan} />
      <Text tone="muted">Value: {plan ?? 'nothing'}</Text>
    </Space>
  );
}
