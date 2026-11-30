/** Align, wrap, case and mono
 * `align` positions the text in its box, `breakWords` wraps a long unbroken
 * string, `uppercase` and `mono` change the case and the font. `del` marks a
 * struck-out old value.
 */
import { Space, Text } from '@korzun/design/component';

export default function Layout() {
  return (
    <Space direction="vertical" gap="sm">
      <Text as="div" align="center">
        align="center"
      </Text>
      <Text as="div" align="end">
        align="end"
      </Text>
      <Text as="div" uppercase size="xs" tone="muted" weight="semibold">
        uppercase label
      </Text>
      <Text as="div" mono>
        mono: 3f2a-91bc-0d44
      </Text>
      <div style={{ width: 160 }}>
        <Text as="div" breakWords mono>
          breakWords: a-very-long-unbroken-file-name-without-spaces.epub
        </Text>
      </div>
      <Text as="div">
        <Text as="del" tone="muted">
          $24
        </Text>{' '}
        <Text tone="brand" weight="semibold">
          $18
        </Text>
      </Text>
    </Space>
  );
}
