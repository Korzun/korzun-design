/** Preview */
import { FileDrop } from '@korzun/design/control';

export default function Preview() {
  return (
    <FileDrop
      label="Drop files here or click to browse"
      hint="PDF, up to 50 MB"
      onFiles={() => {}}
    />
  );
}
