/** In a form
 * `name` submits the value with the form: a checked box adds `name=value` (`on` when there is no `value`), an unchecked one adds nothing. Submit shows what the form sent.
 */
import { Card, Space, Text } from '@korzun/design/component';
import { Button, Checkbox, CheckboxGroup } from '@korzun/design/control';
import { type FormEvent, useState } from 'react';

const TOPICS = [
  { value: 'new', label: 'New releases' },
  { value: 'sales', label: 'Sales' },
  { value: 'events', label: 'Author events' },
];

export default function InAForm() {
  const [terms, setTerms] = useState(false);
  const [topics, setTopics] = useState(['new']);
  const [sent, setSent] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(new URLSearchParams(new FormData(e.currentTarget) as never).toString());
  };
  return (
    <Card title="Subscribe">
      <form onSubmit={submit}>
        <Space direction="vertical">
          <CheckboxGroup
            label="Topics"
            name="topic"
            options={TOPICS}
            value={topics}
            onChange={setTopics}
          />
          <Checkbox name="terms" label="I accept the terms" checked={terms} onChange={setTerms} />
          <Space justify="end">
            <Button type="primary" submit>
              Subscribe
            </Button>
          </Space>
          {sent !== null && <Text tone="muted">Sent {sent || 'nothing'}</Text>}
        </Space>
      </form>
    </Card>
  );
}
