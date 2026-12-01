/** A link item
 * An item with `to` navigates instead of running code: a Cancel that returns to the list renders a link Button (`<a href>`), so middle-click and open-in-new-tab work. `to` excludes `submit`.
 */
import { PageFooterActions } from '@korzun/design/control';

export default function LinkItem() {
  return (
    <PageFooterActions
      items={[
        { label: 'Cancel', to: '/documents', align: 'leading' },
        { label: 'Save', onClick: () => {}, emphasis: true },
      ]}
    />
  );
}
