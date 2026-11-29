import cx from 'classnames';
import { type KeyboardEvent, type ReactNode, type Ref, useId } from 'react';

import { NavBadge, hasBadge } from '../../component/nav-badge.js';
import { Space } from '../../component/space/index.js';
import { Text } from '../../component/text/index.js';
import { useStyle } from './style.js';

/** One tab of a `Tabs`. */
export type TabItem = {
  /** Identifies the tab: `value` holds it, and `onChange` receives it. Unique among the items. */
  key: string;
  /** The tab's visible text, and its accessible name together with a badge. */
  label: ReactNode;
  /** A count drawn beside the label, capped at `9+`. Nothing is drawn for 0; a screen reader hears "3 new". */
  badge?: number;
  /** Fades and blocks the tab, and the arrow keys skip it. */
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
  const current = items.findIndex((item) => item.key === value && !item.disabled);
  // One tab is always in the tab order, even if `value` names none.
  const entry = current >= 0 ? current : items.findIndex((item) => !item.disabled);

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

  const active = current >= 0 ? items[current] : undefined;
  const showPanel = withContent && active?.content !== undefined;
  return (
    <div ref={ref} className={cx(style.root, className)}>
      <Space
        role="tablist"
        aria-label={ariaLabel}
        gap="xxl"
        className={style.list}
        onKeyDown={onKeyDown}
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
              tabIndex={index === entry ? 0 : -1}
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
          id={`${id}-panel`}
          aria-labelledby={tabId(current)}
          tabIndex={0}
          className={style.panel}
        >
          {active.content}
        </div>
      )}
    </div>
  );
};
