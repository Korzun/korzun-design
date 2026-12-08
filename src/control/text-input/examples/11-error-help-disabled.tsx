/** Error, help, disabled and full width
 * `error` is a red message under the field that also turns the label and border
 * red and sets `aria-invalid`; `help` is a muted hint in the same place (with both,
 * only the error shows). Both are linked to the input with `aria-describedby`, in
 * every layout. `disabled` greys the field and its action out, `onBlur` is the place
 * to validate on leaving the field, and `fullWidth` stretches the field across its
 * row without styling the input.
 */
import { Space } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { CircleXFilledIcon } from '@korzun/design/icon/filled';
import { SearchIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

export default function ErrorHelpDisabled() {
  const [email, setEmail] = useState<string | undefined>('ada');
  const [touched, setTouched] = useState(true);
  const error = touched && !email?.includes('@') ? 'Enter an email address' : undefined;
  return (
    <Space direction="vertical" gap="lg">
      <TextInput
        name="email"
        layout="horizontal"
        label="Email"
        value={email}
        onChange={setEmail}
        onBlur={() => setTouched(true)}
        error={error}
        help="We never share it"
        fullWidth
      />
      <TextInput
        name="vertical"
        layout="vertical"
        label="Display name"
        value="Ada"
        help="Shown on your reviews"
        fullWidth
      />
      <TextInput
        name="inline"
        layout="inline"
        label="Code"
        value=""
        error="Required"
        help="Six digits"
      />
      <TextInput
        name="search"
        ariaLabel="Search"
        value="dune"
        prefix={SearchIcon}
        action={{ icon: CircleXFilledIcon, action: () => {}, ariaLabel: 'Clear' }}
        error="No results"
        fullWidth
      />
      <TextInput name="locked" label="Library" value="Main" disabled fullWidth />
    </Space>
  );
}
