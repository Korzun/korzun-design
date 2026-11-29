import cx from 'classnames';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

import { depthClass, useSurfaceDepth } from '../../component/surface/index.js';
import { ChevronIcon, SpinnerIcon } from '../../icon/index.js';
import { Popover } from '../popover/index.js';
import { useStyle } from './style.js';

/**
 * A `Select` option: a plain string (label and value alike), or
 * `{ label, value, description?, disabled? }`. A disabled option is shown faint,
 * is skipped by the arrow keys and can't be chosen.
 */
export type SelectOption =
  | string
  | { label: string; value: string; description?: string; disabled?: boolean };

type InternalOption = {
  label: string;
  value: string;
  description?: string;
  disabled?: boolean;
  _isCreate?: boolean;
};

export type SelectProps = {
  /** With a search query that matches no label exactly, offers an "Add: *query*" option. */
  allowCreate?: boolean;
  /** Shows a ✕ when a value is set. Pass `false` for required fields. */
  clearable?: boolean;
  /** Faded to 50%; can't open; no clear button. */
  disabled?: boolean;
  /** Visible label. It targets the search box, so it is not the closed trigger's accessible name; see [Forms](#forms). */
  label?: string;
  /** `'horizontal'` and `'vertical'` paint a `bg.cardHeader` row; `'inline'` does not. */
  layout?: 'horizontal' | 'vertical' | 'inline';
  /** Shows a spinner and "Loading…"; can't open. */
  loading?: boolean;
  /** Submits the selected `value` with a surrounding `<form>`, through a hidden input (an empty string when nothing is selected). Not submitted while `disabled`, like a native field. */
  name: string;
  /** Receives the option's `value`, `undefined` from the clear button, or the trimmed typed text from "Add:". Not an event. */
  onChange?: (value: string | undefined) => void;
  /** Strings or `{ label, value, description?, disabled? }` objects, mixed freely. */
  options: SelectOption[];
  /** Shown when nothing is selected. */
  placeholder?: string;
  /**
   * Unset, it follows the surface depth: `'page'` directly on a `Page`,
   * `'card'` in a card, a dialog or outside any surface, `'inset'` two or more
   * surfaces deep. Set, it overrides that and sets the corner radius and the
   * elevation together; see [Choosing a surface](#choosing-a-surface).
   */
  surface?: 'card' | 'page' | 'inset';
  /** Opening swaps the trigger for a search box. `false` gives a plain list, arrow keys only. */
  searchable?: boolean;
  /** Controlled selection. A value not in `options` displays as the raw string. */
  value: string | undefined;
};

function normalise(option: SelectOption): InternalOption {
  return typeof option === 'string' ? { label: option, value: option } : option;
}

function highlight(text: string, query: string, className: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className={className}>{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  );
}

/**
 * The index of the next enabled option from `from` in direction `dir`, wrapping
 * around; -1 when every option is disabled. `from` -1 starts before the first
 * option going down and after the last going up.
 */
function nextEnabled(list: InternalOption[], from: number, dir: 1 | -1): number {
  const n = list.length;
  let i = from < 0 ? (dir > 0 ? -1 : 0) : from;
  for (let step = 0; step < n; step += 1) {
    i = (i + dir + n) % n;
    if (!list[i].disabled) return i;
  }
  return -1;
}

const surfaceByDepth = ['page', 'card', 'inset'] as const;

/**
 * Controlled single-value picker with an optional search box and "Add:" entry,
 * its list in a `Popover`. A hidden input carries `value` into form data.
 */
export const Select = ({
  allowCreate = false,
  clearable = true,
  disabled = false,
  label,
  layout = 'horizontal',
  loading = false,
  name,
  onChange = () => {},
  options,
  placeholder = 'Select…',
  surface: surfaceProp,
  searchable = true,
  value,
}: SelectProps) => {
  const style = useStyle();
  // Depth 0 is a Page, 1 a card or dialog, 2 and deeper an inset box; outside any
  // surface it stays the card look. An explicit `surface` wins.
  const depth = useSurfaceDepth();
  const surface = surfaceProp ?? (depth === undefined ? 'card' : surfaceByDepth[depthClass(depth)]);
  // Per-instance DOM id so label/input association stays unique when two forms
  // sharing a `name` mount at once (e.g. the device create + edit forms).
  const inputId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  // -1 means "not moved yet": the first enabled option is highlighted.
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const triggerWrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalisedOptions = useMemo(() => options.map(normalise), [options]);
  const filteredOptions = useMemo<InternalOption[]>(
    () => normalisedOptions.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [normalisedOptions, query]
  );

  const createEntry = useMemo<InternalOption | null>(() => {
    if (!allowCreate || !query.trim()) return null;
    const trimmed = query.trim();
    const exactMatch = normalisedOptions.some(
      (o) => o.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactMatch) return null;
    return { label: trimmed, value: trimmed, _isCreate: true };
  }, [allowCreate, query, normalisedOptions]);

  const visibleOptions = useMemo<InternalOption[]>(
    () => (createEntry ? [...filteredOptions, createEntry] : filteredOptions),
    [filteredOptions, createEntry]
  );

  const activeIndex = highlightedIndex >= 0 ? highlightedIndex : nextEnabled(visibleOptions, -1, 1);

  const selectedLabel = normalisedOptions.find((o) => o.value === value)?.label ?? value;

  const open = useCallback(() => {
    if (disabled || loading) return;
    setIsOpen(true);
    setHighlightedIndex(-1);
  }, [disabled, loading]);

  const close = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    setHighlightedIndex(-1);
  }, []);

  const select = useCallback(
    (optValue: string) => {
      onChange(optValue);
      close();
    },
    [onChange, close]
  );

  const clear = useCallback(() => {
    onChange(undefined);
  }, [onChange]);

  useEffect(() => {
    if (isOpen && searchable) {
      inputRef.current?.focus();
    }
  }, [isOpen, searchable]);

  const handleTriggerKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    },
    [open]
  );

  const handleOpenTriggerKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, activeIndex, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, activeIndex, -1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, -1, 1));
      } else if (e.key === 'End') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, -1, -1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const opt = visibleOptions[activeIndex];
        if (opt && !opt.disabled) select(opt.value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        close();
      }
    },
    [visibleOptions, activeIndex, select, close]
  );

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, activeIndex, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex(nextEnabled(visibleOptions, activeIndex, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const opt = visibleOptions[activeIndex];
        if (opt && !opt.disabled) select(opt.value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'Tab') {
        close();
      }
    },
    [visibleOptions, activeIndex, select, close]
  );

  return (
    <div className={cx(style.root, style[layout], style[surface])}>
      {label && (
        <label className={style.label} htmlFor={inputId}>
          {label}
        </label>
      )}
      <div ref={triggerWrapperRef} className={style.triggerWrapper}>
        {isOpen && searchable ? (
          <div className={cx(style.trigger, style[surface])}>
            <input
              ref={inputRef}
              id={inputId}
              autoComplete="off"
              className={style.searchInput}
              aria-label="Search"
              placeholder="Type to search…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHighlightedIndex(-1);
              }}
              onKeyDown={handleInputKeyDown}
            />
            <span
              className={cx(style.chevron, style.open)}
              role="button"
              tabIndex={-1}
              aria-label="Close"
              onMouseDown={(e) => e.preventDefault()}
              onClick={close}
            >
              <ChevronIcon height={12} width={12} />
            </span>
          </div>
        ) : (
          <div
            className={cx(style.trigger, style[surface], {
              [style.loading]: loading,
              [style.disabled]: disabled,
              [style.open]: isOpen,
            })}
            role="button"
            tabIndex={disabled || loading ? -1 : 0}
            aria-label={selectedLabel ?? placeholder}
            onClick={isOpen ? close : open}
            onKeyDown={isOpen ? handleOpenTriggerKeyDown : handleTriggerKeyDown}
          >
            {loading && <SpinnerIcon className={style.spinner} />}
            <span className={cx(style.triggerText, { [style.placeholder]: !selectedLabel })}>
              {loading ? 'Loading…' : (selectedLabel ?? placeholder)}
            </span>
            {value && clearable && !disabled && !loading && (
              <span
                className={style.clearButton}
                role="button"
                tabIndex={0}
                aria-label="Clear"
                onClick={(e) => {
                  e.stopPropagation();
                  clear();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    clear();
                  }
                }}
              >
                ✕
              </span>
            )}
            <span className={style.chevron}>
              <ChevronIcon height={12} width={12} />
            </span>
          </div>
        )}
        <Popover anchorRef={triggerWrapperRef} open={isOpen} onClose={close}>
          <div className={style.dropdown}>
            <ul className={style.optionList} role="listbox">
              {visibleOptions.length === 0 ? (
                <li
                  className={cx(style.option, style.emptyOption)}
                  role="option"
                  aria-selected={false}
                >
                  No results
                </li>
              ) : (
                visibleOptions.map((opt, index) => (
                  <li
                    key={opt._isCreate ? `__create__${opt.value}` : opt.value}
                    className={cx(style.option, {
                      [style.highlighted]: index === activeIndex,
                      [style.optionDisabled]: opt.disabled,
                      [style.selected]: !opt._isCreate && opt.value === value,
                      [style.createOption]: opt._isCreate,
                    })}
                    role="option"
                    aria-selected={!opt._isCreate && opt.value === value}
                    aria-disabled={opt.disabled ? true : undefined}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={opt.disabled ? undefined : () => select(opt.value)}
                  >
                    {opt._isCreate ? (
                      <>
                        Add: <strong>{opt.label}</strong>
                      </>
                    ) : (
                      <>
                        <div>{highlight(opt.label, query, style.matchHighlight)}</div>
                        {opt.description && (
                          <div className={style.optionDescription}>{opt.description}</div>
                        )}
                      </>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        </Popover>
      </div>
      <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />
    </div>
  );
};
