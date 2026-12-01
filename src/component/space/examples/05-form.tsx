/** As a form
 * `as="form"` makes the Space the form itself, so its fields keep the gap and the form needs no wrapper. `action` takes a function that receives the `FormData`; `onSubmit`, `noValidate` and `id` pass through.
 */
import { Space, Text } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function AsAForm() {
  const [title, setTitle] = useState<string | undefined>('Quarterly report');
  const [saved, setSaved] = useState('');
  return (
    <Space
      as="form"
      direction="vertical"
      action={(formData) => setSaved(String(formData.get('title') ?? ''))}
    >
      <TextInput name="title" label="Title" value={title} onChange={setTitle} />
      <Space shrink={false} justify="end">
        <Button type="primary" submit>
          Save
        </Button>
      </Space>
      <Text tone="muted">Saved: {saved || 'nothing yet'}</Text>
    </Space>
  );
}
