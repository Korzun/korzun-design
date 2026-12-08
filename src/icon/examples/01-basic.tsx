/** Basic
 * An icon next to a text label is decorative, so it takes `aria-hidden`. A standalone icon that carries meaning takes `role="img"` and an `aria-label`. The button flips the state, and both icons follow it.
 */
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { AlertOctagonFilledIcon, CheckFilledIcon } from '@korzun/design/icon/filled';
import { useState } from 'react';

export default function Basic() {
  const [valid, setValid] = useState(true);
  const Icon = valid ? CheckFilledIcon : AlertOctagonFilledIcon;
  return (
    <Space direction="vertical" gap="md" align="start">
      <Text size="sm" tone="muted">
        Decorative, beside a label
      </Text>
      <Space gap="xs">
        <Icon width={15} height={15} aria-hidden />
        <Text>{valid ? 'Book is valid' : 'Book has problems'}</Text>
      </Space>
      <Text size="sm" tone="muted">
        Standalone, named for screen readers
      </Text>
      <Icon width={24} height={24} role="img" aria-label={valid ? 'Valid' : 'Has problems'} />
      <Space>
        <Button onClick={() => setValid(!valid)}>
          {valid ? 'Mark as broken' : 'Mark as valid'}
        </Button>
      </Space>
    </Space>
  );
}
