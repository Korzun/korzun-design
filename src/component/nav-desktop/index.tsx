import cx from 'classnames';
import { type ReactNode, useId } from 'react';
import { Link } from 'react-router';

import { NavBadge, hasBadge } from '../../shared/nav-badge.js';
import { ariaCurrent, type NavItem } from '../nav-types.js';
import { useStyle } from './style.js';

export { NAV_DESKTOP_MOBILE_HEIGHT } from './style.js';

export interface NavDesktopProps {
  /** Destinations, rendered in order and keyed by `to`, so each `to` must be unique. */
  items: NavItem[];
  /** `'tabs'`: centred icon and label tabs on `bg.page`, the active one underlined. `'links'`: a site header, text links left-aligned after `brand` on `bg.card` with a rule under it, the active one in brand colour. */
  variant?: 'tabs' | 'links';
  /** A logo or name on the leading side, such as a link home. */
  brand?: ReactNode;
  /** Content on the trailing side, such as a theme switch or an account menu. */
  end?: ReactNode;
  /** Below the mobile breakpoint: `'hide'` hides the bar (pair it with `NavMobile`); `'scroll'` keeps it as a sticky header, brand and end on the first row and the links on a second that scrolls sideways, `NAV_DESKTOP_MOBILE_HEIGHT` tall. */
  mobile?: 'hide' | 'scroll';
  /** The `<nav>` landmark's accessible name. */
  ariaLabel?: string;
}

/**
 * The top navigation bar, in normal flow. `variant="tabs"` is the app's centred icon
 * tabs; `variant="links"` is a site header with a brand and text links. Hidden below the
 * mobile breakpoint unless `mobile="scroll"`. Must render inside a react-router router.
 */
export const NavDesktop = ({
  items,
  variant = 'tabs',
  brand,
  end,
  mobile = 'hide',
  ariaLabel = 'Main',
}: NavDesktopProps) => {
  const styles = useStyle();
  const links = variant === 'links';

  return (
    <header
      data-testid="nav-desktop"
      className={cx(styles.root, links ? styles.links : styles.tabs, styles[mobile])}
    >
      <div className={cx(styles.inner, links ? styles.linksInner : styles.tabsInner)}>
        {brand !== undefined && (
          <div className={cx(styles.brand, links ? styles.linksBrand : styles.tabsBrand)}>
            {brand}
          </div>
        )}
        <nav
          aria-label={ariaLabel}
          className={cx(styles.nav, links ? styles.linksNav : styles.tabsNav)}
        >
          <div className={cx(styles.list, links ? styles.linksList : styles.tabsList)}>
            {items.map((item) => (
              <NavDesktopLink key={item.to} item={item} links={links} styles={styles} />
            ))}
          </div>
        </nav>
        {end !== undefined && <div className={cx(styles.end, !links && styles.tabsEnd)}>{end}</div>}
      </div>
    </header>
  );
};

const NavDesktopLink = ({
  item: { to, label, Icon, active, badge, badgeMax, badgeLabel },
  links,
  styles,
}: {
  item: NavItem;
  links: boolean;
  styles: ReturnType<typeof useStyle>;
}) => {
  const id = useId();
  const labelId = `${id}label`;
  const badgeId = `${id}badge`;
  const badgeProps = { badge, badgeMax, badgeLabel, labelId: badgeId };

  return (
    <Link
      className={cx(styles.item, links ? styles.linksItem : styles.tabsItem, {
        [styles.active]: active,
      })}
      aria-current={ariaCurrent(active)}
      // Named by the label and the badge's words, not by the visible count:
      // a capped `9+` would otherwise be read as well as "12 new".
      aria-labelledby={hasBadge(badge) ? `${labelId} ${badgeId}` : undefined}
      to={to}
    >
      {/* The icon and its badge share a positioned wrapper so the badge
          can sit on the icon's upper-right corner, the way an app badge
          does. Anchoring to the whole item instead would pin it to the
          item's corner — past the end of the label. */}
      {Icon && (
        <span className={styles.iconWrap}>
          <Icon height={14} width={14} />
          <NavBadge {...badgeProps} />
        </span>
      )}
      <span id={labelId} className={links ? styles.linksLabel : undefined}>
        {label}
      </span>
      {/* With no icon to sit on, the badge follows the label. */}
      {!Icon && <NavBadge {...badgeProps} inline />}
    </Link>
  );
};
