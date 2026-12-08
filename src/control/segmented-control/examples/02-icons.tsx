/** Icons
 * An option with an `Icon` draws it above its label, which becomes a small
 * caption. `showLabels={false}` drops the captions and leaves icons only; the
 * `label` stays each segment's accessible name. `Icon` takes a component
 * (`ThumbDownEmojiIcon`), not an element.
 */
import { Space, Text } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { HandLoveYouEmojiIcon, HandOkEmojiIcon, ThumbDownEmojiIcon } from '@korzun/design/icon';
import { useState } from 'react';

const RATINGS = [
  { value: 'bad', label: 'Bad', Icon: ThumbDownEmojiIcon },
  { value: 'ok', label: 'Okay', Icon: HandOkEmojiIcon },
  { value: 'great', label: 'Great', Icon: HandLoveYouEmojiIcon },
] as const;

export default function Icons() {
  const [rating, setRating] = useState<(typeof RATINGS)[number]['value']>('ok');
  return (
    <Space direction="vertical" gap="xl" align="start">
      <Space direction="vertical" gap="xs" align="start">
        <Text size="sm" tone="muted">
          With captions
        </Text>
        <SegmentedControl label="Rating" options={RATINGS} value={rating} onChange={setRating} />
      </Space>
      <Space direction="vertical" gap="xs" align="start">
        <Text size="sm" tone="muted">
          {'showLabels={false}'}
        </Text>
        <SegmentedControl
          label="Rating"
          options={RATINGS}
          value={rating}
          onChange={setRating}
          showLabels={false}
        />
      </Space>
      <Text tone="muted">Rating: {rating}</Text>
    </Space>
  );
}
