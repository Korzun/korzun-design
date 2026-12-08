/** Every Tabler icon
 * `@korzun/design/icon/outline` and `@korzun/design/icon/filled` carry all of Tabler's icons, named after their Tabler file: `heart` is `HeartIcon` in outline and `HeartFilledIcon` in filled. The button swaps the set.
 */
import { Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { BellFilledIcon, HeartFilledIcon, StarFilledIcon } from '@korzun/design/icon/filled';
import { BellIcon, HeartIcon, StarIcon } from '@korzun/design/icon/outline';
import { useState } from 'react';

const outline = [
  ['HeartIcon', HeartIcon],
  ['StarIcon', StarIcon],
  ['BellIcon', BellIcon],
] as const;
const filled = [
  ['HeartFilledIcon', HeartFilledIcon],
  ['StarFilledIcon', StarFilledIcon],
  ['BellFilledIcon', BellFilledIcon],
] as const;

export default function TablerSets() {
  const [isFilled, setFilled] = useState(false);
  const icons = isFilled ? filled : outline;
  return (
    <Space direction="vertical" gap="lg" align="start">
      <Space gap="xl">
        {icons.map(([name, Icon]) => (
          <Space direction="vertical" key={name} gap="xs" align="center">
            <Icon width={32} height={32} aria-hidden />
            <Text size="sm" tone="muted">
              {name}
            </Text>
          </Space>
        ))}
      </Space>
      <Space>
        <Button onClick={() => setFilled(!isFilled)}>
          {isFilled ? 'Show outline' : 'Show filled'}
        </Button>
      </Space>
    </Space>
  );
}
