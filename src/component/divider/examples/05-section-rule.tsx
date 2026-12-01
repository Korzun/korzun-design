/** Section rule in a card
 * A rule between two sections of one Card, as a border above the second section would draw it: `bleed={false}` keeps it inside the card's padding, and `compact` drops the label line a bare divider otherwise reserves, so the stack's `gap` alone sets the space on each side.
 */
import { Card, Divider, MetaLine, Space, Text } from '@korzun/design/component';

export default function SectionRule() {
  return (
    <Card>
      <Space direction="vertical" gap="xl" split={<Divider bleed={false} compact />}>
        <Space direction="vertical" gap="xs">
          <Text weight="semibold">Quarterly report</Text>
          <Text tone="muted">Prepared by the finance team</Text>
        </Space>
        <MetaLine
          items={[
            { label: 'Status', value: 'Draft' },
            { label: 'Pages', value: '24' },
            { label: 'Updated', value: 'Nov 28, 2026' },
          ]}
        />
      </Space>
    </Card>
  );
}
