/** Preview */
import { Timeline } from '@korzun/design/component';
import { CheckFilledIcon } from '@korzun/design/icon/filled';

export default function Preview() {
  return (
    <Timeline
      items={[
        {
          key: 'a',
          title: 'Published',
          meta: '2 hours ago',
          icon: CheckFilledIcon,
          tone: 'success',
        },
        { key: 'b', title: 'Reviewed', meta: 'Yesterday', tone: 'info' },
        { key: 'c', title: 'Draft created', meta: '3 days ago' },
      ]}
    />
  );
}
