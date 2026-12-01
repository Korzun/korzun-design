/** Preview */
import { CopyField, CopyFieldList } from '@korzun/design/control';

export default function Preview() {
  return (
    <CopyFieldList>
      <CopyField layout="inline" label="Default" value="https://example.com/a" />
      <CopyField layout="inline" label="Staging" value="https://example.com/b" />
    </CopyFieldList>
  );
}
