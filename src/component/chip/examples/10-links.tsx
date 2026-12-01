/** Links
 * `to` makes a chip a router link and `href` a plain one; `external` opens it in a new tab. Either
 * way it is an `<a>` with the clickable look, so middle-click and open-in-new-tab work. With
 * `onRemove` the link and the × are siblings, never one inside the other.
 */
import { Chip, Space, Text } from '@korzun/design/component';
import { useState } from 'react';

const initial = ['Lisbon', 'Oslo', 'Kyoto'];

export default function Links() {
  const [cities, setCities] = useState(initial);
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        <Chip tone="user" to="/people/ada-lovelace">
          Ada Lovelace
        </Chip>
        <Chip tone="neutral" href="https://example.com/brief.pdf" external>
          brief.pdf
        </Chip>
      </Space>
      <Space wrap>
        {cities.map((city) => (
          <Chip
            key={city}
            to={`/cities/${city.toLowerCase()}`}
            onRemove={() => setCities(cities.filter((c) => c !== city))}
          >
            {city}
          </Chip>
        ))}
      </Space>
      <Text tone="muted">{cities.length === 0 ? 'All removed' : `${cities.length} cities`}</Text>
    </Space>
  );
}
