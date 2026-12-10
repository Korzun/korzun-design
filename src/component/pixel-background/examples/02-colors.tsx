/** Colours
 * `pixelPalette` builds a palette that keeps the card distinct: it starts at the
 * page colour and steps away from the card's lightness, in a tint's hue. Built
 * from `useTheme()`'s colours, it follows the mode. Shown over `perlin` noise,
 * which spans more of the palette than the default shimmer.
 * @viewport screen
 */
import { Card, Page, PixelBackground, pixelPalette, Space, Text } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useTheme } from '@korzun/design/theme';
import { useState } from 'react';

type Name = 'default' | 'dusk' | 'sage' | 'ember';

const tints: Record<Exclude<Name, 'default'>, string | string[]> = {
  dusk: '#6D5BD0',
  sage: '#4F9D69',
  ember: ['#D08A3C', '#C2513A'],
};

export default function Colours() {
  const theme = useTheme();
  const [name, setName] = useState<Name>('dusk');
  const colors =
    name === 'default'
      ? undefined
      : pixelPalette({
          page: theme.color.bg.page,
          surface: theme.color.bg.card,
          tint: tints[name],
        });
  return (
    <PixelBackground colors={colors} noise="perlin">
      <Page type="form" documentTitle="Colours">
        <Card>
          <Space direction="vertical" gap="md">
            <SegmentedControl
              label="Palette"
              showLabels
              value={name}
              onChange={setName}
              options={[
                { value: 'default', label: 'Default' },
                { value: 'dusk', label: 'Dusk' },
                { value: 'sage', label: 'Sage' },
                { value: 'ember', label: 'Ember' },
              ]}
            />
            <Text tone="muted">
              {colors ? colors.join(' → ') : 'Greys from bg.page, away from bg.card'}
            </Text>
          </Space>
        </Card>
      </Page>
    </PixelBackground>
  );
}
