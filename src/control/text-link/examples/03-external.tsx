/** External
 * `href` renders a plain anchor, and `external` opens it in a new tab with
 * `rel="noopener noreferrer"`. A Ctrl, Cmd, Shift or middle click is left to the browser, so
 * "open in a new tab" works on every link here.
 */
import { Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';

export default function External() {
  return (
    <Text as="p">
      The source is on{' '}
      <TextLink href="https://github.com/Korzun/korzun-design" external>
        GitHub
      </TextLink>
      , and the page you are on is <TextLink href="#top">linked by href</TextLink> too.
    </Text>
  );
}
