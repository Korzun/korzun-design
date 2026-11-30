import cx from 'classnames';
import { type ReactNode, type Ref, useId } from 'react';

import { Space } from '../../component/space/index.js';
import { Text } from '../../component/text/index.js';
import { hasContent } from '../../utils.js';
import type { ChoiceOption } from '../checkbox/index.js';
import { useStyle } from './style.js';

export type RadioGroupProps = {
  /** The group's visible name; a screen reader announces it on entering the group. */
  label: ReactNode;
  /** The choices, in display order. */
  options: ChoiceOption[];
  /** The `value` of the chosen option; `undefined` for none chosen. */
  value: string | undefined;
  /** Receives the chosen option's `value`. Not called for a disabled option. */
  onChange: (value: string) => void;
  /** The field name the chosen value is submitted under in a surrounding `<form>`. Without it the radios still group for the keyboard, but nothing is submitted. */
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

/**
 * A labelled set of radio buttons where exactly one option is chosen. Built on
 * native radios: Tab enters the group at the chosen option, and the arrow keys
 * move to and choose the next enabled one, wrapping.
 */
export const RadioGroup = ({
  label,
  options,
  value,
  onChange,
  name,
  direction = 'vertical',
  disabled = false,
  className,
  ref,
}: RadioGroupProps) => {
  const style = useStyle();
  const id = useId();
  // Native radios group by name, so an unnamed group gets a private one.
  const groupName = name ?? `${id}-group`;
  return (
    <fieldset
      ref={ref}
      role="radiogroup"
      className={cx(style.group, className)}
      disabled={disabled}
      aria-labelledby={`${id}-legend`}
    >
      <legend id={`${id}-legend`} className={style.legend}>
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
        {options.map((option, index) => {
          const optionId = `${id}-${index}`;
          const hasDescription = hasContent(option.description);
          const descriptionId = hasDescription ? `${optionId}-description` : undefined;
          const isDisabled = disabled || option.disabled;
          const selected = option.value === value;
          return (
            <Text
              as="label"
              key={option.value}
              className={cx(style.option, isDisabled && style.disabled)}
            >
              <Space as="span" gap="md" align="start">
                <span className={style.control}>
                  <input
                    type="radio"
                    className={style.input}
                    name={groupName}
                    value={option.value}
                    checked={selected}
                    disabled={isDisabled}
                    aria-labelledby={`${optionId}-label`}
                    aria-describedby={descriptionId}
                    onChange={() => onChange(option.value)}
                  />
                  <span className={cx(style.ring, selected && style.selected)}>
                    {selected && <span className={style.dot} />}
                  </span>
                </span>
                <Space as="span" direction="vertical" gap="xxs" align="start">
                  <Text as="span" id={`${optionId}-label`}>
                    {option.label}
                  </Text>
                  {hasDescription && (
                    <Text as="span" id={descriptionId} size="sm" tone="secondary">
                      {option.description}
                    </Text>
                  )}
                </Space>
              </Space>
            </Text>
          );
        })}
      </Space>
    </fieldset>
  );
};
