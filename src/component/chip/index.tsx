import cx from 'classnames';
import type { AriaAttributes, MouseEvent } from 'react';
import { isValidElement, useEffect, useRef } from 'react';
import { Link } from 'react-router';

import { XIcon } from '../../icon/outline/index.js';
import { isModifiedClick } from '../../shared/modified-click.js';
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

/** What the children are, for the warning: `<b>`, `<Icon>`, "a list of nodes" or their type. */
const describeChildren = (children: React.ReactNode): string => {
  if (isValidElement(children)) {
    const type = children.type;
    if (typeof type === 'string') return `<${type}>`;
    return `<${(type as { displayName?: string; name?: string }).displayName ?? (type as { name?: string }).name ?? 'component'}>`;
  }
  return Array.isArray(children) ? 'a list of nodes' : typeof children;
};

const warned = new Set<string>();

/** Internal, for tests: forget which warnings were already logged. */
export const resetRemoveLabelWarnings = () => warned.clear();

/** Development only: a remove button on a chip with non-text children has no name unless `removeLabel` gives it one. Logged once per kind of children per session, naming them. */
const warnMissingRemoveLabel = (children: React.ReactNode) => {
  if (isProduction()) {
    return;
  }
  const message = `Chip: onRemove on a chip whose children (${describeChildren(children)}) are not a string needs removeLabel, or the remove button has no accessible name.`;
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
};

interface ChipBaseProps extends AriaAttributes {
  /** Any `data-*` attribute, passed to the root element. */
  [key: `data-${string}`]: string | number | boolean | undefined;
  /** The label: any content, such as text, a `Space` or an icon. The chip stays one line tall with the × beside it. See [What a chip can hold](#what-a-chip-can-hold). */
  children: React.ReactNode;
  /** Adds a small × button after the label that calls this when pressed (click, Enter or Space). It does not trigger `onClick` or follow the link. The button is named by `removeLabel`. Leave it off for a read-only chip, as `ChipsInput` does while disabled. */
  onRemove?: () => void;
  /** The remove button's accessible name. Defaults to `Remove <label>` when the children are a string; set it for any other children, or in a language other than English. In development a missing one logs a console warning naming the children, once per kind of children. */
  removeLabel?: string;
  /** `sm` is compact (tight line height) and fits inside a normal text line, so rows keep the same height with or without chips. `xs` is a tag: the smallest size, bold uppercase caps with a transparent border, for a kind or status label that leads a row (an option in a Combobox, say). */
  size?: 'xs' | 'sm' | 'md';
  /** Colour, from the theme's `color.chip` tokens. Status tones report a state; label tones name a kind of thing. `stage` is the label tone for where an item is in a workflow the user moves it through (draft, in review, published); `status` is its deprecated alias, same colours, removed in 1.0. See [Choosing a tone](#choosing-a-tone). */
  tone?: ChipTone;
}

/**
 * At most one of `onClick` (a button), `to` (a route in the app) or `href` (any
 * other URL). A link chip is an `<a>` with the clickable look.
 */
export type ChipProps = ChipBaseProps &
  (
    | {
        /** Makes it a button: `role="button"`, focusable, pointer cursor, Enter/Space activate it, and hover deepens the tone. Receives no event. Excluded with `to` and `href`. */
        onClick?: () => void;
        to?: never;
        href?: never;
        external?: never;
      }
    | {
        /** Render a react-router `<Link>` to this path with the clickable look. Needs a router above it. A modified click (Ctrl, Cmd, Shift, Alt or a non-primary button) is left to the browser. */
        to: string;
        href?: never;
        external?: never;
        onClick?: never;
      }
    | {
        /** Render a plain `<a href>` with the clickable look, for a URL outside the app's router (a file, another site). Works without a router. */
        href: string;
        /** With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
        external?: boolean;
        to?: never;
        onClick?: never;
      }
  );

/** A small coloured chip for a category, status, or value. Optionally clickable, or a link. */
export const Chip = ({
  children,
  external = false,
  href,
  onClick,
  onRemove,
  removeLabel,
  size = 'md',
  to,
  tone = 'subject',
  ...rest
}: ChipProps) => {
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const removable = onRemove !== undefined;
  const removeName =
    removeLabel ?? (typeof children === 'string' ? `Remove ${children}` : undefined);
  const missingName = removable && removeName === undefined;
  // In an effect, not during render, so a re-render or a discarded render never warns.
  // `children` is a fresh element on most renders, so it is read through a ref and the
  // effect depends on `missingName` alone: it runs when the chip becomes unnamed, not each render.
  const childrenRef = useRef(children);
  useEffect(() => {
    childrenRef.current = children;
  });
  useEffect(() => {
    if (missingName) {
      warnMissingRemoveLabel(childrenRef.current);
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
  const linked = to !== undefined || href !== undefined;
  const clickable = onClick !== undefined || linked;
  const className = cx(
    style.root,
    style[`tone-${tone}`],
    size === 'sm' && style.sm,
    size === 'xs' && style.xs,
    clickable && !removable && style.clickable,
    size !== 'xs' && depthKey && style[depthKey]
  );
  // A plain click stops here, so a clickable Card or CardRow around the chip does
  // not fire too; a modified one belongs to the browser and is left alone.
  const onLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isModifiedClick(event)) event.stopPropagation();
  };
  const link = (linkProps: React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    to !== undefined ? (
      <Link {...linkProps} to={to} onClick={onLinkClick}>
        {children}
      </Link>
    ) : (
      <a
        {...linkProps}
        href={href}
        onClick={onLinkClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  if (!removable) {
    if (linked) return link({ ...rest, className: cx(className, style.link) });
    return (
      <span {...rest} className={className} {...buttonProps}>
        {children}
      </span>
    );
  }
  // The chip is a plain wrapper; the label (a button when clickable, an <a> when
  // a link) and the × are siblings, so no interactive control sits inside another.
  return (
    <span {...rest} className={cx(className, style.removable)}>
      {linked ? (
        link({ className: cx(style.clickable, style.label, style.link) })
      ) : (
        <span className={cx(clickable && style.clickable, style.label)} {...buttonProps}>
          {children}
        </span>
      )}
      <button type="button" className={style.remove} aria-label={removeName} onClick={onRemove}>
        <XIcon />
      </button>
    </span>
  );
};
