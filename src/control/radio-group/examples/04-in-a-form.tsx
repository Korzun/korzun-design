/** In a form
 * `name` submits the chosen value with the form as `name=value`; with nothing chosen the field is absent. Submit shows what the form sent.
 */
import { Card, Space, Text } from '@korzun/design/component';
import { Button, RadioGroup } from '@korzun/design/control';
import { type FormEvent, useState } from 'react';

const DELIVERY = [
  { value: 'email', label: 'Email' },
  { value: 'kindle', label: 'Send to Kindle' },
  { value: 'download', label: 'Download only' },
];

export default function InAForm() {
  const [delivery, setDelivery] = useState<string | undefined>('email');
  const [sent, setSent] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get('delivery')));
  };
  return (
    <Card title="Delivery">
      <form onSubmit={submit}>
        <Space direction="vertical">
          <RadioGroup
            label="How should new books reach you?"
            name="delivery"
            options={DELIVERY}
            value={delivery}
            onChange={setDelivery}
          />
          <Space justify="end">
            <Button type="primary" submit>
              Save
            </Button>
          </Space>
          {sent !== null && <Text tone="muted">Sent delivery={sent}</Text>}
        </Space>
      </form>
    </Card>
  );
}
