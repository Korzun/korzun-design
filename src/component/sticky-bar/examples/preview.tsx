/** Preview */
import { StickyBar } from '@korzun/design/component';
import { Button } from '@korzun/design/control';

export default function Preview() {
  return (
    <StickyBar open status="2 unsaved changes">
      <Button>Discard</Button>
      <Button type="primary">Save</Button>
    </StickyBar>
  );
}
