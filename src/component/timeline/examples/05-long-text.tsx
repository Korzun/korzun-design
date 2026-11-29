/** Long text
 * A title that wraps keeps the dot beside its first line, and a long unbroken word wraps instead of widening the list.
 */
import { Card, Timeline } from '@korzun/design/component';

export default function LongText() {
  return (
    <Card title="Activity">
      <Timeline
        items={[
          {
            key: 'a',
            title:
              'Imported “The Brothers Karamazov (Translated by Constance Garnett, with an introduction and notes)” from the shared library',
            meta: 'checksum 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
            description:
              'The file was converted from MOBI, the cover was re-cut to 2:3, and three chapters whose headings were missing were given titles from the contents page.',
            tone: 'success',
          },
          { key: 'b', title: 'Short entry', meta: 'Yesterday', tone: 'info' },
        ]}
      />
    </Card>
  );
}
