/** Branches
 * `branches` hangs entries off an item, such as copies merged into a record: each sits under the item's text and joins the main line on a curve. On the last item the line runs on to its last branch.
 */
import { Code, Timeline } from '@korzun/design/component';

export default function Branches() {
  return (
    <Timeline
      items={[
        {
          key: 'current',
          title: <Code>9f86d081</Code>,
          meta: 'Current · 28 Nov 2026',
          tone: 'info',
        },
        {
          key: 'edited',
          title: <Code>60303ae2</Code>,
          meta: 'Metadata edited · 3 Nov 2026',
          branches: [
            { key: 'dup', title: <Code>fd61a03a</Code>, meta: 'Merged duplicate · 2 Nov 2026' },
          ],
        },
        {
          key: 'imported',
          title: <Code>a1b2c3d4</Code>,
          meta: 'Imported · 14 Oct 2026',
          branches: [
            { key: 'kobo', title: <Code>e5f6a7b8</Code>, meta: 'Merged from Kobo · 16 Oct 2026' },
            {
              key: 'calibre',
              title: <Code>c9d0e1f2</Code>,
              meta: 'Merged from Calibre · 15 Oct 2026',
              description: 'Its reading progress moved to this book.',
              tone: 'success',
            },
          ],
        },
      ]}
    />
  );
}
