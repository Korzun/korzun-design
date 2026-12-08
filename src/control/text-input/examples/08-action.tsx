/** Action
 * `action` puts an icon button inside the field's right end. Give it an
 * `ariaLabel`, since the icon alone has no name. Here it clears the search.
 */
import { Space, Text } from '@korzun/design/component';
import { TextInput } from '@korzun/design/control';
import { CircleXFilledIcon } from '@korzun/design/icon/filled';
import { useState } from 'react';

export default function Action() {
  const [query, setQuery] = useState<string | undefined>('Earthsea');
  return (
    <Space direction="vertical">
      <TextInput
        name="query"
        label="Search"
        value={query}
        onChange={setQuery}
        action={{
          icon: CircleXFilledIcon,
          ariaLabel: 'Clear search',
          action: () => setQuery(undefined),
        }}
      />
      <Text tone="muted">Query: {query === undefined ? 'none' : `“${query}”`}</Text>
    </Space>
  );
}
