/** Icons
 * `icon` takes an icon component, not an element, and draws it in place of the dot in the entry's tone. The icon is decorative: the title says what happened.
 */
import { Timeline } from '@korzun/design/component';
import { CheckFilledIcon } from '@korzun/design/icon/filled';
import { ClockIcon, UploadIcon, XIcon } from '@korzun/design/icon/outline';

export default function Icons() {
  return (
    <Timeline
      items={[
        {
          key: 'done',
          title: 'Import finished',
          meta: 'Just now',
          icon: CheckFilledIcon,
          tone: 'success',
        },
        {
          key: 'failed',
          title: 'Cover upload failed',
          meta: '4 minutes ago',
          icon: XIcon,
          tone: 'danger',
        },
        {
          key: 'upload',
          title: 'Upload started',
          meta: '6 minutes ago',
          icon: UploadIcon,
          tone: 'info',
        },
        { key: 'queued', title: 'Queued', meta: '7 minutes ago', icon: ClockIcon },
        { key: 'dot', title: 'An entry with no icon keeps its dot', meta: '8 minutes ago' },
      ]}
    />
  );
}
