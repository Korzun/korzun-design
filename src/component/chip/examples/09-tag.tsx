/** Tag
 * `size="xs"` is a tag: the smallest chip, in bold capitals with no visible border. Use it for the kind or status that leads a row, such as the type of each result.
 */
import { Space, Chip, Text } from '@korzun/design/component';

export default function Tag() {
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space>
        <Chip size="xs" tone="info">
          Project
        </Chip>
        <Text>Website redesign</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="user">
          Person
        </Chip>
        <Text>Sam Rivera</Text>
      </Space>
      <Space>
        <Chip size="xs" tone="stage">
          Draft
        </Chip>
        <Text>Quarterly report</Text>
      </Space>
    </Space>
  );
}
