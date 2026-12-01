/** Inherited colour
 * `tone="inherit"` takes the colour of the text around it and is always underlined, so a link
 * in muted or coloured text keeps that text's contrast.
 */
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function Inherit() {
  return (
    <Text as="p" tone="muted">
      Changes are saved as you type.{' '}
      <TextLink to="" tone="inherit">
        Undo the last change
      </TextLink>
    </Text>
  );
}
