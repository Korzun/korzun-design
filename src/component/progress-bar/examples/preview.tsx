/** Preview */
import { ProgressBar, Space } from '@korzun/design/component';

export default function Preview() {
  return (
    <Space direction="vertical" gap="md">
      <ProgressBar value={0.6} ariaLabel="Uploading cover.jpg" />
      <ProgressBar value={0.9} tone="success" ariaLabel="Uploading notes.pdf" />
    </Space>
  );
}
