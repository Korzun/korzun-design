/** Align
 * `align` sets the text's horizontal alignment: `'start'`, `'center'` or `'end'`. Centre it under a centred form title, as on a sign-in screen.
 */
import { ErrorMessage, Space, Text } from '@korzun/design/component';

export default function Align() {
  return (
    <Space direction="vertical" gap="md">
      {(['start', 'center', 'end'] as const).map((align) => (
        <Space key={align} direction="vertical" gap="xs">
          <Text tone="muted" size="sm">
            {`align="${align}"`}
          </Text>
          <ErrorMessage align={align}>Incorrect email or password.</ErrorMessage>
        </Space>
      ))}
    </Space>
  );
}
