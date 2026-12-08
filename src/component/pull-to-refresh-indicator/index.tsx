import cx from 'classnames';
import type { CSSProperties, Ref } from 'react';

import { PULL_THRESHOLD, type PullPhase } from '../../hooks/use-pull-to-refresh/index.js';
import { ChevronRightIcon } from '../../icon/outline/index.js';
import { Spinner } from '../spinner/index.js';
import { useStyle } from './style.js';

export type PullToRefreshIndicatorProps = {
  /** Where the pull is, straight from `usePullToRefresh`. `idle` hides the indicator (`aria-hidden`, transparent, parked above its rest line) so it can slide out; `pulling` and `armed` follow `offset` with no transition; `refreshing` shows a spinner. */
  phase: PullPhase;
  /** Pixels pulled past the top, straight from `usePullToRefresh`. Moves the disc down by that many pixels and fades it in up to the pull threshold. Ignored while `idle`. */
  offset: number;
  /** Announced in a status region once, when the phase becomes `refreshing`; it is also the region's accessible name in every phase. */
  label?: string;
  /** Merged last onto the fixed rail that holds the disc. */
  className?: string;
  /** Ref to the root element, the fixed rail that holds the disc. A plain prop; no `forwardRef`. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * The visual for `usePullToRefresh`: a glass disc fixed under the top safe area
 * that follows the pull, flips its chevron when a release will refresh, and
 * spins while the refresh runs. Hidden on wide screens.
 */
export const PullToRefreshIndicator = ({
  phase,
  offset,
  label = 'Refreshing',
  className,
  ref,
}: PullToRefreshIndicatorProps) => {
  const style = useStyle();
  const idle = phase === 'idle';
  const following = phase === 'pulling' || phase === 'armed';
  const shown = idle ? 0 : offset;
  return (
    <div
      ref={ref}
      className={cx(style.root, className)}
      data-testid="pull-indicator"
      aria-hidden={idle ? true : undefined}
    >
      <div
        className={cx(style.disc, following ? style.follow : style.settle)}
        data-testid="pull-disc"
        style={
          // One of the few sanctioned dynamic values: the disc follows the pull.
          {
            '--pull-offset': `${shown}px`,
            '--pull-opacity': idle ? 0 : Math.min(1, offset / PULL_THRESHOLD),
          } as CSSProperties
        }
      >
        {phase === 'refreshing' ? (
          <Spinner decorative />
        ) : (
          <span
            className={cx(style.chevron, phase === 'armed' && style.armed)}
            data-testid="pull-chevron"
          >
            <ChevronRightIcon aria-hidden={true} />
          </span>
        )}
      </div>
      <span role="status" aria-label={label} className={style.status}>
        {phase === 'refreshing' ? label : null}
      </span>
    </div>
  );
};
