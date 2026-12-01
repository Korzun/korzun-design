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
  type ReactNode,
  type Ref,
} from 'react';

import { Space } from '../../component/space/index.js';
import { Spinner } from '../../component/spinner/index.js';
import { useDepthClassKey } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import type { IconProps } from '../../icon/index.js';
import { FieldAction } from '../../shared/field-action.js';
import { PREFIX_SIZE, useStyle as useFieldStyle } from '../../shared/field-style.js';
import { useStyle as useListStyle } from '../../shared/listbox-style.js';
import { highlight, highlightRanges, nextEnabled } from '../../shared/listbox.js';
import { Popover } from '../popover/index.js';
import type { TextInputAction } from '../text-input/index.js';
import { useStyle } from './style.js';

/** An option of a `Combobox`: a string (its own value and label) or an object. `T` is the type of its `data`. */
export type ComboboxOption<T = unknown> =
  | string
  | {
      /** What `onSelect` passes on. Two options may share a value only in different groups. */
      value: string;
      /** The text shown, with the match for the current text in bold (or the `match` ranges, when given). */
      label: string;
      /** Anything the caller needs back in `onSelect`, such as the record the suggestion stands for, so it need not be looked up by `value`. Typed: `onSelect` receives it as `T`. */
      data?: T;
      /** A second line under the label, in secondary text. */
      description?: string;
      /** Shown faint; the arrows skip it and a click on it does nothing. */
      disabled?: boolean;
      /** A header to show the option under: each run of consecutive options with the same `group` renders as one ARIA group named by it. Options are not reordered, so order them by group; see [Groups, icons and meta](#groups-icons-and-meta). */
      group?: string;
      /** A decorative icon before the label, an icon component, not an element. It takes the option's text colour and is hidden from screen readers. */
      icon?: ComponentType<IconProps>;
      /** Short content before the icon and the label, such as a kind tag: `<Chip size="xs">Status</Chip>`. It is part of the option's accessible name ("Status Not Started"), so keep it textual; give a decorative one `aria-hidden`. */
      lead?: ReactNode;
      /** The ranges of `label` to mark in bold, in place of the match for the current text: for a server that matches fuzzily or by word. Ranges outside the label are clipped and overlapping ones merged; an empty array marks nothing. */
      match?: { start: number; length: number }[];
      /** Short content after the label, right-aligned: a `Chip size="sm"`, a “+”. It is part of the option's accessible name, so keep it textual. */
      meta?: ReactNode;
    };

type Option = Exclude<ComboboxOption<unknown>, string>;

const normalise = (option: ComboboxOption<unknown>): Option =>
  typeof option === 'string' ? { label: option, value: option } : option;

// Identifies an option across renders: the same value may sit in two groups.
const keyOf = (option: Option) => `${option.group ?? ''}\u0000${option.value}`;

/** An option icon's width and height, in px, by `size` (see style.ts). At `sm`
 * the icon is 14, so it is no taller than the 12px text's line and every row
 * keeps the same height. */
const ICON_SIZE = { md: 16, sm: 14 } as const;

/** A run of options under one header, or a single option with no group. */
type Segment = { group?: string; start: number; options: Option[] };

const toSegments = (items: Option[]): Segment[] => {
  const segments: Segment[] = [];
  items.forEach((option, index) => {
    const last = segments[segments.length - 1];
    if (option.group !== undefined && last?.group === option.group) last.options.push(option);
    else segments.push({ group: option.group, start: index, options: [option] });
  });
  return segments;
};

/** `T` is the type of the options' `data`, inferred from `options`. */
export type ComboboxProps<T = unknown> = {
  /** An icon button inside the field's right end, such as a clear button, the same as [TextInput](text-input.md)'s. It does not move focus: give focus back to the field from `action` if you want it there. */
  action?: TextInputAction;
  /** Accessible name of the field and its list when there is no visible `label`. With a `label`, the label names them and this is ignored. */
  ariaLabel?: string;
  /** Makes the first enabled option active whenever the list opens or its options change, so Enter picks it. Escape closes the list, and Enter then reaches the form. Nothing is active while `loading`. */
  autoActivate?: boolean;
  /** Added last on the root. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Greys the field out, blocks typing and keeps the list closed. A disabled field is not submitted, like a native one. */
  disabled?: boolean;
  /** Shown in the list, and announced, when `options` is empty and the text is not. Unset, an empty result closes the list. */
  emptyText?: string;
  /** Stretches the field to the full width of its row, as [TextInput](text-input.md)'s. */
  fullWidth?: boolean;
  /** Visible label, linked to the field so it names it and the list. */
  label?: string;
  /** Shows a spinner and `loadingText` in the list in place of the options, and announces it. Set it while you fetch the options for the current text. The arrow keys do nothing meanwhile, since the options shown are stale. */
  loading?: boolean;
  /** The text shown, and announced, while `loading`. Translate it for a localised app. */
  loadingText?: string;
  /** The list's height cap, a CSS length or `'none'` (every option shows, as in a search bar's quick picks); past it the list scrolls. Feed it from tokens, as ``maxHeight={`calc(${theme.layout.controlHeight} * 7)`}`` with `useTheme()`; it is applied inline as `max-height`, one of the few sanctioned dynamic style values. Unset, the list is capped at `12.5rem`, about five rows. */
  maxHeight?: string;
  /** The input's `name`, so the text submits with a surrounding `<form>`. */
  name?: string;
  /** Called when the input loses focus, with the focus event, like [TextInput](text-input.md)'s. The list closes either way. */
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  /** Receives the text on every keystroke; not an event. Set `value` from it. */
  onChange: (text: string) => void;
  /** Receives the chosen option when one is picked with Enter or a click, as an object with its `group`, `icon`, `meta` and `data` (a string option arrives as `{ value, label }`); the list then closes. The text is left as it is: set it here to change it. */
  onSelect: (option: Exclude<ComboboxOption<T>, string>) => void;
  /** Opens the list when the field takes focus, and on a click in it while it is focused and closed, if there is something to show. Pass quick picks as `options` while the text is empty; see [As a search bar](#as-a-search-bar). */
  openOnFocus?: boolean;
  /** The suggestions for the current text, shown as given: the field does not filter them; see [Filtering](#filtering). Strings or objects; a string is its own value and label. */
  options: ComboboxOption<T>[];
  /** Placeholder text for the input. */
  placeholder?: string;
  /** A decorative icon inside the field's left end (`prefix={SearchIcon}`), an icon component, not an element. It is hidden from screen readers, so name the field with `label` or `ariaLabel`. */
  prefix?: ComponentType<IconProps>;
  /** Ref to the `<input>` element, for focusing it or reading its selection. */
  ref?: Ref<HTMLInputElement>;
  /** The list's density. `md` matches Select's list (a form field). `sm` is a dense search list: `fontSize.sm` rows padded `space.lg` by `space.xxl` (about 33px, production's density), running edge to edge with square corners, with group headers indented to match; see [Dense search list](#dense-search-list). */
  size?: 'md' | 'sm';
  /** The text in the field. Controlled: the field shows this, so update it from `onChange`. */
  value: string;
};

/**
 * A free-text field with a list of suggestions under it, the WAI-ARIA combobox
 * with list autocomplete. The caller passes the options for the current text.
 */
export const Combobox = <T = unknown,>({
  action,
  ariaLabel,
  autoActivate = false,
  className,
  disabled = false,
  emptyText,
  fullWidth = false,
  label,
  loading = false,
  loadingText = 'Loading…',
  maxHeight,
  name,
  onBlur,
  onChange,
  onSelect,
  openOnFocus = false,
  options,
  placeholder,
  prefix: Prefix,
  ref,
  size = 'md',
  value,
}: ComboboxProps<T>) => {
  const field = useFieldStyle();
  const list = useListStyle();
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const inputId = useId();
  const listId = useId();
  const optionId = useId();
  const groupId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);

  // The user asked for the list (typed, pressed an arrow, or focused the field
  // with `openOnFocus`); it shows only when there is something to put in it.
  const [wanted, setWanted] = useState(false);
  // The active option is kept by its group and value, so new options for new
  // text drop it.
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const items = useMemo(() => (options as ComboboxOption<unknown>[]).map(normalise), [options]);
  const segments = useMemo(() => toSegments(items), [items]);
  const content = loading
    ? 'loading'
    : items.length > 0
      ? 'options'
      : value !== '' && emptyText
        ? 'empty'
        : null;
  const isOpen = wanted && !disabled && content !== null;
  const showsOptions = isOpen && content === 'options';
  const chosenIndex = showsOptions ? items.findIndex((o) => keyOf(o) === activeKey) : -1;
  // With autoActivate, an open list with no active option has its first
  // enabled one active: on opening, and when the options change.
  const activeIndex =
    chosenIndex < 0 && autoActivate && showsOptions ? nextEnabled(items, -1, 1) : chosenIndex;
  const status = !isOpen
    ? ''
    : content === 'loading'
      ? loadingText
      : content === 'empty'
        ? emptyText
        : '';

  const close = useCallback(() => {
    setWanted(false);
    setActiveKey(null);
  }, []);

  const select = (option: Option) => {
    if (option.disabled) return;
    // `items` hold the caller's own objects, whose `data` is `T`.
    onSelect(option as Exclude<ComboboxOption<T>, string>);
    close();
  };

  // The options shown while loading are the last text's; the active one must not
  // come back with the new options.
  // Adjusted while rendering, when `loading` changes.
  const [wasLoading, setWasLoading] = useState(loading);
  if (wasLoading !== loading) {
    setWasLoading(loading);
    if (loading) setActiveKey(null);
  }

  // Keeps the active option in view as the arrows move through a long list.
  useEffect(() => {
    if (activeIndex < 0) return;
    document.getElementById(`${optionId}-${activeIndex}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, optionId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      // While loading the options are the last text's, so they are not offered.
      if (loading) return;
      e.preventDefault();
      setWanted(true);
      const next = nextEnabled(items, activeIndex, e.key === 'ArrowDown' ? 1 : -1);
      setActiveKey(next < 0 ? null : keyOf(items[next]));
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
      setActiveKey(null);
    } else if (e.key === 'Tab') {
      close();
    }
  };

  const renderOption = (opt: Option, index: number) => (
    <li
      key={keyOf(opt)}
      id={`${optionId}-${index}`}
      role="option"
      aria-selected={index === activeIndex}
      aria-disabled={opt.disabled ? true : undefined}
      className={cx(list.option, style.option, {
        [style.active]: index === activeIndex,
        [list.optionDisabled]: opt.disabled,
      })}
      onClick={() => select(opt)}
    >
      <div className={style.optionRow}>
        {opt.lead !== undefined && opt.lead !== null && (
          <span className={style.optionLead}>{opt.lead}</span>
        )}
        {opt.icon && (
          <span className={style.optionIcon} aria-hidden="true">
            <opt.icon height={ICON_SIZE[size]} width={ICON_SIZE[size]} strokeWidth={2} />
          </span>
        )}
        <div className={style.optionText}>
          <div>
            {opt.match
              ? highlightRanges(opt.label, opt.match, list.matchHighlight)
              : highlight(opt.label, value, list.matchHighlight)}
          </div>
          {opt.description && (
            <div className={cx(list.optionDescription, style.description)}>{opt.description}</div>
          )}
        </div>
        {opt.meta !== undefined && opt.meta !== null && (
          <span className={style.optionMeta}>{opt.meta}</span>
        )}
      </div>
    </li>
  );

  return (
    <div
      className={cx(
        field.root,
        field.horizontal,
        depthKey && field[depthKey],
        fullWidth && field.fullWidth,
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
            aria-controls={showsOptions ? listId : undefined}
            aria-activedescendant={activeIndex >= 0 ? `${optionId}-${activeIndex}` : undefined}
            aria-busy={loading ? true : undefined}
            autoComplete="off"
            className={cx(field.input, Prefix && field.isPrefix, action && field.isAction)}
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
              setActiveKey(null);
            }}
            // Focus opens it, and so does a click once Escape has closed it.
            onFocus={openOnFocus ? () => setWanted(true) : undefined}
            onClick={openOnFocus ? () => setWanted(true) : undefined}
            onKeyDown={handleKeyDown}
          />
          {Prefix && (
            <span className={field.prefix} aria-hidden="true">
              <Prefix height={PREFIX_SIZE} width={PREFIX_SIZE} strokeWidth={2} />
            </span>
          )}
          {action && <FieldAction action={action} disabled={disabled} />}
        </div>
        {/* Always rendered, so loading and an empty result are announced. */}
        <div role="status" aria-live="polite" className={style.status}>
          {status}
        </div>
      </div>
      <Popover anchorRef={anchorRef} open={isOpen} onClose={close}>
        {/* Keeps focus in the field on any press in the list (options, headers,
            padding, gaps, scrollbar), so a click selects without a blur closing it. */}
        <div className={list.dropdown} onMouseDown={(e) => e.preventDefault()}>
          {content === 'options' ? (
            <ul
              id={listId}
              role="listbox"
              aria-label={label ?? ariaLabel}
              className={cx(list.optionList, style.list, size === 'sm' && style.sm)}
              style={maxHeight ? { maxHeight } : undefined}
            >
              {segments.map((seg) => {
                if (seg.group === undefined) return renderOption(seg.options[0], seg.start);
                // The header names the group; it is not an option, so it is
                // hidden and read only as the group's name.
                const headerId = `${groupId}-${seg.start}`;
                return (
                  <li key={`group-${seg.start}`} role="presentation" className={style.groupItem}>
                    <div
                      id={headerId}
                      aria-hidden="true"
                      className={cx(list.groupHeader, style.groupHeader)}
                    >
                      {seg.group}
                    </div>
                    <ul
                      role="group"
                      aria-labelledby={headerId}
                      className={cx(list.group, style.group)}
                    >
                      {seg.options.map((opt, i) => renderOption(opt, seg.start + i))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          ) : (
            // The status region announces it; this is the copy you see.
            <Space
              aria-hidden="true"
              gap="md"
              align="center"
              className={cx(style.statusRow, size === 'sm' && style.sm)}
            >
              {content === 'loading' && <Spinner decorative />}
              <Text as="span" size={size} tone="secondary">
                {status}
              </Text>
            </Space>
          )}
        </div>
      </Popover>
    </div>
  );
};
