import cx from 'classnames';
import { type ReactNode, type Ref, useEffect, useId, useImperativeHandle, useRef } from 'react';

import { Space } from '../../component/space/index.js';
import { Text } from '../../component/text/index.js';
import { hasContent } from '../../utils.js';
import { useStyle } from './style.js';

/** One option of a [CheckboxGroup](./checkbox.md) or a [RadioGroup](./radio-group.md). */
export type ChoiceOption = {
  /** What the option stands for; the group's `value` holds these. Unique within the group. */
  value: string;
  /** The visible label and accessible name. */
  label: ReactNode;
  /** Helper text under the label, linked to the option by `aria-describedby`. */
  description?: ReactNode;
  /** Greys this option and blocks it, leaving the others usable. */
  disabled?: boolean;
};

export type CheckboxProps = {
  /** Controlled state. Without a change to it the box does not flip. */
  checked: boolean;
  /** Receives the new state, not an event. Not called while `disabled`. */
  onChange: (checked: boolean) => void;
  /** Visible label and accessible name. Clicking it toggles the box. */
  label: ReactNode;
  /** Helper text under the label, linked by `aria-describedby`. Clicking it toggles the box too. */
  description?: ReactNode;
  /** Shows a dash instead of a tick, for a "select all" over a partly chosen list, and sets the input's native `indeterminate` state, which assistive technology reads as mixed. Clicking still calls `onChange` with the opposite of `checked`. */
  indeterminate?: boolean;
  /** Fades the checkbox and blocks it; it leaves the tab order and is not submitted. */
  disabled?: boolean;
  /** The field name the value is submitted under in a surrounding `<form>`. */
  name?: string;
  /** What a checked box submits under `name`. */
  value?: string;
  /** Extra class on the root, added last. Override with `'&&'` specificity. */
  className?: string;
  /** Ref to the native `<input type="checkbox">`, to focus it. */
  ref?: Ref<HTMLInputElement>;
};

const Glyph = ({ className, indeterminate }: { className: string; indeterminate: boolean }) => (
  <svg aria-hidden="true" className={className} viewBox="0 0 20 20" fill="none">
    <path
      d={indeterminate ? 'M5 10h10' : 'M5 10.5l3.5 3.5L15 7'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * A checkbox with a label and optional description, on a native input so the
 * keyboard, form submission and screen readers work as the browser does them.
 */
export const Checkbox = ({
  checked,
  onChange,
  label,
  description,
  indeterminate = false,
  disabled = false,
  name,
  value,
  className,
  ref,
}: CheckboxProps) => {
  const style = useStyle();
  const id = useId();
  const labelId = `${id}-label`;
  const hasDescription = hasContent(description);
  const descriptionId = hasDescription ? `${id}-description` : undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  // `indeterminate` is a DOM property with no attribute, and a click clears it
  // natively, so it is re-applied after every render, not only when the prop changes.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  return (
    <Text as="label" className={cx(style.root, disabled && style.disabled, className)}>
      <Space as="span" gap="md" align="start">
        <span className={style.control}>
          <input
            ref={inputRef}
            type="checkbox"
            className={style.input}
            checked={checked}
            disabled={disabled}
            name={name}
            value={value}
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
            onChange={(event) => {
              // The click cleared the native state; the prop decides it, and a
              // parent that ignores the click gets no render to re-apply it.
              event.target.indeterminate = indeterminate;
              onChange(event.target.checked);
            }}
          />
          <span className={cx(style.box, (checked || indeterminate) && style.filled)}>
            {(checked || indeterminate) && (
              <Glyph className={style.glyph} indeterminate={indeterminate} />
            )}
          </span>
        </span>
        <Space as="span" direction="vertical" gap="xxs" align="start">
          <Text as="span" id={labelId}>
            {label}
          </Text>
          {hasDescription && (
            <Text as="span" id={descriptionId} size="sm" tone="secondary">
              {description}
            </Text>
          )}
        </Space>
      </Space>
    </Text>
  );
};

export type CheckboxGroupProps = {
  /** The group's visible name; a screen reader announces it on entering the group. */
  label: ReactNode;
  /** The checkboxes, in display order. */
  options: ChoiceOption[];
  /** The `value`s of the checked options. */
  value: string[];
  /** Receives the checked values in `options` order, not the order they were clicked. */
  onChange: (value: string[]) => void;
  /** The field name every checkbox submits its value under; a checked option adds one entry. */
  name?: string;
  /** `'vertical'` stacks the options, `'horizontal'` lays them in a row that wraps. */
  direction?: 'vertical' | 'horizontal';
  /** Fades and blocks every option. */
  disabled?: boolean;
  /** Extra class on the `<fieldset>`, added last. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Ref to the `<fieldset>` element. */
  ref?: Ref<HTMLFieldSetElement>;
};

/** A labelled set of checkboxes sharing one array value. */
export const CheckboxGroup = ({
  label,
  options,
  value,
  onChange,
  name,
  direction = 'vertical',
  disabled = false,
  className,
  ref,
}: CheckboxGroupProps) => {
  const style = useStyle();
  const toggle = (optionValue: string, on: boolean) => {
    const chosen = new Set(value);
    if (on) chosen.add(optionValue);
    else chosen.delete(optionValue);
    const known = new Set(options.map((option) => option.value));
    onChange([
      ...options.filter((option) => chosen.has(option.value)).map((option) => option.value),
      // A value that is no option stays as the caller gave it.
      ...value.filter((v) => !known.has(v)),
    ]);
  };
  return (
    <fieldset ref={ref} className={cx(style.group, className)} disabled={disabled}>
      <legend className={style.legend}>
        <Text weight="semibold" tone="secondary">
          {label}
        </Text>
      </legend>
      <Space
        direction={direction}
        gap={direction === 'horizontal' ? 'xxl' : 'md'}
        align="start"
        wrap={direction === 'horizontal'}
      >
        {options.map((option) => (
          <Checkbox
            key={option.value}
            label={option.label}
            description={option.description}
            name={name}
            value={option.value}
            checked={value.includes(option.value)}
            disabled={disabled || option.disabled}
            onChange={(on) => toggle(option.value, on)}
          />
        ))}
      </Space>
    </fieldset>
  );
};
