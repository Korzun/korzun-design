/** In a heading line
 * Unlike a link-style Button, which sets its own size, a TextLink follows the heading it sits
 * in, and the small text beside it.
 */
import { Heading, Space, Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function InHeading() {
  return (
    <Space direction="vertical" gap="md">
      <Heading level={2}>
        <TextLink to="">Release notes</TextLink>
      </Heading>
      <Text size="xs" as="p">
        Posted by the team. <TextLink to="">See all posts</TextLink>
      </Text>
    </Space>
  );
}
