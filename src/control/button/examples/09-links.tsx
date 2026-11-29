/** Links
 * `to` renders a router link and `href` a plain anchor, both drawn as a button.
 * `external` opens an `href` in a new tab. A link keeps native keyboard
 * behaviour (Enter follows it); `disabled` or `loading` leaves it with no
 * destination and `aria-disabled`.
 */
import { Space } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

export default function Links() {
  return (
    <Space wrap>
      <Button to="/" type="primary">
        Library
      </Button>
      <Button href="https://github.com/Korzun/korzun-design" external>
        Source
      </Button>
      <Button to="/" disabled>
        Disabled
      </Button>
      <Button to="/" loading>
        Loading
      </Button>
    </Space>
  );
}
