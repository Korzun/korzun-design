/** In a row, or a column aligned to start
 * The bar has no width of its own: beside a label in a row it grows to fill what is left, and in a column it stretches across even when the column aligns its children to the start.
 */
import { ProgressBar, Space, Text } from '@korzun/design/component';

export default function InARow() {
  return (
    <Space direction="vertical" gap="md">
      <Space align="center">
        <Text>report.pdf</Text>
        <ProgressBar value={0.35} ariaLabel="Uploading report.pdf" />
      </Space>
      <Space direction="vertical" align="start" gap="xs">
        <Text>Setup</Text>
        <ProgressBar value={2} max={5} unit=" of 5" ariaLabel="Setup steps done" />
      </Space>
    </Space>
  );
}
