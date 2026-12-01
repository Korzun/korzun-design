/** Action
 * `onClick` with no `to` or `href` is an action inside the sentence: a `<button>` that looks like the link and takes the surrounding font. Enter and Space activate it.
 */
import { Space, Text } from '@korzun/design/component';
import { TextLink } from '@korzun/design/control';
import { useState } from 'react';

export default function Action() {
  const [shown, setShown] = useState(false);
  return (
    <Space direction="vertical" align="start">
      <Text as="p">
        report.pdf was uploaded to Archive.{' '}
        <TextLink onClick={() => setShown((value) => !value)}>
          {shown ? 'Hide details' : 'Show details'}
        </TextLink>
      </Text>
      {shown && <Text tone="muted">2.4 MB, uploaded today at 09:41.</Text>}
    </Space>
  );
}
