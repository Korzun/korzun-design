import cx from 'classnames';
import { useCallback } from 'react';
import { useNavigate } from 'react-router';

import { ChevronRightIcon } from '../../icon/outline/index.js';
import { useStyle } from './style.js';

export interface BackButtonProps {
  /**
   * Path to navigate to. Pushes a new history entry (it does not go back in history), asking the
   * destination to restore its scroll position.
   */
  to: string;
  /**
   * Accessible name, naming the destination ("Back to Library"). The button shows only a chevron.
   * @default 'Back'
   */
  ariaLabel?: string;
  /**
   * Extra class on the button, for placing it; win specificity with `'&&'`. Not for restyling it
   * into a desktop button: use a `Button` link (`to` with `state`), as `Page` does.
   * @deprecated Will be removed in a future release.
   */
  className?: string;
}

/**
 * Round glass "Back" button that navigates to `to`, the floating mobile back control; needs a
 * react-router router. Prefer `Page back="…"`, which puts it in the sticky row on mobile and
 * renders a labelled `Button` in the header row on desktop.
 */
export function BackButton({ to, ariaLabel = 'Back', className }: BackButtonProps) {
  const styles = useStyle();
  const navigate = useNavigate();

  // This is a forward push (a new history entry), not a real POP, so tell the scroll
  // manager to restore the destination's remembered position instead of jumping to top.
  const handleClick = useCallback(
    () => navigate(to, { state: { restoreScroll: true } }),
    [navigate, to]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        navigate(to, { state: { restoreScroll: true } });
      }
    },
    [navigate, to]
  );

  return (
    <div
      className={cx(styles.root, className)}
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      <ChevronRightIcon className={styles.icon} width={20} height={20} aria-hidden="true" />
    </div>
  );
}
