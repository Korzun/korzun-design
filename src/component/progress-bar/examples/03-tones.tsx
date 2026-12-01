/** Tones
 * `tone` colours the fill: `brand` (the default), a status colour, or a quiet `neutral` grey. The track stays the same light border colour.
 */
import { ProgressBar, Space } from '@korzun/design/component';

const TONES = ['brand', 'success', 'warning', 'danger', 'neutral'] as const;

export default function Tones() {
  return (
    <Space direction="vertical" gap="md">
      {TONES.map((tone) => (
        <ProgressBar key={tone} value={0.6} tone={tone} ariaLabel={`${tone} progress`} />
      ))}
    </Space>
  );
}
