import cx from 'classnames';
import { MouseEvent, ReactNode, useCallback } from 'react';
import { Link } from 'react-router';

import { hoverSurfaceProps } from '../../shared/hover-border.js';
import { isModifiedClick } from '../../shared/modified-click.js';
import { useTheme } from '../../theme/index.js';
import {
  depthClass,
  radiusForDepth,
  SurfaceDepthProvider,
  useSurfaceDepth,
} from '../surface/index.js';
import { cardRowInset, useStyle } from './style.js';

type CardRowBaseProps = {
  /** Row content. It sits one surface level deeper than the row. Controls in it stay above a link row's overlay and keep their own clicks. */
  children?: ReactNode;
};

/**
 * A row is plain, clickable (`onClick`), or a link (`to` or `href`, which need a
 * `linkLabel`). See [Link rows](#link-rows).
 */
export type CardRowProps = CardRowBaseProps &
  (
    | {
        /**
         * Adds a pointer cursor and a `border.hover` border on hover; fires on click and Enter/Space. The row has no `role` or `tabIndex`, so
         * keys only reach it from a focused child, and Space still scrolls the page. For a
         * keyboard-reachable action, put a real control such as a link `Button` inside; for
         * navigation use `to` instead.
         */
        onClick?: () => void;
        to?: never;
        href?: never;
        external?: never;
        linkLabel?: never;
      }
    | {
        /** Render a react-router `<Link>` to this path whose overlay covers the row, so a click anywhere follows it. Needs a router above it. Tab reaches the link before any control in the row. */
        to: string;
        /** The link's accessible name, required with `to` or `href`: the link has no visible text of its own, so name where it goes ("Open Atlas"). */
        linkLabel: string;
        href?: never;
        external?: never;
        /** Not with `to` or `href`: the stretched link is the row's action. */
        onClick?: never;
      }
    | {
        /** Render a plain `<a href>` whose overlay covers the row, for a URL outside the app's router. Works without a router. */
        href: string;
        /** With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
        external?: boolean;
        /** The link's accessible name, required with `to` or `href`: the link has no visible text of its own, so name where it goes ("Open Atlas"). */
        linkLabel: string;
        to?: never;
        /** Not with `to` or `href`: the stretched link is the row's action. */
        onClick?: never;
      }
  );

/** A compact bordered row; its corners follow where it sits. Content in its corner takes `useCornerRadius()`. */
export const CardRow = ({
  children,
  external = false,
  href,
  linkLabel,
  onClick,
  to,
}: CardRowProps) => {
  const styles = useStyle();
  const theme = useTheme();
  const depth = useSurfaceDepth() ?? 0;

  const handleBookKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        if (onClick) {
          onClick();
        }
      }
    },
    [onClick]
  );

  const linked = to !== undefined || href !== undefined;
  const hoverable = linked || onClick !== undefined;
  // A plain click stops here, so a clickable Card around the row does not fire
  // too; a modified one belongs to the browser and is left alone.
  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isModifiedClick(event)) event.stopPropagation();
  };

  return (
    <div
      className={cx(styles.root, styles[`depth${depthClass(depth)}`], {
        [styles.clickable]: onClick !== undefined,
        [styles.linked]: linked,
        [styles.hoverable]: hoverable,
      })}
      {...hoverSurfaceProps(hoverable)}
      onClick={onClick}
      onKeyDown={handleBookKeyDown}
    >
      {/* First, so Tab reaches the link before any control in the row. */}
      {to !== undefined ? (
        <Link className={styles.link} aria-label={linkLabel} to={to} onClick={onLinkClick} />
      ) : href !== undefined ? (
        <a
          className={styles.link}
          aria-label={linkLabel}
          href={href}
          onClick={onLinkClick}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        />
      ) : null}
      <SurfaceDepthProvider
        depth={depth + 1}
        cornerRadius={radiusForDepth(theme.radius, depth)}
        cornerInset={cardRowInset(theme)}
      >
        {children}
      </SurfaceDepthProvider>
    </div>
  );
};
