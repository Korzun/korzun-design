/** Preview */
import { createUseStyles, type Theme } from '@korzun/design/theme';

const useStyle = createUseStyles((theme: Theme) => ({
  tab: {
    width: 180,
    padding: `${theme.space.sm} ${theme.space.lg}`,
    backgroundColor: theme.color.brand.light,
    border: `1px solid ${theme.color.brand.outline}`,
    borderRadius: theme.radius.lg,
    color: theme.color.text.primary,
    fontSize: theme.fontSize.sm,
    whiteSpace: 'nowrap',
  },
}));

// The browser tab the provider writes: the page title, then the app name.
export default function Preview() {
  const styles = useStyle();
  return <div className={styles.tab}>Settings · Bookplate</div>;
}
