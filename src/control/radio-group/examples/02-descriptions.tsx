/** Descriptions and rows
 * An option's `description` is helper text under its label, linked by `aria-describedby`. `direction="horizontal"` lays the options in a row that wraps. `value={undefined}` starts with nothing chosen.
 */
import { Space } from '@korzun/design/component';
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = [
  { value: 'private', label: 'Private', description: 'Only you can see this shelf.' },
  { value: 'friends', label: 'Friends', description: 'People you follow back.' },
  { value: 'public', label: 'Public', description: 'Anyone with the link.' },
];

const SIZES = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
];

export default function Descriptions() {
  const [visibility, setVisibility] = useState<string | undefined>('private');
  const [size, setSize] = useState<string | undefined>(undefined);
  return (
    <Space direction="vertical">
      <RadioGroup
        label="Visibility"
        options={SHELVES}
        value={visibility}
        onChange={setVisibility}
      />
      <RadioGroup
        label="Cover size"
        direction="horizontal"
        options={SIZES}
        value={size}
        onChange={setSize}
      />
    </Space>
  );
}
