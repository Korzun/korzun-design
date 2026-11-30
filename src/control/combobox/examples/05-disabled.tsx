/** Disabled
 * `disabled` greys the field out, blocks typing and keeps the list closed. The
 * switch turns it on and off.
 */
import { Space, Text } from '@korzun/design/component';
import { Combobox, Switch } from '@korzun/design/control';
import { useState } from 'react';

const CITIES = ['Berlin', 'Boston', 'Lisbon', 'London', 'Paris'];

export default function Disabled() {
  const [disabled, setDisabled] = useState(true);
  const [text, setText] = useState('Lisbon');
  const options = CITIES.filter((c) => c.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical">
      <Combobox
        name="city"
        label="City"
        value={text}
        options={options}
        disabled={disabled}
        onChange={setText}
        onSelect={(option) => setText(option.label)}
      />
      <Switch name="disabled" checked={disabled} onChange={setDisabled} label="Disabled" />
      <Text tone="muted">City: {text || 'none'}</Text>
    </Space>
  );
}
