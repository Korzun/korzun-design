/** Add a label tone
 * `labelTone(hue)` builds a chip colourway for both modes from one OKLCH hue (0–360) by the library's rule, so its text holds 4.5:1 on its tint over every surface, light and dark. Pass its `light` and `dark` through `extend` under `color.chip`, type the key by augmenting `ChipTones` with `declare module '@korzun/design/theme'`, and every component that takes a `ChipTone` (Chip, ChipsInput, Timeline) takes the new tone. Pick a hue at least 25° from the label tones already in use.
 */
import { Chip, Space, type ChipTone } from '@korzun/design/component';
import { ThemeProvider, labelTone, type ThemeExtension } from '@korzun/design/theme';

// A real app types the key once, and needs no casts below:
//   declare module '@korzun/design/theme' {
//     interface ChipTones { podcast: ChipColourway }
//   }
const podcast = labelTone(190);

const extend = {
  light: { color: { chip: { podcast: podcast.light } } },
  dark: { color: { chip: { podcast: podcast.dark } } },
} as { light: ThemeExtension; dark: ThemeExtension };

export default function AddLabelTone() {
  return (
    <ThemeProvider extend={extend}>
      <Space wrap>
        <Chip tone={'podcast' as ChipTone}>In Our Time</Chip>
        <Chip tone="series">Discworld</Chip>
        <Chip tone="book">Middlemarch</Chip>
      </Space>
    </ThemeProvider>
  );
}
