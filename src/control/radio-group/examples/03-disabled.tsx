/** Disabled
 * `disabled` fades and blocks every option. An option's own `disabled` blocks just that one, and the arrow keys skip it.
 */
import { Space } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'pro', label: 'Pro' },
  { value: 'team', label: 'Team', disabled: true },
];

export default function Disabled() {
  const [plan, setPlan] = useState<string | undefined>('pro');
  return (
    <Space direction="vertical">
      <RadioGroup label="Plan" options={PLANS} value={plan} onChange={setPlan} />
      <RadioGroup label="Plan (locked)" options={PLANS} value="pro" onChange={() => {}} disabled />
    </Space>
  );
}
