/** Preview */
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function Preview() {
  return (
    <Text as="p">
      Read the <TextLink to="">docs</TextLink> first.
    </Text>
  );
}
