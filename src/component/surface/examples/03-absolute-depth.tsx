/** Absolute depth
 * A box that sits on the page whatever is above it takes `depth={0}`: its controls get page-level corners even when it is drawn inside a Card. Without `depth`, the contents sit one level deeper than the surface around.
 */
import { Card, Space, Surface, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

export default function AbsoluteDepth() {
  return (
    <Card title="Card">
      <Space direction="vertical" gap="sm">
        <Space>
          <Surface>
            <Button>One level deeper</Button>
          </Surface>
          <Text tone="muted">Default: card level plus one</Text>
        </Space>
        <Space>
          <Surface depth={0}>
            <Button>Page level</Button>
          </Surface>
          <Text tone="muted">depth=0: the page radius</Text>
        </Space>
      </Space>
    </Card>
  );
}
