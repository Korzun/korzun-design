import cx from 'classnames';
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type FocusEvent,
  type Ref,
} from 'react';

import { Space } from '../../component/space/index.js';
import { Spinner } from '../../component/spinner/index.js';
import { useDepthClassKey } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import type { IconProps } from '../../icon/index.js';
import { PREFIX_SIZE, useStyle as useFieldStyle } from '../../shared/field-style.js';
import { useStyle as useListStyle } from '../../shared/listbox-style.js';
import { highlight, nextEnabled } from '../../shared/listbox.js';
import { Popover } from '../popover/index.js';
import type { SelectOption } from '../select/index.js';
import { useStyle } from './style.js';

type Option = { label: string; value: string; description?: string; disabled?: boolean };

const normalise = (option: SelectOption): Option =>
  typeof option === 'string' ? { label: option, value: option } : option;

export type ComboboxProps = {
  /** Accessible name of the field and its list when there is no visible `label`. With a `label`, the label names them and this is ignored. */
  ariaLabel?: string;
  /** Added last on the root. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Greys the field out, blocks typing and keeps the list closed. A disabled field is not submitted, like a native one. */
  disabled?: boolean;
  /** Shown in the list, and announced, when `options` is empty and the text is not. Unset, an empty result closes the list. */
  emptyText?: string;
  /** Visible label, linked to the field so it names it and the list. */
  label?: string;
  /** Shows a spinner and `loadingText` in the list in place of the options, and announces it. Set it while you fetch the options for the current text. The arrow keys do nothing meanwhile, since the options shown are stale. */
  loading?: boolean;
  /** The text shown, and announced, while `loading`. Translate it for a localised app. */
  loadingText?: string;
  /** The input's `name`, so the text submits with a surrounding `<form>`. */
  name?: string;
  /** Called when the input loses focus, with the focus event, like [TextInput](text-input.md)'s. The list closes either way. */
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Receives the text on every keystroke; not an event. Set `value` from it. */
  onChange: (text: string) => void;
  /** Receives the chosen option's `value` and `label` when one is picked with Enter or a click; the list then closes. The text is left as it is: set it here to change it. */
  onSelect: (option: { value: string; label: string }) => void;
  /** The suggestions for the current text, shown as given: the field does not filter them; see [Filtering](#filtering). Strings or `{ label, value, description?, disabled? }`, as [Select](select.md)'s. */
  options: SelectOption[];
  /** Placeholder text for the input. */
  placeholder?: string;
  /** A decorative icon inside the field's left end (`prefix={SearchIcon}`), an icon component, not an element. It is hidden from screen readers, so name the field with `label` or `ariaLabel`. */
  prefix?: ComponentType<IconProps>;
  /** Ref to the `<input>` element, for focusing it or reading its selection. */
  ref?: Ref<HTMLInputElement>;
  /** The text in the field. Controlled: the field shows this, so update it from `onChange`. */
  value: string;
};

/**
 * A free-text field with a list of suggestions under it, the WAI-ARIA combobox
 * with list autocomplete. The caller passes the options for the current text.
 */
export const Combobox = ({
  ariaLabel,
  className,
  disabled = false,
  emptyText,
  label,
  loading = false,
  loadingText = 'Loading…',
  name,
  onBlur,
  onChange,
  onSelect,
  options,
  placeholder,
  prefix: Prefix,
  ref,
  value,
}: ComboboxProps) => {
  const field = useFieldStyle();
  const list = useListStyle();
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const inputId = useId();
  const listId = useId();
  const optionId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // The user asked for the list (typed, or pressed an arrow); it shows only
  // when there is something to put in it.
  const [wanted, setWanted] = useState(false);
  // The active option is kept by value, so new options for new text drop it.
  const [activeValue, setActiveValue] = useState<string | null>(null);

  const items = useMemo(() => options.map(normalise), [options]);
  const content = loading
    ? 'loading'
    : items.length > 0
      ? 'options'
      : value !== '' && emptyText
        ? 'empty'
        : null;
  const isOpen = wanted && !disabled && content !== null;
  const activeIndex =
    isOpen && content === 'options' ? items.findIndex((o) => o.value === activeValue) : -1;
  const status = !isOpen
    ? ''
    : content === 'loading'
      ? loadingText
      : content === 'empty'
        ? emptyText
        : '';

  const close = useCallback(() => {
    setWanted(false);
    setActiveValue(null);
  }, []);

  const select = (option: Option) => {
    if (option.disabled) return;
    onSelect({ value: option.value, label: option.label });
    close();
  };

  // The options shown while loading are the last text's; the active one must not
  // come back with the new options.
  // Adjusted while rendering, when `loading` changes.
  const [wasLoading, setWasLoading] = useState(loading);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    if (loading) setActiveValue(null);
  }

  // Keeps the active option in view as the arrows move through a long list.
  useEffect(() => {
    if (activeIndex < 0) return;
    listRef.current?.children[activeIndex]?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // While loading the options are the last text's, so they are not offered.
      if (loading) return;
      e.preventDefault();
      setWanted(true);
      const next = nextEnabled(items, activeIndex, e.key === 'ArrowDown' ? 1 : -1);
      setActiveValue(next < 0 ? null : items[next].value);
    } else if (e.key === 'Enter') {
      // Only an enabled active option takes Enter; otherwise it submits the form
      // (an option can turn disabled while it is active).
      if (activeIndex < 0 || items[activeIndex].disabled) return;
      e.preventDefault();
      select(items[activeIndex]);
    } else if (e.key === 'Escape') {
      // Open, Escape closes the list and stops there; closed, it is left to an
      // enclosing overlay.
      if (!isOpen) return;
      e.preventDefault();
      close();
    } else if (e.key === 'Home' || e.key === 'End') {
      // The caret moves in the text, and the list keeps no active option.
      setActiveValue(null);
    } else if (e.key === 'Tab') {
      close();
    }
  };

  return (
    <div
      className={cx(
        field.root,
        field.horizontal,
        depthKey && field[depthKey],
        disabled && field.disabled,
        style.root,
        className
      )}
    >
      {label && (
        <label htmlFor={inputId} className={field.label}>
          {label}
        </label>
      )}
      <div className={field.inputContainer}>
        <div ref={anchorRef} className={field.control}>
          <input
            ref={ref}
            id={inputId}
            role="combobox"
            aria-label={label ? undefined : ariaLabel}
            aria-autocomplete="list"
            aria-expanded={isOpen}
            // Only while the listbox is rendered, so it never names a missing element.
            aria-controls={isOpen && content === 'options' ? listId : undefined}
            aria-activedescendant={activeIndex >= 0 ? `${optionId}-${activeIndex}` : undefined}
            aria-busy={loading ? true : undefined}
            autoComplete="off"
            className={cx(field.input, Prefix && field.isPrefix)}
            disabled={disabled}
            name={name}
            placeholder={placeholder}
            type="text"
            value={value}
            onBlur={(e) => {
              close();
              onBlur?.(e);
            }}
            onChange={(e) => {
              onChange(e.target.value);
              setWanted(true);
              setActiveValue(null);
            }}
            onKeyDown={handleKeyDown}
          />
          {Prefix && (
            <span className={field.prefix} aria-hidden="true">
              <Prefix height={PREFIX_SIZE} width={PREFIX_SIZE} strokeWidth={2} />
            </span>
          )}
        </div>
        {/* Always rendered, so loading and an empty result are announced. */}
        <div role="status" aria-live="polite" className={style.status}>
          {status}
        </div>
      </div>
      <Popover anchorRef={anchorRef} open={isOpen} onClose={close}>
        {/* Keeps focus in the field on any press in the list (options, padding,
            gaps, scrollbar), so a click selects without a blur closing it. */}
        <div className={list.dropdown} onMouseDown={(e) => e.preventDefault()}>
          {content === 'options' ? (
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              aria-label={label ?? ariaLabel}
              className={list.optionList}
            >
              {items.map((opt, index) => (
                <li
                  key={opt.value}
                  id={`${optionId}-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  aria-disabled={opt.disabled ? true : undefined}
                  className={cx(list.option, {
                    [list.highlighted]: index === activeIndex,
                    [list.optionDisabled]: opt.disabled,
                  })}
                  onClick={() => select(opt)}
                >
                  <div>{highlight(opt.label, value, list.matchHighlight)}</div>
                  {opt.description && (
                    <div className={list.optionDescription}>{opt.description}</div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            // The status region announces it; this is the copy you see.
            <Space aria-hidden="true" gap="md" align="center" className={style.statusRow}>
              {content === 'loading' && <Spinner decorative />}
              <Text as="span" size="md" tone="secondary">
                {status}
              </Text>
            </Space>
          )}
        </div>
      </Popover>
    </div>
  );
};
