// Internal, not exported from any barrel. Used by NavDesktop, NavMobile and
// Tabs, so a badge reads the same wherever it sits.
import cx from 'classnames';

import type { NavItem } from '../component/nav-types.js';
import { createUseStyles, type Theme } from '../theme/index.js';

// Literals, all geometry of the badge (no tokens at this size):
// - '-6px' / '-8px', '-3px' / '-4px': the count's and the dot's overhang past
//   the icon's top-right corner, as a platform notification badge sits.
// - '16px': the count's height, line height and minimum width (a circle for one digit).
// - '8px': the dot's diameter.
// - '0.65rem': the count's font size, smaller than the fontSize scale goes.
// - visually hidden: '1px' box, '-1px' margin and 'rect(0 0 0 0)' clip, the
//   standard recipe that keeps text readable to screen readers only.
const useStyle = createUseStyles((theme: Theme) => ({
  // `pointerEvents: none` so the badge never eats a click meant for the tab beneath it.
  count: {
    position: 'absolute',
    top: '-6px',
    right: '-8px',
    minWidth: '16px',
    height: '16px',
    padding: `0 ${theme.space.xs}`,
    boxSizing: 'border-box',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.danger.default,
    color: theme.color.bg.page,
    fontSize: '0.65rem',
    lineHeight: '16px',
    textAlign: 'center',
    pointerEvents: 'none',
  },
  dot: {
    position: 'absolute',
    top: '-3px',
    right: '-4px',
    width: '8px',
    height: '8px',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.danger.default,
    pointerEvents: 'none',
  },
  // Without an icon the badge follows the label in the row instead of
  // overhanging a corner.
  inline: {
    position: 'static',
    display: 'inline-block',
    verticalAlign: 'middle',
    flexShrink: 0,
  },
  hidden: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    margin: '-1px',
    padding: 0,
    border: 0,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
  },
}));

/** Whether `badge` draws anything: a positive count or a dot. */
export const hasBadge = (badge: NavItem['badge']): badge is number | 'dot' =>
  badge === 'dot' || (typeof badge === 'number' && badge > 0);

/** What a screen reader hears for an item's badge. */
export const badgeText = ({ badge, badgeLabel }: Pick<NavItem, 'badge' | 'badgeLabel'>): string =>
  badgeLabel ?? (badge === 'dot' ? 'New' : `${badge} new`);

/**
 * The red count or dot of a nav item, shared by `NavDesktop` and `NavMobile`.
 * A count above `badgeMax` (default 9; anything but a positive integer also
 * means 9) reads `9+`. With `labelId` it also renders the badge's accessible
 * text in a visually hidden span under that id, which the item's link names
 * itself with (`aria-labelledby`); the visible count stays out of the name, so
 * a reader hears "Inbox 12 new", not "9+".
 */
export const NavBadge = ({
  badge,
  badgeMax,
  badgeLabel,
  labelId,
  inline = false,
}: Pick<NavItem, 'badge' | 'badgeMax' | 'badgeLabel'> & {
  /** Renders the accessible text under this id. Leave it out in `aria-hidden` copies. */
  labelId?: string;
  /** Follows a label instead of overhanging an icon's corner. */
  inline?: boolean;
}) => {
  const styles = useStyle();
  if (!hasBadge(badge)) return null;
  const max =
    typeof badgeMax === 'number' && Number.isInteger(badgeMax) && badgeMax > 0 ? badgeMax : 9;
  return (
    <>
      {badge === 'dot' ? (
        <span className={cx(styles.dot, inline && styles.inline)} data-testid="nav-badge-dot" />
      ) : (
        <span className={cx(styles.count, inline && styles.inline)}>
          {badge > max ? `${max}+` : badge}
        </span>
      )}
      {labelId !== undefined && (
        <span id={labelId} className={styles.hidden}>
          {badgeText({ badge, badgeLabel })}
        </span>
      )}
    </>
  );
};
