import cx from 'classnames';
import { MouseEvent, ReactNode, ReactElement, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';

import { CircleChevronRightIcon } from '../../icon/outline/index.js';
import { hoverSurfaceProps } from '../../shared/hover-border.js';
import { isModifiedClick } from '../../shared/modified-click.js';
import { useTheme } from '../../theme/index.js';
import { DividerBodyProvider } from '../divider/index.js';
import { FooterSlotProvider } from '../space/footer-slot-context.js';
import { depthClass, SurfaceDepthProvider, useSurfaceDepth } from '../surface/index.js';
import { CardHeaderActionProvider } from './header-action-context.js';
import { cardInset, cardPadding, cardRadius, useStyle } from './style.js';

declare const process: { env: { NODE_ENV?: string } };

/** Production build? The literal `process.env.NODE_ENV` stays so bundlers can replace it; where nothing does and `process` is absent it throws, so that counts as not production. */
const isProduction = () => {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
};

let warnedEmptyLinkTitle = false;

/** Internal, for tests: forget that the empty-title warning was already logged. */
export const resetEmptyLinkTitleWarning = () => {
  warnedEmptyLinkTitle = false;
};

/** Development only: a link card with an empty `title` renders no link. Logged once per session. */
const warnEmptyLinkTitle = () => {
  if (isProduction() || warnedEmptyLinkTitle) return;
  warnedEmptyLinkTitle = true;
  console.warn(
    'Card: to or href with an empty title renders no link, so the card cannot be followed. Pass a title; it becomes the link.'
  );
};

type CardBaseProps = {
  /** Body. A collapsible card unmounts it while collapsed, so child state resets on reopen. */
  children?: ReactNode;
  /** On the outer element. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Grey footer bar, children right-aligned; a `Space` placed directly in it grows to the bar's width. Clicks don't bubble to `onClick`. Hidden while a collapsible card is collapsed. */
  footer?: ReactNode;
  /** Right side of the header. Clicks and keys here don't bubble to `onClick` or the collapse toggle, and on a link card it sits above the link's overlay. */
  headerAction?: ReactNode | ReactElement[];
  /** `'large'`: `space.xl` body padding. `'small'`: 1px body padding and a corner 1px over the next step down, for list rows; see [Corners](#corners). */
  size?: 'small' | 'large';
  /** Small faint text after the title. */
  subTitle?: string;
  /** Let a long title wrap onto as many lines as it needs, so all of it shows. Off by default: the title stays on one line and a long one ends in an ellipsis, with the full text as a tooltip when it is a string. */
  wrapTitle?: boolean;
};

/** The click and collapse props a link card cannot take: its title is the `<a>`, stretched over the whole card. */
type CardLinkExclusions = {
  /** Not with `to` or `href`: the stretched link is the card's action. */
  onClick?: never;
  /** Not with `to` or `href`. */
  onClickHeader?: never;
  /** Not with `to` or `href`: a collapse toggle is a button, which cannot hold the link. */
  isCollapsible?: never;
  /** Not with `to` or `href`. */
  defaultCollapsed?: never;
};

/**
 * A card is plain, clickable (`onClick`, `onClickHeader`), collapsible, or a link
 * (`to` or `href`, which need a `title`). See [Link cards](#link-cards).
 */
export type CardProps = CardBaseProps &
  (
    | {
        /** Starts a collapsible card collapsed; pass `false` to start it open. Uncontrolled: there is no `open` prop. */
        defaultCollapsed?: boolean;
        /** Header becomes a `role="button"` toggle (Enter/Space) with a rotating chevron before the title. A header click still bubbles to `onClick`, so both fire. Excluded with `to` and `href`. */
        isCollapsible?: boolean;
        /** Whole-card click; adds a pointer cursor and a `border.hover` border on hover. The card is not focusable: Enter/Space bubbling from any focused child fires it, so keep form fields out of a clickable card. For navigation use `to` instead. */
        onClick?: () => void;
        /** Header click. Ignored when `isCollapsible` (the header toggles instead); its presence renders a header. */
        onClickHeader?: () => void;
        /** Header title. Required with `to` or `href`, where it renders as the link; an empty one renders no link and logs a warning in development. */
        title?: string | ReactNode;
        to?: never;
        href?: never;
        external?: never;
      }
    | (CardLinkExclusions & {
        /** Header title. Required with `to` or `href`, where it renders as the link; an empty one renders no link and logs a warning in development. */
        title: string | ReactNode;
        /** Render the title as a react-router `<Link>` to this path whose overlay covers the card, so a click anywhere follows it. Needs a router above it. Controls inside stay above the overlay and keep their own clicks; Tab reaches the link first. */
        to: string;
        href?: never;
        external?: never;
      })
    | (CardLinkExclusions & {
        /** Header title. Required with `to` or `href`, where it renders as the link; an empty one renders no link and logs a warning in development. */
        title: string | ReactNode;
        /** Render the title as a plain `<a href>` whose overlay covers the card, for a URL outside the app's router. Works without a router. */
        href: string;
        /** With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
        external?: boolean;
        to?: never;
      })
  );

/** The bordered surface each feature on a screen lives in: optional header, padded body, optional footer. */
export const Card = ({
  children,
  className,
  defaultCollapsed = true,
  external = false,
  footer,
  headerAction,
  href,
  isCollapsible = false,
  onClick,
  onClickHeader,
  size = 'large',
  subTitle,
  title,
  to,
  wrapTitle = false,
}: CardProps) => {
  const style = useStyle();
  const theme = useTheme();
  const depth = useSurfaceDepth() ?? 0;
  const [isExpanded, setIsExpanded] = useState<boolean>(!defaultCollapsed);
  const handleToggle = useCallback(() => setIsExpanded((prev) => !prev), []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        if (onClick) {
          onClick();
        }
      }
    },
    [onClick]
  );

  const handleHeaderKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isCollapsible) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleToggle();
      }
    },
    [handleToggle, isCollapsible]
  );

  const visibleChildren = isCollapsible ? (isExpanded ? children : null) : children;

  const linked = to !== undefined || href !== undefined;
  const hoverable = linked || onClick !== undefined;
  const emptyLinkTitle =
    linked && (title === undefined || title === null || title === false || title === '');
  // In an effect, not during render, so a re-render or a discarded render never warns.
  useEffect(() => {
    if (emptyLinkTitle) warnEmptyLinkTitle();
  }, [emptyLinkTitle]);
  // A plain click stops here, so a clickable ancestor does not fire too; a
  // modified one belongs to the browser and is left alone.
  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isModifiedClick(event)) event.stopPropagation();
  };
  const titleContent = !linked ? (
    title
  ) : to !== undefined ? (
    <Link className={style.link} to={to} onClick={onLinkClick}>
      {title}
    </Link>
  ) : (
    <a
      className={style.link}
      href={href}
      onClick={onLinkClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {title}
    </a>
  );

  return (
    <div
      className={cx(style.root, style[`depth${depthClass(depth)}`], style[size], className, {
        [style.clickable]: onClick !== undefined,
        [style.linked]: linked,
        [style.hoverable]: hoverable,
      })}
      {...hoverSurfaceProps(hoverable)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      <SurfaceDepthProvider
        depth={depth + 1}
        cornerRadius={cardRadius(theme, depth, size)}
        cornerInset={cardInset(theme, size)}
      >
        {(title || subTitle || headerAction || onClickHeader || isCollapsible) && (
          <div
            className={cx(style.header, {
              [style.collapsed]: !visibleChildren,
              [style.clickable]: onClickHeader !== undefined || isCollapsible,
            })}
            onClick={isCollapsible ? handleToggle : (onClickHeader ?? undefined)}
            onKeyDown={handleHeaderKeyDown}
            role={isCollapsible ? 'button' : undefined}
            tabIndex={isCollapsible ? 0 : undefined}
            aria-expanded={isCollapsible ? isExpanded : undefined}
          >
            {(title || subTitle) && (
              <div className={style.titleGroup}>
                {title &&
                  (isCollapsible ? (
                    <div className={style.titleWrapper}>
                      <CircleChevronRightIcon
                        className={cx(
                          style.chevron,
                          isExpanded ? style.chevronExpanded : style.chevronCollapsed
                        )}
                      />
                      <div
                        className={cx(style.title, { [style.titleWrap]: wrapTitle })}
                        title={!wrapTitle && typeof title === 'string' ? title : undefined}
                      >
                        {title}
                      </div>
                    </div>
                  ) : (
                    <div
                      className={cx(style.title, { [style.titleWrap]: wrapTitle })}
                      title={!wrapTitle && typeof title === 'string' ? title : undefined}
                    >
                      {titleContent}
                    </div>
                  ))}
                {subTitle && <div className={style.subTitle}>{subTitle}</div>}
              </div>
            )}
            <div className={style.spacer} />
            {headerAction && (
              <div
                className={style.headerAction}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <CardHeaderActionProvider value={true}>{headerAction}</CardHeaderActionProvider>
              </div>
            )}
          </div>
        )}
        {visibleChildren && (
          <div className={cx(style.content, style[size])}>
            <DividerBodyProvider padding={cardPadding(theme, size)} depth={depth + 1}>
              {visibleChildren}
            </DividerBodyProvider>
          </div>
        )}
        {footer && (!isCollapsible || isExpanded) && (
          <div
            className={style.footer}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <FooterSlotProvider value={true}>{footer}</FooterSlotProvider>
          </div>
        )}
      </SurfaceDepthProvider>
    </div>
  );
};
