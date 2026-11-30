import cx from 'classnames';
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { Space } from '../../component/space/index.js';
import { Text } from '../../component/text/index.js';
import { NavBadge, hasBadge } from '../../shared/nav-badge.js';
import { useStyle } from './style.js';

// What Tab can land on inside a panel: the usual interactive elements, minus
// those disabled or taken out of the tab order.
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
]
  .map((selector) => `${selector}:not([tabindex="-1"])`)
  .join(', ');

/**
 * Whether Tab can land on something inside `panel`. A match does not count when it is
 * disabled, or when it or any ancestor up to and including the panel itself is `hidden`,
 * `inert` or `display: none` (inline or from a stylesheet).
 */
const hasFocusable = (panel: HTMLElement): boolean =>
  Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).some((element) => {
    if (element.matches(':disabled')) return false;
    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      if (node.hidden || node.hasAttribute('inert') || getComputedStyle(node).display === 'none') {
        return false;
      }
      if (node === panel) break;
    }
    return true;
  });

/** One tab of a `Tabs`. */
export type TabItem = {
  /** Identifies the tab: `value` holds it, and `onChange` receives it. Unique among the items. */
  key: string;
  /** The tab's visible text, and its accessible name together with a badge. */
  label: ReactNode;
  /** A count drawn beside the label, capped at `9+`. Nothing is drawn for 0; a screen reader hears "3 new". */
  badge?: number;
  /** Fades and blocks the tab, and the arrow keys skip it. A `value` that names it still shows its panel: disabled stops the user choosing it, not the app showing it. */
  disabled?: boolean;
  /** The panel shown while this tab is current. If any item has it, `Tabs` renders the panel and activates on arrow keys; without it on every item, the tabs are route links you render the page for yourself. */
  content?: ReactNode;
};

export type TabsProps = {
  /** The tabs, in order. */
  items: TabItem[];
  /** The `key` of the current tab. */
  value: string;
  /** Receives the chosen tab's `key`. Not called for a disabled tab. */
  onChange: (key: string) => void;
  /** The tablist's accessible name (`aria-label`), e.g. what the tabs switch between. Not rendered visibly. */
  ariaLabel: string;
  /** Extra class on the root, added last. */
  className?: string;
  /** Ref to the root element. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * An underlined tab row that switches a panel (`content` on the items) or marks
 * the current page of a set of routes (no `content`). The row scrolls sideways
 * when it outgrows its width.
 */
export const Tabs = ({ items, value, onChange, ariaLabel, className, ref }: TabsProps) => {
  const style = useStyle();
  const id = useId();
  const withContent = items.some((item) => item.content !== undefined);
  const tabId = (index: number) => `${id}-tab-${index}`;
  // A `value` naming a disabled item is still the current one: it is shown and
  // selected, it just cannot be focused or chosen.
  const current = items.findIndex((item) => item.key === value);
  // One enabled tab is always in the tab order, even if `value` names none or a disabled one.
  const entry =
    current >= 0 && !items[current].disabled ? current : items.findIndex((item) => !item.disabled);
  // Roving tabindex: while focus is in the row its owner is the Tab stop, so
  // Shift+Tab from a tab reached by arrow leaves the row rather than landing
  // on the selected one; once focus leaves, the selected tab is the stop again.
  // Held by key, not index: the tab may be removed, moved or disabled while it
  // has focus, and browsers fire no blur then. A key that no longer names an
  // enabled tab counts as no focus.
  const [focused, setFocused] = useState<string | null>(null);
  const focusedIndex = items.findIndex((item) => item.key === focused && !item.disabled);
  const stop = focusedIndex >= 0 ? focusedIndex : entry;
  // A key that stopped naming an enabled tab is forgotten, so the tab coming back
  // later (re-enabled, re-added) is not taken for the focused one. Adjusted during
  // render, which React re-runs before committing.
  if (focused !== null && focusedIndex < 0) setFocused(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // A panel is a Tab stop only when it has nothing focusable to offer, so a
  // keyboard user can still reach (and scroll) plain content. Known only after render.
  const [panelStop, setPanelStop] = useState(true);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const from = items.findIndex((_, index) => tabId(index) === (event.target as HTMLElement).id);
    const enabled = items.map((item, index) => (item.disabled ? -1 : index)).filter((i) => i >= 0);
    if (from < 0 || enabled.length === 0) return;
    const at = enabled.indexOf(from);
    let next: number | undefined;
    if (event.key === 'ArrowRight') next = enabled[(at + 1) % enabled.length];
    else if (event.key === 'ArrowLeft') next = enabled[(at - 1 + enabled.length) % enabled.length];
    else if (event.key === 'Home') next = enabled[0];
    else if (event.key === 'End') next = enabled[enabled.length - 1];
    if (next === undefined) return;
    event.preventDefault();
    document.getElementById(tabId(next))?.focus();
    // Content tabs activate as focus moves; route tabs wait for Enter or Space.
    if (withContent) onChange(items[next].key);
  };

  const onFocus = (event: FocusEvent<HTMLElement>) => {
    const index = items.findIndex((_, i) => tabId(i) === (event.target as HTMLElement).id);
    if (index >= 0) setFocused(items[index].key);
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
  };

  const active = current >= 0 ? items[current] : undefined;
  const showPanel = withContent && active?.content !== undefined;
  // Checked after every render of `Tabs` (content is usually a fresh element
  // each time) and whenever the panel's own DOM changes, so content that gains
  // or loses a focusable element through its own state is caught too.
  useLayoutEffect(() => {
    const panel = panelRef.current;
    const check = () => setPanelStop(panel === null || !hasFocusable(panel));
    check();
    if (panel === null || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(check);
    observer.observe(panel, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        'disabled',
        'hidden',
        'inert',
        'style',
        'class',
        'tabindex',
        'href',
        'controls',
        'contenteditable',
      ],
    });
    return () => observer.disconnect();
  }, [active?.content, showPanel]);
  return (
    <div ref={ref} className={cx(style.root, className)}>
      <Space
        role="tablist"
        aria-label={ariaLabel}
        gap="xxl"
        className={style.list}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {items.map((item, index) => {
          const selected = index === current;
          const labelId = `${tabId(index)}-label`;
          const badgeId = `${tabId(index)}-badge`;
          const badged = hasBadge(item.badge);
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={tabId(index)}
              className={cx(style.tab, selected && style.selected)}
              aria-selected={selected}
              aria-controls={selected && showPanel ? `${id}-panel` : undefined}
              aria-labelledby={badged ? `${labelId} ${badgeId}` : undefined}
              tabIndex={index === stop ? 0 : -1}
              disabled={item.disabled}
              onClick={() => onChange(item.key)}
            >
              <Space as="span" gap="md">
                <Text as="span" id={labelId} tone={selected ? 'primary' : 'secondary'}>
                  {item.label}
                </Text>
                <NavBadge badge={item.badge} labelId={badgeId} inline />
              </Space>
            </button>
          );
        })}
      </Space>
      {showPanel && active && (
        <div
          role="tabpanel"
          ref={panelRef}
          id={`${id}-panel`}
          aria-labelledby={tabId(current)}
          tabIndex={panelStop ? 0 : undefined}
          className={style.panel}
        >
          {active.content}
        </div>
      )}
    </div>
  );
};
