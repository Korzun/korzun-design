/** Group
 * `CheckboxGroup` names a set of checkboxes and holds their values as one array, always in `options` order. `direction="horizontal"` lays them in a row that wraps; an option can be `disabled` on its own.
 */
import { Space, Text } from '@korzun/design/component';
import { CheckboxGroup } from '@korzun/design/control';
import { useState } from 'react';

const FORMATS = [
  { value: 'epub', label: 'EPUB', description: 'Reflowable text, best on most readers.' },
  { value: 'pdf', label: 'PDF' },
  { value: 'mobi', label: 'MOBI', disabled: true },
];

export default function Group() {
  const [formats, setFormats] = useState(['epub']);
  return (
    <Space direction="vertical">
      <CheckboxGroup label="Formats" options={FORMATS} value={formats} onChange={setFormats} />
      <CheckboxGroup
        label="Formats, in a row"
        direction="horizontal"
        options={FORMATS}
        value={formats}
        onChange={setFormats}
      />
      <Text tone="muted">Chosen: {formats.join(', ') || 'none'}</Text>
    </Space>
  );
}
