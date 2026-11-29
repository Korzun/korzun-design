import cx from 'classnames';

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

let warnedRemoveLabel = false;

/** Development only: a remove button on a chip with non-text children has no name unless `removeLabel` gives it one. */
const warnMissingRemoveLabel = () => {
  if (isProduction() || warnedRemoveLabel) {
    return;
  }
  warnedRemoveLabel = true;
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
  /** The remove button's accessible name. Defaults to `Remove <label>` when the children are a string; set it for any other children, or in a language other than English. In development a missing one logs a console warning once. */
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
  if (removable && removeName === undefined) {
    warnMissingRemoveLabel();
  }
  return (
    <span
      className={cx(
        style.root,
        style[`tone-${tone}`],
        size === 'sm' && style.sm,
        onClick !== undefined && style.clickable,
        removable && style.removable,
        depthKey && style[depthKey]
      )}
      onClick={onClick}
      role={onClick !== undefined ? 'button' : undefined}
      tabIndex={onClick !== undefined ? 0 : undefined}
      onKeyDown={
        onClick !== undefined
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {children}
      {removable && (
        <button
          type="button"
          className={style.remove}
          aria-label={removeName}
          onClick={(e) => {
            // The chip may itself be a button: removing is not activating.
            e.stopPropagation();
            onRemove();
          }}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <XIcon />
        </button>
      )}
    </span>
  );
};
