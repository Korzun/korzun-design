/** Tag
 * `size="xs"` is a tag: the smallest chip, in bold capitals with no visible border. Use it for the kind or status that leads a row, such as the type of each result.
 */
import { Space, Chip, Text } from '@korzun/design/component';

export default function Tag() {
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space>
        <Chip size="xs" tone="series">
          Series
        </Chip>
        <Text>The Dispossessed</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="author">
          Author
        </Chip>
        <Text>Ursula K. Le Guin</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="stage">
          Draft
        </Chip>
        <Text>Chapter 12</Text>
      </Space>
    </Space>
  );
}
