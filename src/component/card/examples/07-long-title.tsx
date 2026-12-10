/** Long titles
 * A title stays on one line: one too long for the header ends in an ellipsis, and a string title
 * shows in full as a tooltip on hover. The header keeps its height, a collapsible card's chevron
 * keeps its size, and the subtitle and header action stay whole. To show every word instead, pass
 * `wrapTitle`, as the last card does: the title wraps onto as many lines as it needs.
 */
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

const long =
  'Updated “Hiring Manager Interview – Software Engineer, Agentic Core”: details, transcript, speakers, speaker guesses, notes, summary, tags';

export default function LongTitles() {
  return (
    <Space direction="vertical">
      <Card isCollapsible title="Added “Context – Standup”">
        <Text>Short title</Text>
      </Card>
      <Card isCollapsible title={long}>
        <Text>Long title</Text>
      </Card>
      <Card
        title={long}
        subTitle="7 fields"
        headerAction={<Button onClick={() => {}}>Revert</Button>}
      >
        <Text>With a subtitle and a header action</Text>
      </Card>
      <Card isCollapsible wrapTitle defaultCollapsed={false} title={long}>
        <Text>Wrapped title</Text>
      </Card>
    </Space>
  );
}
