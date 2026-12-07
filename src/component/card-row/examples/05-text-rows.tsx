/** Rows of text
 * `size="large"` pads a row like a large card's body (`space.xl`), for rows of text
 * with nothing in the corner: a list of link rows on the page, each a name and a
 * line of detail. The default compact padding is for a row with a cover in its corner.
 */
import { CardRow, MetaLine, Space, Text } from '@korzun/design/component';

const assistants = [
  { id: 'claude', name: 'Claude', detail: ['Last used 4 hours ago', '9 calls this week'] },
  { id: 'code', name: 'Claude Code', detail: ['Last used 2 hours ago', '4 calls this week'] },
];

export default function TextRows() {
  return (
    <Space direction="vertical" gap="sm">
      {assistants.map((a) => (
        <CardRow key={a.id} size="large" to={`/assistants/${a.id}`} linkLabel={`Open ${a.name}`}>
          <Space direction="vertical" gap="xs">
            <Text weight="medium">{a.name}</Text>
            <Text size="sm" tone="muted">
              <MetaLine separator="·" items={a.detail} />
            </Text>
          </Space>
        </CardRow>
      ))}
    </Space>
  );
}
