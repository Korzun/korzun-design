/** Basic
 * A short history: each entry has a `title` and a `meta` line, and a line joins one dot to the next.
 */
import { Timeline } from '@korzun/design/component';

export default function Basic() {
  return (
    <Timeline
      items={[
        { key: 'published', title: 'Published', meta: '2 hours ago' },
        { key: 'reviewed', title: 'Reviewed by Anna', meta: 'Yesterday' },
        { key: 'drafted', title: 'Draft created', meta: '3 days ago' },
      ]}
    />
  );
}
