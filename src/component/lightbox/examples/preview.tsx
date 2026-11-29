/** Preview */
import { createUseStyles, type Theme } from '@korzun/design/theme';

const useStyle = createUseStyles((theme: Theme) => ({
  backdrop: {
    position: 'relative',
    width: 260,
    height: 170,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    backgroundColor: theme.color.overlay.backdrop,
  },
  picture: {
    width: 150,
    height: 112,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.brand.default,
    border: `2px solid ${theme.color.text.onPrimary}`,
  },
  close: {
    position: 'absolute',
    top: theme.space.md,
    right: theme.space.md,
    width: 18,
    height: 18,
    borderRadius: '50%',
    border: `2px solid ${theme.color.text.onPrimary}`,
  },
}));

// A picture centred on a dark backdrop, with the Close button in the corner.
export default function Preview() {
  const styles = useStyle();
  return (
    <div className={styles.backdrop}>
      <div className={styles.close} />
      <div className={styles.picture} />
    </div>
  );
}
