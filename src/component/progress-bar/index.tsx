import cx from 'classnames';
import type { Ref } from 'react';

import { progressValue } from '../../shared/progress-value.js';
import type { ProgressCircleTone } from '../progress-circle/index.js';
import { Space } from '../space/index.js';
import { useDepthClassKey } from '../surface/index.js';
import { Text } from '../text/index.js';
import { useStyle } from './style.js';

export type ProgressBarProps = {
  /** Progress from 0 to `max`. Clamped to that range; a value that is not a finite number (`NaN`, `undefined`, `Infinity`) counts as 0. */
  value: number;
  /** The value that means done. The default, 1, takes a fraction (`0.42`); pass `100` for a percentage or `12` for 12 steps. */
  max?: number;
  /** Accessible name of the progressbar: say what progress it is (`Uploading cover.jpg`), because a bare "42%" means nothing out of context. */
  ariaLabel: string;
  /** How the value is written. `'%'` (the default) shows the percentage of `max`, rounded to a whole number. Anything else shows the value itself followed by `unit`, verbatim: `unit=" of 12"` shows "3 of 12", `unit=""` the bare number. Screen readers hear the same text. */
  unit?: string;
  /** Where the value is written: `'outside'` after the bar on the same row, or `'none'` (screen readers still hear it). */
  label?: 'outside' | 'none';
  /** Colour of the fill: `'brand'` (default), a status colour (`'success'`, `'warning'`, `'danger'`) or `'neutral'` grey. Same tones as ProgressCircle. */
  tone?: ProgressCircleTone;
  /** Merged last onto the row that holds the bar and its label. */
  className?: string;
  /** Ref to the root element, the row that holds the bar and its label. */
  ref?: Ref<HTMLElement>;
};

/**
 * A linear progress bar: a track filled to the value in a tone, with the value
 * written after it or not at all.
 */
export const ProgressBar = ({
  value,
  max = 1,
  ariaLabel,
  unit = '%',
  label = 'outside',
  tone = 'brand',
  className,
  ref,
}: ProgressBarProps) => {
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const { top, clamped, fraction, text } = progressValue(value, max, unit);

  return (
    <Space ref={ref} className={cx(style.root, className)} gap="sm">
      <div
        className={cx(style.track, depthKey && style[depthKey])}
        role="progressbar"
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={top}
        aria-valuenow={clamped}
        aria-valuetext={text}
      >
        <div
          className={cx(style.fill, style[`tone-${tone}`])}
          data-testid="progress-fill"
          // One of the few sanctioned dynamic values: the width follows the value.
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      {label === 'outside' && (
        <Text as="span" size="sm" className={style.label} aria-hidden>
          {text}
        </Text>
      )}
    </Space>
  );
};
