/**
 * Sign in
 *
 * A centred sign-in card with Forgot password? below it, on the page background.
 * @viewport screen
 */
import { Card, Page, Space } from '@korzun/design/component';
import { Button, TextInput } from '@korzun/design/control';
import { useToast } from '@korzun/design/toast';
import { useState } from 'react';

// Stands in for your auth call.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function SignIn() {
  const toast = useToast();
  const [username, setUsername] = useState<string | undefined>();
  const [password, setPassword] = useState<string | undefined>();

  // A form action: the submit Button shows its spinner while this runs.
  const signIn = async () => {
    await wait(600);
    toast('Signed in', 'success');
  };

  return (
    <Page type="form" documentTitle="Sign in">
      <Card>
        <form action={signIn}>
          <Space direction="vertical" gap="xxl">
            <Space direction="vertical" gap="md">
              <TextInput
                name="username"
                placeholder="Username or email"
                autoCapitalize="none"
                autoComplete="username"
                value={username}
                onChange={setUsername}
              />
              <TextInput
                name="password"
                placeholder="Password"
                password
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
            </Space>
            <Button type="primary" submit>
              Sign In
            </Button>
          </Space>
        </form>
      </Card>
      <Button onClick={() => toast('Check your email for a reset link', 'info')}>
        Forgot password?
      </Button>
    </Page>
  );
}
