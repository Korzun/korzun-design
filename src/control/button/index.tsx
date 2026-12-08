import cx from 'classnames';
import { ComponentType, ReactNode, Ref, useCallback } from 'react';
import { useFormStatus } from 'react-dom';
import { Link } from 'react-router';

import { depthClass, useSurfaceDepth } from '../../component/surface/index.js';
import { IconProps, SpinnerIcon } from '../../icon/index.js';
import { isModifiedClick } from '../../shared/modified-click.js';
import { ButtonType, ButtonTypeValue, ButtonRadius, ButtonRadiusValue, useStyle } from './style.js';

type ButtonBaseProps = React.PropsWithChildren<{
  /** The label. */
  children?: ReactNode;
  /**
   * Accessible name when the visible children are not distinguishing enough
   * on their own — several "Remove" buttons in a list, each belonging to a
   * different row.
   */
  ariaLabel?: string;
  /** For a disclosure button: whether the element it controls is expanded. */
  ariaExpanded?: boolean;
  /** For a disclosure button: the id of the element it controls. */
  ariaControls?: string;
  /** Ids of the elements that describe the button (a hint, an error message), space-separated, as `aria-describedby`. Rendered in every mode. */
  ariaDescribedBy?: string;
  /** For a toggle button: whether it is on. Unset, the button is not a toggle and exposes no pressed state. */
  ariaPressed?: boolean;
  /** Announces that the button opens a popup of this kind (`'menu'` for a menu trigger). Rendered in both modes. */
  ariaHasPopup?: 'menu' | 'listbox' | 'dialog' | boolean;
  /** Extra class; win specificity with `'&&'` in your sheet, never `!important`. */
  className?: string;
  /** Red treatment for destructive actions, on `default` or `primary`. */
  danger?: boolean;
  /**
   * Marks a button that reports a state, as `danger` marks a destructive one:
   * on `default`, `text.warning` text and a `color.warning` border on the usual fill;
   * on `primary`, a solid `color.warning` fill with `text.onWarning`. For a
   * button that reports a state the user should know about and opens more on
   * it, such as "Revoked". Not for an action; with `danger`, `danger` wins.
   */
  warning?: boolean;
  /** Greys the button out and blocks activation. It stays `aria-disabled` and leaves the tab order (`tabIndex` `-1`) rather than natively disabled, so a focused button keeps focus; see the disabled guide. */
  disabled?: boolean;
  /** Id of the `<form>` to submit, for a `submit` button outside its form (e.g. in a `Card` footer). */
  form?: string;
  /** Shows a spinner in place of the icons and blocks clicks. */
  loading?: boolean;
  /**
   * Click and Enter/Space handler. **Ignored when `submit` is set**; the form
   * submits instead. Receives no event. Not called while `disabled` or `loading`.
   */
  onClick?: () => void;
  /** Icon component shown before the label (`prefix={SearchIcon}`), not an element. */
  prefix?: ComponentType<IconProps>;
  /**
   * Unset, it follows surface depth: 16px on a page or outside any surface,
   * 8px in a Card or Modal, 4px in a Popover or nested Card. Set, it names the
   * surface the button sits on, which sets its corner radius. Pass it only to
   * override; see [corners](../corners.md).
   */
  radius?: ButtonRadiusValue;
  /** Ref to the root element (the `<button>` in action and submit modes, or the `<a>` of a link), e.g. to `.focus()` it. A plain prop; no `forwardRef`. */
  ref?: Ref<HTMLElement>;
  /** Icon component shown after the label (`suffix={ChevronRightIcon}`), not an element. */
  suffix?: ComponentType<IconProps>;
  /**
   * In action mode the button gets `tabIndex={0}` by default; an explicit value
   * wins, except it is forced to `-1` while `disabled` or `loading`. Submit
   * and link modes pass it through to the native element, which is focusable
   * anyway (a disabled or loading link gets `-1`).
   * @default 0
   */
  tabIndex?: number;
  /** Native tooltip; passed through. */
  title?: string;
  /**
   * **Visual variant**, not the HTML `type`. Use `submit` for a submit button.
   * @default 'default'
   */
  type?: ButtonTypeValue;
}>;

/**
 * Three forms: an action (the default, or `submit`), a router link (`to`) or
 * a plain anchor (`href`, with `external`). `to`, `href` and `submit` exclude
 * each other.
 */
export type ButtonProps = ButtonBaseProps &
  (
    | {
        /**
         * Render a native `<button type="submit">`. Also shows the spinner while the
         * enclosing form action is pending (`useFormStatus`). `onClick` is then ignored.
         */
        submit?: boolean;
        to?: never;
        state?: never;
        href?: never;
        external?: never;
      }
    | {
        /**
         * Render a react-router `<Link>` to this path, looking like a button. Needs a
         * router above it. `onClick` still runs on click, and also on a modified click (Ctrl, Cmd, Shift, Alt or a non-primary button), which is otherwise left entirely to the browser, as with react-router's `Link`. While `disabled` or
         * `loading` it renders an `<a>` with no `href` and `aria-disabled`.
         */
        to: string;
        /**
         * With `to`: router state for the destination, passed to react-router's `Link` and read
         * there with `useLocation().state` (`{ restoreScroll: true }` from a back link). It is
         * still a real `<a href>`, so a modified click opens the path in a new tab, without state.
         */
        state?: unknown;
        href?: never;
        submit?: never;
        external?: never;
        form?: never;
      }
    | {
        /**
         * Render a plain `<a href>` looking like a button, for a URL outside the app's
         * router (a file, another site). Works without a router.
         */
        href: string;
        /** With `href`: open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
        external?: boolean;
        to?: never;
        state?: never;
        submit?: never;
        form?: never;
      }
  );

// Depth 0 sits on the page, 1 in a card or dialog, 2 and deeper inside a popover or nested card.
const radiusByDepth = [
  ButtonRadius.Background,
  ButtonRadius.Card,
  ButtonRadius.Inset,
] as ButtonRadiusValue[];

/**
 * Clickable action with a visual variant, optional icons, and a loading state.
 * Renders a native `<button type="button">`, a `<button type="submit">` when `submit`
 * is set, or a link (`<Link>` for `to`, `<a>` for `href`) styled as a button.
 */
export const Button = ({
  ariaLabel,
  ariaExpanded,
  ariaControls,
  ariaDescribedBy,
  ariaHasPopup,
  ariaPressed,
  children,
  className: classNameProp,
  danger = false,
  disabled = false,
  external = false,
  form,
  href,
  loading = false,
  onClick = () => {},
  prefix: Prefix,
  radius: radiusProp,
  ref,
  state,
  submit = false,
  suffix: Suffix,
  tabIndex,
  title,
  to,
  type = ButtonType.Default as ButtonTypeValue,
  warning = false,
}: ButtonProps) => {
  const styles = useStyle();
  // An explicit `radius` wins; otherwise the radius follows the surface depth.
  const depth = useSurfaceDepth() ?? 0;
  const radius = radiusProp ?? radiusByDepth[depthClass(depth)];
  // Safe to call unconditionally: outside a <form> action, useFormStatus
  // returns a default { pending: false }. Only consulted in submit mode.
  const { pending } = useFormStatus();
  const busy = loading || (submit && pending);

  const className = cx(
    styles.root,
    styles[type],
    styles[radius],
    { [styles.danger]: danger },
    { [styles.warning]: warning && !danger },
    { [styles.loading]: busy },
    { [styles.disabled]: disabled },
    classNameProp
  );

  // `lead` and `trail` mark an icon that has a label beside it, so a `link`
  // (inline, with no flex gap) can space it from the label.
  const labelled = children != null && children !== false && children !== '';
  const lead = labelled && styles.lead;
  const loadingIcon = busy ? <SpinnerIcon className={cx(styles.spinner, lead)} /> : null;
  const prefixIcon = !busy && Prefix ? <Prefix className={cx(styles.buttonIcon, lead)} /> : null;
  const suffixIcon =
    !busy && Suffix ? <Suffix className={cx(styles.buttonIcon, labelled && styles.trail)} /> : null;

  // Hoisted above the `if (submit)` branch (rather than left after the early
  // return, as in the naive version) so hook order never depends on the
  // `submit` branch taken during a given render. Both hooks are cheap and
  // simply unused in submit mode.
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      if (disabled || busy) {
        event.preventDefault();
        return;
      }
      event.stopPropagation();
      onClick();
    },
    [busy, disabled, onClick]
  );

  // A native button activates itself: Enter clicks on keydown, Space on keyup.
  // Two things are kept by hand. Enter and Space stop here, so a clickable
  // Card or CardRow around the button (both listen for them on keydown) does
  // not fire too. Enter is preventDefaulted, so focus that onClick moves (a
  // menu's first item) gets no stray activation; that also cancels the native
  // click, so onClick is called here instead. Space is left to the browser,
  // whose click on keyup reaches handleClick: one onClick per press either way.
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      if (disabled || busy) {
        // No native click while inert; the key still bubbles, as it always has.
        event.preventDefault();
        return;
      }
      event.stopPropagation();
      if (event.key === 'Enter') {
        event.preventDefault();
        onClick();
      }
    },
    [busy, disabled, onClick]
  );

  if (to !== undefined || href !== undefined) {
    const inert = disabled || busy;
    const content = (
      <>
        {loadingIcon}
        {prefixIcon}
        {children}
        {suffixIcon}
      </>
    );
    // A native link keeps its own keyboard behaviour (Enter follows it, Space
    // does nothing), so no key handler here. Inert, it is an <a> with no href:
    // nothing to follow, and no router needed.
    const common = {
      'aria-label': ariaLabel,
      'aria-expanded': ariaExpanded,
      'aria-controls': ariaControls,
      'aria-describedby': ariaDescribedBy,
      'aria-haspopup': ariaHasPopup,
      'aria-pressed': ariaPressed,
      ref: ref as Ref<HTMLAnchorElement>,
      className,
      title,
    };
    if (inert) {
      return (
        <a
          {...common}
          role="link"
          aria-disabled="true"
          tabIndex={-1}
          onClick={(e) => e.preventDefault()}
        >
          {content}
        </a>
      );
    }
    const onLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
      // A modified or non-primary click (open in a new tab or window, download)
      // belongs to the browser: leave the event alone, as react-router's Link
      // does. onClick still runs.
      if (!isModifiedClick(event)) event.stopPropagation();
      onClick();
    };
    if (to !== undefined) {
      return (
        <Link {...common} to={to} state={state} tabIndex={tabIndex} onClick={onLinkClick}>
          {content}
        </Link>
      );
    }
    return (
      <a
        {...common}
        href={href}
        tabIndex={tabIndex}
        onClick={onLinkClick}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    );
  }

  if (submit) {
    return (
      <button
        type="submit"
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        aria-describedby={ariaDescribedBy}
        aria-haspopup={ariaHasPopup}
        aria-pressed={ariaPressed}
        ref={ref as Ref<HTMLButtonElement>}
        form={form}
        className={className}
        aria-disabled={disabled || busy || undefined}
        title={title}
        tabIndex={disabled || busy ? -1 : tabIndex}
        // Not natively disabled, so a focused submit keeps focus while it turns
        // disabled or loading (see docs/disabled.md). Blocking the click also
        // blocks Enter in a field, which the browser routes through it.
        onClick={(event) => {
          if (disabled || busy) event.preventDefault();
        }}
      >
        {loadingIcon}
        {prefixIcon}
        {children}
        {suffixIcon}
      </button>
    );
  }

  const nonInteractive = disabled || busy;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-describedby={ariaDescribedBy}
      aria-haspopup={ariaHasPopup}
      aria-pressed={ariaPressed}
      ref={ref as Ref<HTMLButtonElement>}
      // Not natively disabled, so a focused button keeps focus while it turns
      // disabled or loading (see docs/disabled.md); handleClick blocks it.
      aria-disabled={nonInteractive || undefined}
      tabIndex={nonInteractive ? -1 : (tabIndex ?? 0)}
      className={className}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      title={title}
    >
      {loadingIcon}
      {prefixIcon}
      {children}
      {suffixIcon}
    </button>
  );
};

export type { ButtonTypeValue, ButtonRadiusValue };
