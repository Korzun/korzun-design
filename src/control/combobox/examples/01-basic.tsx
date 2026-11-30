/** Basic
 * Free text with suggestions. `Combobox` does not filter, so this filters the
 * fruit list by the text itself and passes the matches as `options`; the match
 * in each label is highlighted. Typing or ArrowDown opens the list, the arrows
 * move through it, and Enter or a click calls `onSelect`, which here puts the
 * label in the field.
 */
import { Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useState } from 'react';

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Fig', 'Grape', 'Mango', 'Orange', 'Pear'];

export default function Basic() {
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string | null>(null);
  const options = FRUITS.filter((f) => f.toLowerCase().includes(text.toLowerCase()));
  return (
    <Space direction="vertical">
      <Combobox
        name="fruit"
        label="Fruit"
        placeholder="Type a fruit…"
        value={text}
        options={options}
        onChange={setText}
        onSelect={(option) => {
          setText(option.label);
          setChosen(option.value);
        }}
      />
      <Text tone="muted">Chosen: {chosen ?? 'nothing'}</Text>
    </Space>
  );
}
