/** Extend the theme with app tokens
 * `extend` merges the app's own tokens over the library's, per mode: it can override a library token (here the brand colour) or add keys of your own. Type your keys by augmenting `Theme` with `declare module '@korzun/design/theme'`. Define the object once, at module level, so the theme is not rebuilt on every render.
 */
import { Space, Text } from '@korzun/design/component';
import {
  ThemeProvider,
  createUseStyles,
  type Theme,
  type ThemeExtension,
} from '@korzun/design/theme';

type AppTheme = Theme & { cover: { accent: string } };

// `cover` is not a key of `Theme` until the app augments it, so the compiler
// rejects it in a `ThemeExtension` literal; the cast says "I know" (a real app
// would augment `Theme` and need no cast).
const extend: { light: ThemeExtension; dark: ThemeExtension } = {
  light: {
    color: { brand: { default: '#7c3aed' } },
    cover: { accent: '#db2777' },
  } as ThemeExtension,
  dark: {
    color: { brand: { default: '#a78bfa' } },
    cover: { accent: '#f472b6' },
  } as ThemeExtension,
};

const useStyle = createUseStyles((theme: AppTheme) => ({
  swatch: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.md,
    border: `1px solid ${theme.color.border.default}`,
  },
  brand: { backgroundColor: theme.color.brand.default },
  accent: { backgroundColor: theme.cover.accent },
}));

const Swatches = () => {
  const styles = useStyle();
  return (
    <Space gap="md" align="center">
      <div className={`${styles.swatch} ${styles.brand}`} />
      <Text tone="muted">brand (overridden)</Text>
      <div className={`${styles.swatch} ${styles.accent}`} />
      <Text tone="muted">cover.accent (added)</Text>
    </Space>
  );
};

export default function Extend() {
  return (
    <ThemeProvider extend={extend}>
      <Swatches />
    </ThemeProvider>
  );
}
