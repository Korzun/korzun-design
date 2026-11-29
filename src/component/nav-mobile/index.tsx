import cx from 'classnames';
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { useMinimizeOnScroll } from '../../hooks/use-minimize-on-scroll/index.js';
import { useTheme } from '../../theme/index.js';
import { NavBadge, badgeText, hasBadge } from '../../shared/nav-badge.js';
import { ariaCurrent, type NavIconItem, type NavItem } from '../nav-types.js';
import { useStyle } from './style.js';

export type { NavIconItem } from '../nav-types.js';

/**
 * One side of the bar. Both its shapes, the capsule of `items` and the circle for `collapsed`,
 * are always rendered, so the pill morphs between them instead of cross-fading.
 */
export interface NavPill {
  /**
   * Destinations shown while this side is expanded. `[]` makes the side a circle for good. A
   * tab without an `Icon` shows its label alone, and a side with any such tab never minimises
   * on scroll, as the minimised circle has only the active tab's icon to show.
   */
  items: NavItem[];
  /**
   * The single destination the side collapses to. Its `label` is the circle's `aria-label` and
   * its `Icon`, required here, is drawn at 18px; its `badge` shows only while collapsed and its
   * `active` lights the circle.
   */
  collapsed: NavIconItem;
}

export interface NavMobileProps {
  /** The left-hand side: the app's main destinations. */
  main: NavPill;
  /** The right-hand side: settings, or an account or admin group. */
  settings: NavPill;
  /** Which side is the capsule; the other is a circle. Derive it from the route. */
  expanded: 'main' | 'settings';
}

/** Horizontal geometry measured from the live DOM. */
interface LensBox {
  /** Active tab's left offset within the capsule. */
  left: number;
  /** Active tab's width (the lens/mask width). */
  width: number;
  /** Full capsule width — pins the blue reveal grid so its columns match the real row. */
  capsuleWidth: number;
  /**
   * The PILL's height, not the capsule's, and the diameter it collapses to.
   *
   * Measured from the pill because the row stretches both pills to a common
   * height: a side whose own content is shorter — a reader's settings side has
   * no expanded destinations at all — would otherwise collapse to a circle
   * smaller than the bar beside it.
   */
  pillHeight: number;
}

const sameBox = (a: LensBox | null, b: LensBox | null): boolean =>
  a != null &&
  b != null &&
  a.left === b.left &&
  a.width === b.width &&
  a.capsuleWidth === b.capsuleWidth &&
  a.pillHeight === b.pillHeight;

// Narrow navigation pinned to the bottom of the viewport (mobile only): two frosted
// "liquid glass" pills, one expanded and one collapsed to a circle. The expanded one's
// active tab is wrapped by a glass lens that slides between (equal-width) tabs. A blue
// copy of the tab row, clipped to the lens, reveals the active color only where the lens
// is. Hidden at and above the desktop breakpoint.
//
// Scrolling down MINIMIZES the expanded side to a circle holding the active
// tab, the way the iOS tab bar gets out of the way of what you are reading;
// scrolling up, reaching the top, tapping the circle or changing page brings it
// back. It is the same morph the route-driven collapse uses — one width
// animating — so the two never fight: a side is a circle when it is not the
// expanded side OR the bar is minimized. The other side's circle is left as it
// is, like the search button iOS keeps beside its minimized bar.
/**
 * The bottom navigation on phones: two frosted pills, one expanded into tabs and one a
 * circle; scrolling down minimizes it. Must render inside a react-router router, and every
 * `Page` under it needs `bottomNav`.
 */
export const NavMobile = ({ main, settings, expanded }: NavMobileProps) => {
  const styles = useStyle();
  const { key } = useLocation();
  const { minimized, expand } = useMinimizeOnScroll({ resetKey: key });

  return (
    <nav className={styles.root}>
      <Pill
        pill={main}
        expanded={expanded === 'main'}
        minimized={minimized}
        onExpand={expand}
        styles={styles}
      />
      <Pill
        pill={settings}
        expanded={expanded === 'settings'}
        minimized={minimized}
        onExpand={expand}
        styles={styles}
      />
    </nav>
  );
};

const Pill = ({
  pill,
  expanded,
  minimized,
  onExpand,
  styles,
}: {
  pill: NavPill;
  expanded: boolean;
  /** The bar has scrolled out of the way; an expanded side shows its active tab alone. */
  minimized: boolean;
  onExpand: () => void;
  styles: ReturnType<typeof useStyle>;
}) => {
  const theme = useTheme();
  const pillRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<LensBox | null>(null);
  const [shown, setShown] = useState(false);
  const [ready, setReady] = useState(false);

  const { items, collapsed } = pill;
  const activeItem = items.find((item) => item.active);
  const activeTo = activeItem?.to;
  const CollapsedIcon = collapsed.Icon;
  const id = useId();
  // The minimised circle shows the active tab's icon; a side with an icon-less
  // tab has nothing honest to show there, so it stays open instead.
  const minimizes = items.every((item) => item.Icon !== undefined);

  // The three shapes, exactly one of them showing. `open` is the capsule;
  // the two circles split the rest by WHY the side is a circle.
  const open = expanded && !(minimized && minimizes);
  const showMinimized = expanded && minimized && minimizes;
  // The minimized circle stands for the capsule it replaced, so it wears the
  // tab you are on — where you are is the one thing worth keeping on screen.
  // When the route maps to no tab it falls back to the side's own collapsed
  // glyph rather than showing nothing.
  const MinimizedIcon = activeItem?.Icon ?? CollapsedIcon;
  // Its badge is the active tab's own when it has one — that tab's icon is
  // what is showing, so its count is honest there — and otherwise a dot for
  // whatever the hidden siblings want, the same claim a collapsed side makes.
  const minimizedBadge: NavItem['badge'] =
    activeItem?.badge ?? (items.some((item) => item.badge !== undefined) ? 'dot' : undefined);

  // Measure the active tab's horizontal box (its vertical extent is fixed in CSS) so
  // the lens can wrap and morph to it, plus the two sizes this pill animates between.
  // Runs after paint so the morph transition starts from the on-screen position. Keeps
  // the last lens box when the route maps to no tab, so the lens fades out / back in
  // place. Re-measures on active-tab/tab-set change, on expand/collapse, and on resize.
  useEffect(() => {
    const container = containerRef.current;
    const pillElement = pillRef.current;
    if (!container || !pillElement) return;

    const measure = () => {
      const pillBox = pillElement.getBoundingClientRect();
      const containerBox = container.getBoundingClientRect();
      const active = container.querySelector<HTMLElement>('[aria-current]');
      if (!active) {
        // Still record the SIZES. A collapsed pill has no active tab inside it,
        // and an early return here would leave it with no width to animate to.
        setBox((prev) =>
          prev === null
            ? { left: 0, width: 0, capsuleWidth: containerBox.width, pillHeight: pillBox.height }
            : { ...prev, capsuleWidth: containerBox.width, pillHeight: pillBox.height }
        );
        setShown(false);
        return;
      }
      const activeBox = active.getBoundingClientRect();
      const next: LensBox = {
        left: activeBox.left - containerBox.left - container.clientLeft,
        width: activeBox.width,
        capsuleWidth: containerBox.width,
        pillHeight: pillBox.height,
      };
      setBox((prev) => (sameBox(prev, next) ? prev : next));
      setShown(true);
    };

    measure();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(pillElement);
    return () => observer.disconnect();
  }, [activeTo, items.length, expanded]);

  // Enable the morph transitions one frame after the first placement, so they are never
  // turned on in the same frame a position or width is first set. Without this a pill
  // would animate its whole width on mount — from the natural capsule width down to a
  // circle — as if the bar were collapsing on arrival.
  useEffect(() => {
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (typeof requestAnimationFrame === 'function') {
      raf = requestAnimationFrame(() => setReady(true));
    } else {
      timer = setTimeout(() => setReady(true), 0);
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // The lens slides via transform. The blue reveal is a fixed full-row overlay that
  // never moves — instead a clip-path window (matching the lens box) animates over it,
  // so the blue can't drift relative to the tabs; it's simply unmasked as the lens passes.
  const lensStyle: CSSProperties = box
    ? { opacity: shown ? 1 : 0, width: box.width, transform: `translateX(${box.left}px)` }
    : { opacity: 0 };
  const clip = box
    ? `inset(${theme.space.xs} ${box.capsuleWidth - box.left - box.width}px ${theme.space.xs} ${box.left}px round ${theme.radius.pill})`
    : undefined;
  const revealStyle: CSSProperties = box
    ? { opacity: shown ? 1 : 0, clipPath: clip, WebkitClipPath: clip }
    : { opacity: 0 };

  // The morph itself: one number, animated. Expanded, the pill is as wide as its capsule
  // naturally is; collapsed, as wide as it is tall, which at `radius.pill` is a circle.
  // Left to CSS until the first measurement, so a pill never renders at a guessed width.
  const pillStyle: CSSProperties | undefined =
    box === null ? undefined : { width: open ? box.capsuleWidth : box.pillHeight };

  return (
    <div
      ref={pillRef}
      className={cx(styles.pill, { [styles.pillReady]: ready, [styles.pillCollapsed]: !open })}
      style={pillStyle}
    >
      <div className={styles.glass} aria-hidden="true" />
      <div
        ref={containerRef}
        className={cx(styles.capsule, { [styles.capsuleHidden]: !open })}
        // A collapsed pill's destinations are behind a clip, not merely faded:
        // without these they stay in the accessibility tree and the tab order, and a
        // screen reader reads a navigation nobody can see.
        aria-hidden={open ? undefined : true}
        inert={open ? undefined : true}
      >
        <span
          className={cx(styles.lens, { [styles.lensReady]: ready })}
          style={lensStyle}
          aria-hidden="true"
        />
        {items.map((item, index) => (
          <Link
            key={item.to}
            className={styles.item}
            aria-current={ariaCurrent(item.active)}
            // Named by the label and the badge's words, not the visible count.
            aria-labelledby={
              hasBadge(item.badge) ? `${id}label${index} ${id}badge${index}` : undefined
            }
            to={item.to}
          >
            <TabContent
              item={item}
              ids={{ label: `${id}label${index}`, badge: `${id}badge${index}` }}
              styles={styles}
            />
          </Link>
        ))}
        {/* The badge is repeated in BOTH visible rows, not just on the real
            tab. The real tab is transparent and these rows paint above it, so a
            badge left only there sat under each row's copy of the icon, whose
            strokes showed through it. Here it paints over the icon, as on
            desktop, and the two copies are pixel-aligned like everything else
            in these rows. */}
        <div className={styles.grayLayer} aria-hidden="true">
          {items.map((item) => (
            <span key={item.to} className={styles.layerItem}>
              <TabContent item={item} styles={styles} />
            </span>
          ))}
        </div>
        <div
          className={cx(styles.reveal, { [styles.revealReady]: ready })}
          style={revealStyle}
          aria-hidden="true"
        >
          {items.map((item) => (
            <span key={item.to} className={styles.layerItem}>
              <TabContent item={item} styles={styles} />
            </span>
          ))}
        </div>
      </div>
      <Link
        className={cx(styles.collapsedLink, {
          [styles.collapsedHidden]: expanded,
          [styles.collapsedActive]: collapsed.active,
        })}
        // The mirror of the capsule's pair above: whichever shape is not showing
        // is out of the accessibility tree and the tab order, so the bar offers
        // exactly what is on screen and nothing else.
        aria-hidden={expanded ? true : undefined}
        inert={expanded ? true : undefined}
        aria-current={ariaCurrent(collapsed.active)}
        aria-label={
          !expanded && hasBadge(collapsed.badge)
            ? `${collapsed.label}, ${badgeText(collapsed)}`
            : collapsed.label
        }
        to={collapsed.to}
      >
        {/* Same badge wrapper the capsule's own tabs use. A collapsed side
            hides whatever is inside it, so without this a tab that wanted
            attention would go silent exactly when it could not be seen.
            Only while actually COLLAPSED: this shape stays mounted when the
            side is expanded (it is what the pill morphs back to), and a badge
            left in the document there would double-count the one already
            showing on the tab it stands for. */}
        <BadgedIcon
          Icon={CollapsedIcon}
          badge={expanded ? undefined : collapsed.badge}
          badgeMax={collapsed.badgeMax}
          size={18}
          styles={styles}
        />
      </Link>
      {/* The scrolled-away shape. A BUTTON, not a link to the active tab: you
          are already there, and what a tap on a minimized bar asks for is the
          bar back, not a navigation (which would also push a history entry
          and scroll the page to its top). Hidden by the same pair as the other
          two shapes, so the bar offers one shape at a time. */}
      <button
        type="button"
        className={cx(styles.minimizedButton, {
          [styles.collapsedHidden]: !showMinimized,
          // Lit only when a tab IS selected. Falling back to the stand-in
          // glyph is not a selection, and a lit stand-in told a reader on
          // Settings that something in the main group was.
          [styles.minimizedActive]: activeItem !== undefined,
        })}
        aria-hidden={showMinimized ? undefined : true}
        inert={showMinimized ? undefined : true}
        aria-expanded={false}
        aria-label={
          showMinimized && hasBadge(minimizedBadge)
            ? `Show navigation, ${badgeText({
                badge: minimizedBadge,
                // The summary dot has no tab of its own to take words from.
                badgeLabel: activeItem?.badge === undefined ? undefined : activeItem.badgeLabel,
              })}`
            : 'Show navigation'
        }
        onClick={onExpand}
      >
        <BadgedIcon
          Icon={MinimizedIcon}
          badge={showMinimized ? minimizedBadge : undefined}
          badgeMax={activeItem?.badge === undefined ? undefined : activeItem.badgeMax}
          size={18}
          styles={styles}
        />
      </button>
    </div>
  );
};

/**
 * One tab's content, in the real row and both overlay copies. With an icon the
 * badge sits on the icon's corner; without one the label stands alone and the
 * badge follows it. `ids` only on the real tab: the overlays are `aria-hidden`
 * copies and must not repeat the ids or the badge's words.
 */
const TabContent = ({
  item: { label, Icon, badge, badgeMax, badgeLabel },
  ids,
  styles,
}: {
  item: NavItem;
  ids?: { label: string; badge: string };
  styles: ReturnType<typeof useStyle>;
}) =>
  Icon ? (
    <>
      <BadgedIcon
        Icon={Icon}
        badge={badge}
        badgeMax={badgeMax}
        badgeLabel={badgeLabel}
        labelId={ids?.badge}
        size={14}
        styles={styles}
      />
      <span id={ids?.label}>{label}</span>
    </>
  ) : (
    <span className={styles.labelRow}>
      <span id={ids?.label}>{label}</span>
      <NavBadge
        badge={badge}
        badgeMax={badgeMax}
        badgeLabel={badgeLabel}
        labelId={ids?.badge}
        inline
      />
    </span>
  );

/**
 * An icon with its badge on the upper-right corner, the way an app badge sits.
 *
 * Same wrapper as `nav-desktop`: the badge is positioned against the ICON, not
 * the whole tab. Anchoring to the tab at a fixed `top`/`right` tracked the
 * tab's geometry rather than the icon's.
 */
const BadgedIcon = ({
  Icon,
  size,
  styles,
  ...badge
}: Pick<NavItem, 'badge' | 'badgeMax' | 'badgeLabel'> & {
  Icon: NavIconItem['Icon'];
  labelId?: string;
  size: number;
  styles: ReturnType<typeof useStyle>;
}) => (
  <span className={styles.iconWrap}>
    <Icon height={size} width={size} />
    <NavBadge {...badge} />
  </span>
);
