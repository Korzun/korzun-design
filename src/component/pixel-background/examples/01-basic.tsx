/** Basic
 * A sign-in screen on the field. `PixelBackground` wraps the `Page`, so the
 * field fills the screen behind it; move the pointer over it to light the
 * cells around it.
 * @viewport screen
 */
import { Card, Heading, Page, PixelBackground, Space } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useState } from 'react';

export default function Basic() {
  const [email, setEmail] = useState<string | undefined>();
  const [password, setPassword] = useState<string | undefined>();
  const [signedIn, setSignedIn] = useState(false);
  return (
    <PixelBackground>
      <Page type="form" documentTitle="Sign in" header={<Heading level={1}>Acme</Heading>}>
        <Card>
          <Space as="form" direction="vertical" gap="xxl" action={() => setSignedIn(true)}>
            <Space direction="vertical" gap="md">
              <TextInput
                name="email"
                ariaLabel="Email"
                placeholder="Email"
                autoComplete="username"
                value={email}
                onChange={setEmail}
              />
              <TextInput
                name="password"
                ariaLabel="Password"
                placeholder="Password"
                password
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
            </Space>
            <Button type="primary" submit>
              {signedIn ? 'Signed in' : 'Sign in'}
            </Button>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
