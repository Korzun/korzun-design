/** Form
 * `type="form"` centres a `layout.formWidth` column in the viewport, for a sign-in
 * or a set-password screen. `header` (a logo) sits above the children, with
 * `space.xxxxl` between them and `space.xxl` between the children. There is no
 * actions bar or back button: `headerActions`, `back` and `footerActions` are ignored.
 * @viewport screen
 */
import { Card, Heading, Page, Space } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Form() {
  const [email, setEmail] = useState<string | undefined>();
  return (
    <Page type="form" documentTitle="Reset password" header={<Heading level={1}>Acme</Heading>}>
      <Card>
        <Space as="form" direction="vertical" gap="xxl">
          <TextInput
            name="email"
            ariaLabel="Email"
            placeholder="Email"
            value={email}
            onChange={setEmail}
          />
          <Button type="primary" submit>
            Send reset link
          </Button>
        </Space>
      </Card>
      <Button to="/sign-in">Back to sign in</Button>
    </Page>
  );
}
