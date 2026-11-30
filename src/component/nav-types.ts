import type { ReactElement } from 'react';

import type { IconProps } from '../icon/index.js';

/** A single navigation destination, shared by the desktop and mobile layouts. */
export interface NavItem {
  /** Route path passed to react-router `<Link to>`. Must be unique within a list, as it is the key. */
  to: string;
  /** Visible text. */
  label: string;
  /** An icon component (`HomeIcon`), not an element. Drawn at 14×14 in a tab and 18×18 in a `NavMobile` circle. Without one the item shows its label alone. */
  Icon?: (props: IconProps) => ReactElement;
  /** You compute this, for example from `useLocation().pathname`: the nav does not match routes. `true` is the current page (`aria-current="page"`); `'section'` is a page inside this item's section (`aria-current="true"`). Both are drawn as current. */
  active: boolean | 'section';
  /** A positive number draws a red count (on the icon's corner, or after the label without an icon) and `0` draws nothing. `'dot'` draws a red dot for "active, nothing to decide yet". */
  badge?: number | 'dot';
  /** The largest count shown as it is; above it the badge reads `9+` (for the default 9). Anything but a positive integer (`0`, a negative or a fraction) falls back to 9. */
  badgeMax?: number;
  /** What screen readers hear for the badge, read after the label. Defaults to `` `${badge} new` `` for a count and `'New'` for a dot. */
  badgeLabel?: string;
}

/** A `NavItem` whose `Icon` is required: for the shapes that draw the icon alone, such as `NavPill.collapsed`. */
export type NavIconItem = NavItem & {
  /** An icon component (`HomeIcon`), not an element; required here because the shape draws the icon alone (18×18 in a `NavMobile` circle). */
  Icon: NonNullable<NavItem['Icon']>;
};

/** `aria-current` for an item's `active`. */
export const ariaCurrent = (active: NavItem['active']): 'page' | 'true' | undefined =>
  active === 'section' ? 'true' : active ? 'page' : undefined;
