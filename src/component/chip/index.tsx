import cx from 'classnames';
import { useEffect } from 'react';

import { XIcon } from '../../icon/index.js';
import { useDepthClassKey } from '../surface/index.js';
import { type ChipTone, useStyle } from './style.js';

export type { ChipTone };

declare const process: { env: { NODE_ENV?: string } };

/** Production build? The literal `process.env.NODE_ENV` stays so bundlers can replace it; where nothing does and `process` is absent it throws, so that counts as not production. */
const isProduction = () => {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
};

/** Development only: a remove button on a chip with non-text children has no name unless `removeLabel` gives it one. */
const warnMissingRemoveLabel = () => {
  if (isProduction()) {
    return;
  }
  console.warn(
    'Chip: onRemove on a chip whose children are not a string needs removeLabel, or the remove button has no accessible name.'
  );
};

export interface ChipProps {
  /** The label. */
  children: React.ReactNode;
  /** Makes it a button: `role="button"`, focusable, pointer cursor, Enter/Space activate it, and hover deepens the tone. Receives no event. */
  onClick?: () => void;
  /** Adds a small × button after the label that calls this when pressed (click, Enter or Space). It does not trigger `onClick`. The button is named by `removeLabel`. Leave it off for a read-only chip, as `ChipsInput` does while disabled. */
  onRemove?: () => void;
  /** The remove button's accessible name. Defaults to `Remove <label>` when the children are a string; set it for any other children, or in a language other than English. In development a missing one logs a console warning, once per chip. */
  removeLabel?: string;
  /** `sm` is compact (tight line height) and fits inside a normal text line, so rows keep the same height with or without chips. */
  size?: 'sm' | 'md';
  /** Colour, from the theme's `color.chip` tokens. Status tones report a state; label tones name a kind of thing, and `status` is a legacy label tone despite its name. See [Choosing a tone](#choosing-a-tone). */
  tone?: ChipTone;
}

/** A small coloured chip for a category, status, or value. Optionally clickable. */
export const Chip = ({
  children,
  onClick,
  onRemove,
  removeLabel,
  size = 'md',
  tone = 'subject',
}: ChipProps) => {
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const removable = onRemove !== undefined;
  const removeName =
    removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : undefined);
  const missingName = removable && removeName === undefined;
  // In an effect, not during render, so a re-render or a discarded render never warns.
  useEffect(() => {
    if (missingName) {
      warnMissingRemoveLabel();
    }
  }, [missingName]);
  // On a plain chip these go on the root; on a removable one on the label alone,
  // so the pointer, hover and focus ring never cover the ×.
  const buttonProps: React.HTMLAttributes<HTMLSpanElement> | undefined =
    onClick !== undefined
      ? {
          role: 'button',
          tabIndex: 0,
          onClick,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          },
        }
      : undefined;
  const clickable = onClick !== undefined;
  const className = cx(
    style.root,
    style[`tone-${tone}`],
    size === 'sm' && style.sm,
    clickable && !removable && style.clickable,
    depthKey && style[depthKey]
  );
  if (!removable) {
    return (
      <span className={className} {...buttonProps}>
        {children}
      </span>
    );
  }
  // The chip is a plain wrapper; the label (a button when clickable) and the
  // × are siblings, so no interactive control sits inside another.
  return (
    <span className={className}>
      <span className={cx(clickable && style.clickable, style.label)} {...buttonProps}>
        {children}
      </span>
      <button type="button" className={style.remove} aria-label={removeName} onClick={onRemove}>
        <XIcon />
      </button>
    </span>
  );
};
