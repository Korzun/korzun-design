/** Max and units
 * `max` is the value that means done (default 1, a fraction). The default `unit`, `'%'`, shows the percentage of `max`; any other `unit` shows the value itself followed by it, verbatim, so include a leading space when you want one. `label="none"` hides the text, and screen readers still hear it.
 */
import { ProgressBar, Space, Text } from '@korzun/design/component';

export default function Units() {
  return (
    <Space direction="vertical" gap="md">
      <Space direction="vertical" gap="xs">
        <ProgressBar value={42} max={100} ariaLabel="Upload progress" />
        <Text tone="muted">value 42, max 100</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={3} max={5} unit=" of 5" ariaLabel="Setup steps done" />
        <Text tone="muted">value 3, max 5, unit " of 5"</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={7} max={10} unit="" ariaLabel="Files uploaded" />
        <Text tone="muted">value 7, max 10, unit ""</Text>
      </Space>
      <Space direction="vertical" gap="xs">
        <ProgressBar value={0.6} label="none" ariaLabel="Upload progress, no visible text" />
        <Text tone="muted">label="none"</Text>
      </Space>
    </Space>
  );
}
