/** Empty
 * With no `items`, `empty` shows in place of the rows. Search and filtering stay the caller's, above the list.
 */
import { Space } from '@korzun/design/component';
import { PickList, TextInput } from '@korzun/design/control';
import { useState } from 'react';

const PROJECTS = [
  { key: 'website', title: 'Website redesign' },
  { key: 'mobile', title: 'Mobile app' },
  { key: 'docs', title: 'Documentation' },
];

export default function Empty() {
  const [query, setQuery] = useState('zzz');
  const items = PROJECTS.filter((project) =>
    project.title.toLowerCase().includes(query.trim().toLowerCase())
  );
  return (
    <Space direction="vertical" align="stretch">
      <TextInput
        name="search"
        label="Search projects"
        value={query}
        onChange={(next) => setQuery(next ?? '')}
      />
      <PickList
        items={items}
        ariaLabel="Projects to link"
        empty="No projects match."
        onPick={() => {}}
      />
    </Space>
  );
}
