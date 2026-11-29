/** Preview */
import { Timeline } from '@korzun/design/component';
import { CheckIcon } from '@korzun/design/icon';

export default function Preview() {
  return (
    <Timeline
      items={[
        { key: 'a', title: 'Published', meta: '2 hours ago', icon: CheckIcon, tone: 'success' },
        { key: 'b', title: 'Reviewed', meta: 'Yesterday', tone: 'info' },
        { key: 'c', title: 'Draft created', meta: '3 days ago' },
      ]}
    />
  );
}
