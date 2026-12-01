import cx from 'classnames';
import { type KeyboardEvent, type ReactNode, type Ref, useRef, useState } from 'react';

import { Space } from '../../component/space/index.js';
import { useDepthClassKey } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import { nextEnabled } from '../../shared/listbox.js';
import { hasContent } from '../../utils.js';
import { useStyle } from './style.js';

/** One row of a `PickList`. */
export type PickListItem = {
  /** Identifies the row; `onPick` receives it. Unique within the list. */
  key: string;
  /** The row's main text. */
  title: ReactNode;
  /** A second, muted line under the title. */
  description?: ReactNode;
  /** Skips the row for the keyboard and blocks picking it. */
  disabled?: boolean;
};

export type PickListProps = {
  /** The rows, in display order. */
  items: PickListItem[];
  /** Called with the row's `key` when the user clicks it or presses Enter or Space on it, once per press (a held key's auto-repeat is ignored). Arrow keys only move focus and never call it. Not called for a disabled row. */
  onPick: (key: string) => void;
  /** The list's accessible name, announced on entering it. */
  ariaLabel: string;
  /** A CSS length such as `'20rem'`: the list grows to this height, then scrolls. It is applied inline as `max-height`, one of the few sanctioned dynamic style values. Unset, the list is as tall as its rows. */
  maxHeight?: string;
  /** Shown in place of the rows when `items` is empty. */
  empty?: ReactNode;
  /** Extra class on the `<ul>`, added last. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Ref to the `<ul>` element. */
  ref?: Ref<HTMLUListElement>;
};

/**
 * A list of rows where choosing one acts at once: clicking it, or pressing
 * Enter or Space on it, calls `onPick`. A listbox with roving focus: Tab
 * enters at one row, the arrow keys, Home and End move between enabled rows.
 * Nothing stays selected, so use `RadioGroup` or `Select` to keep a choice.
 */
export const PickList = ({
  items,
  onPick,
  ariaLabel,
  maxHeight,
  empty,
  className,
  ref,
}: PickListProps) => {
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const rows = useRef(new Map<string, HTMLLIElement>());
  const [focusedKey, setFocusedKey] = useState<string | undefined>();

  // The Tab stop is the last focused row while it is still there and enabled,
  // else the first enabled row.
  const focusedIndex = items.findIndex((item) => item.key === focusedKey && !item.disabled);
  const stopIndex = focusedIndex >= 0 ? focusedIndex : nextEnabled(items, -1, 1);

  const moveTo = (index: number) => {
    if (index < 0) return;
    const key = items[index].key;
    setFocusedKey(key);
    rows.current.get(key)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const index = items.findIndex((item) => rows.current.get(item.key) === event.target);
    if (index < 0) return;
    const move = (target: number) => {
      event.preventDefault();
      moveTo(target);
    };
    switch (event.key) {
      case 'ArrowDown':
        return move(nextEnabled(items, index, 1));
      case 'ArrowUp':
        return move(nextEnabled(items, index, -1));
      case 'Home':
        return move(nextEnabled(items, -1, 1));
      case 'End':
        return move(nextEnabled(items, -1, -1));
      case 'Enter':
      case ' ':
        event.preventDefault();
        // A held key auto-repeats; pick once per press.
        if (!event.repeat && !items[index].disabled) onPick(items[index].key);
        return;
    }
  };

  return (
    <ul
      ref={ref}
      role="listbox"
      aria-label={ariaLabel}
      className={cx(style.list, depthKey && style[depthKey], className)}
      style={maxHeight ? { maxHeight } : undefined}
      onKeyDown={handleKeyDown}
    >
      {items.length === 0 && hasContent(empty) && (
        <li role="presentation" className={style.empty}>
          <Text tone="muted">{empty}</Text>
        </li>
      )}
      {items.map((item, index) => (
        <li
          key={item.key}
          ref={(node) => {
            if (node) rows.current.set(item.key, node);
            else rows.current.delete(item.key);
          }}
          role="option"
          aria-selected="false"
          aria-disabled={item.disabled || undefined}
          tabIndex={index === stopIndex ? 0 : -1}
          className={cx(style.row, item.disabled && style.disabled)}
          onFocus={() => !item.disabled && setFocusedKey(item.key)}
          onClick={() => !item.disabled && onPick(item.key)}
        >
          <Space direction="vertical" gap="xxs" align="start">
            <Text>{item.title}</Text>
            {hasContent(item.description) && (
              <Text size="sm" tone="muted">
                {item.description}
              </Text>
            )}
          </Space>
        </li>
      ))}
    </ul>
  );
};
