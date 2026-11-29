/** With meta
 * `meta` is a small line under the title and `description` is longer text under that. Both take any node, so they can hold a link. A long description lets the line grow with the entry and still reach the next dot.
 */
import { Chip, Timeline } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';

// A link is plain content to a Timeline, so the example colours its own with theme tokens.
const useStyles = createUseStyles((theme: Theme) => ({
  link: {
    color: theme.color.brand.default,
    '&:hover': { color: theme.color.brand.linkHover },
  },
}));

export default function WithMeta() {
  const styles = useStyles();
  return (
    <Timeline
      items={[
        {
          key: 'v3',
          title: (
            <a href="https://github.com/Korzun/korzun-design/releases" className={styles.link}>
              Version 3.0 released
            </a>
          ),
          meta: (
            <>
              <time dateTime="2026-11-28">28 Nov 2026</time> · Simon
            </>
          ),
          description:
            'Adds the Timeline, Combobox and FileDrop components, and moves the theme to a device-wide setting. Upgrading needs no code changes unless you override the nav tokens, in which case read the migration notes first.',
          tone: 'success',
        },
        {
          key: 'rc',
          title: 'Release candidate',
          meta: (
            <Chip size="sm" tone="warning">
              Pre-release
            </Chip>
          ),
          tone: 'warning',
        },
        {
          key: 'start',
          title: 'Work started',
          meta: '14 Oct 2026',
          description: 'First commit.',
        },
      ]}
    />
  );
}
