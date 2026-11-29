import cx from 'classnames';
import { useEffect, useId, useImperativeHandle, useRef, type ReactNode, type Ref } from 'react';

import { useStickyBarContext } from '../page/sticky-bar-context.js';
import { Space } from '../space/index.js';
import { Surface, useDepthClassKey } from '../surface/index.js';
import { Text } from '../text/index.js';
import { useStyle } from './style.js';

export type StickyBarProps = {
  /** Whether the bar is shown. It slides in and out; closed, it is out of the accessibility tree and the tab order. Opening it does not move focus. */
  open: boolean;
  /** Text or a node on the leading side, such as "3 unsaved changes". */
  status?: ReactNode;
  /** The actions on the trailing side, usually `Button`s. They take the corner one depth step in from the bar. */
  children: ReactNode;
  /**
   * The name of the bar's region, for screen readers.
   * @default 'Actions'
   */
  ariaLabel?: string;
  /** On the root, added last. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Ref to the bar's root element, the `region`. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * A glass bar pinned to the bottom of the viewport for actions that apply to
 * the whole screen, such as Save and Discard while a form has unsaved changes.
 * Inside a `Page` it reserves its height while open so the last row stays
 * reachable.
 */
export const StickyBar = ({
  open,
  status,
  children,
  ariaLabel = 'Actions',
  className,
  ref,
}: StickyBarProps) => {
  const styles = useStyle();
  const page = useStickyBarContext();
  const depthKey = useDepthClassKey();
  const rootRef = useRef<HTMLDivElement>(null);
  const barId = useId();
  const reserve = page?.reserve;
  useImperativeHandle(ref, () => rootRef.current!, []);

  // Tell the page how much room the open bar takes, and keep it current as the
  // bar's content wraps. The root's box includes its inset above the viewport
  // edge, so it is exactly the space to leave.
  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root || !reserve) return;
    const report = () => reserve(barId, root.offsetHeight);
    report();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(report) : undefined;
    observer?.observe(root);
    return () => {
      observer?.disconnect();
      reserve(barId, null);
    };
  }, [open, reserve, barId]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={ariaLabel}
      inert={!open}
      className={cx(
        styles.root,
        {
          [styles.closed]: !open,
          [styles.aboveNav]: page?.bottomNav,
          [styles.wide]: page?.width === 'wide',
          [styles.full]: page?.width === 'full',
        },
        className
      )}
    >
      <div className={cx(styles.box, depthKey ? styles[depthKey] : styles.depth0)}>
        <Surface>
          <Space gap="md" justify="between" wrap>
            {status != null && status !== false && status !== '' && (
              <Text tone="secondary">{status}</Text>
            )}
            <Space gap="sm">{children}</Space>
          </Space>
        </Surface>
      </div>
    </div>
  );
};
