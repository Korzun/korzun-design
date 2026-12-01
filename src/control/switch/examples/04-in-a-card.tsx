/** In a Card
 * A setting row in the body takes the default `inset` track. A switch in the
 * header, with no nearby corner, is a `pill` by default (no `radius` needed);
 * with no visible label it needs an `ariaLabel`.
 */
import { Card, Space, Text } from '@korzun/design/component';
import { Switch } from '@korzun/design/control';
import { useState } from 'react';

export default function InACard() {
  const [isShared, setIsShared] = useState(false);
  const [comments, setComments] = useState(true);
  return (
    <Card
      title="Sharing"
      headerAction={
        <Switch
          name="isShared"
          ariaLabel="Share with the team"
          checked={isShared}
          onChange={setIsShared}
        />
      }
    >
      <Space direction="vertical">
        <Switch
          name="comments"
          label="Comments"
          layout="horizontal"
          description="Let people with access leave comments on the document."
          checked={comments}
          onChange={setComments}
        />
        <Text tone="muted">Shared with the team: {isShared ? 'yes' : 'no'}</Text>
      </Space>
    </Card>
  );
}
