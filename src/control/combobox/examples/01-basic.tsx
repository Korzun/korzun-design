/** Basic
 * Free text with suggestions. `Combobox` does not filter, so this filters the
 * fruit list by the text itself and passes the matches as `options`; the match
 * in each label is highlighted. Typing or ArrowDown opens the list, the arrows
 * move through it, and Enter or a click calls `onSelect`, which here puts the
 * label in the field. This demo presses ArrowDown once on mount to start open.
 */
import { Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useEffect, useRef, useState } from 'react';

const FRUITS = ['Apple', 'Banana', 'Cherry', 'Fig', 'Grape', 'Mango', 'Orange', 'Pear'];

export default function Basic() {
  const [text, setText] = useState('an');
  const [chosen, setChosen] = useState<string | null>(null);
  const options = FRUITS.filter((f) => f.toLowerCase().includes(text.toLowerCase()));
  const box = useRef<HTMLDivElement>(null);
  // Opens the list once on mount (the ref survives Strict Mode's second effect run).
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    box.current
      ?.querySelector('input')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  }, []);
  return (
    <Space direction="vertical">
      <div ref={box}>
        <Combobox
          name="fruit"
          label="Fruit"
          value={text}
          options={options}
          onChange={setText}
          onSelect={(option) => {
            setText(option.label);
            setChosen(option.value);
          }}
        />
      </div>
      <Text tone="muted">Chosen: {chosen ?? 'nothing'}</Text>
    </Space>
  );
}
