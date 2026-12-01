import cx from 'classnames';
import { MouseEvent, ReactNode, Ref } from 'react';
import { Link } from 'react-router';

import { isModifiedClick } from '../../shared/modified-click.js';
import { useStyle } from './style.js';

type TextLinkBaseProps = {
  /** The link text. */
  children: ReactNode;
  /** Extra class on the `<a>`; win specificity with `'&&'` in your sheet, never `!important`. */
  className?: string;
  /** Accessible name when the visible text is not distinguishing on its own ("here", "Read more"). */
  ariaLabel?: string;
  /**
   * Called on a click, and also on a modified click (Ctrl, Cmd, Shift, Alt or a
   * non-primary button), which is otherwise left entirely to the browser. Receives
   * no event. For something the page should do alongside following the link; never
   * navigate from here, use `to`.
   */
  onClick?: () => void;
  /** Ref to the `<a>`, e.g. to `.focus()` it. A plain prop; no `forwardRef`. */
  ref?: Ref<HTMLAnchorElement>;
  /**
   * `'brand'` is the link colour (`brand.active`). `'inherit'` takes the
   * surrounding text colour, for a link in coloured or muted text. Both are
   * underlined at rest in a softened colour, fully on hover.
   * @default 'brand'
   */
  tone?: 'brand' | 'inherit';
};

/** Exactly one of `to` (a route in the app) or `href` (any other URL). */
export type TextLinkProps = TextLinkBaseProps &
  (
    | {
        /** Render a react-router `<Link>` to this path. Needs a router above it. */
        to: string;
        href?: never;
        external?: never;
      }
    | {
        /** Render a plain `<a href>`, for a URL outside the app's router (a file, another site, a `#section`). Works without a router. */
        href: string;
        /** With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
        external?: boolean;
        to?: never;
      }
  );

/**
 * An inline link that inherits the font size, weight and line height of the
 * text around it. Always a real `<a>`, so a right-click or a modified click opens
 * it in a new tab.
 */
export const TextLink = ({
  children,
  className: classNameProp,
  ariaLabel,
  external = false,
  href,
  onClick,
  ref,
  to,
  tone = 'brand',
}: TextLinkProps) => {
  const styles = useStyle();
  const className = cx(styles.root, styles[tone], classNameProp);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // A modified or non-primary click belongs to the browser: leave the event
    // alone. onClick still runs.
    if (!isModifiedClick(event)) event.stopPropagation();
    onClick?.();
  };

  if (to !== undefined) {
    return (
      <Link ref={ref} className={className} aria-label={ariaLabel} to={to} onClick={handleClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      ref={ref}
      className={className}
      aria-label={ariaLabel}
      href={href}
      onClick={handleClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
    </a>
  );
};
