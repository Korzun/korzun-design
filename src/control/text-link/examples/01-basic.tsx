/** In a sentence
 * A link takes the size, weight and line height of the text around it, so it sits in a
 * sentence like any other word. It is the brand colour, underlined softly at rest and fully on hover.
 * `to` is a route in the app; the gallery link points at the page you are on.
 */
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function Basic() {
  return (
    <Text as="p">
      Your files are kept for 30 days. Read the <TextLink to="">retention policy</TextLink> for what
      happens after that.
    </Text>
  );
}
