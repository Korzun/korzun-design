/** Clear action
 * `action` is the field's trailing icon button, the same shape as TextInput's (`TextInputAction`): an `icon` component, the `action` to call, an `ariaLabel` naming it and an optional `danger`. Here it clears the text and is shown only while there is text. It does not move focus, so this one hands focus back to the field through `ref`.
 */
import { Space, Text } from '@korzun/design/component';
import { Combobox, type TextInputAction } from '@korzun/design/control';
import { XIcon } from '@korzun/design/icon/outline';
import { useRef, useState } from 'react';

const CITIES = ['Lisbon', 'Oslo', 'Kyoto', 'Montréal', 'Nairobi', 'Wellington'];

export default function ClearAction() {
  const [text, setText] = useState('');
  const [city, setCity] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const clear: TextInputAction = {
    icon: XIcon,
    ariaLabel: 'Clear',
    action: () => {
      setText('');
      input.current?.focus();
    },
  };

  const q = text.trim().toLowerCase();
  const options = CITIES.filter((c) => c.toLowerCase().includes(q));

  return (
    <Space direction="vertical">
      <Combobox
        ref={input}
        label="City"
        placeholder="Type a city…"
        value={text}
        options={q === '' ? [] : options}
        onChange={setText}
        onSelect={(option) => {
          setCity(option.label);
          setText(option.label);
        }}
        action={text !== '' ? clear : undefined}
      />
      <Text tone="muted">Chosen: {city ?? 'none'}</Text>
    </Space>
  );
}
