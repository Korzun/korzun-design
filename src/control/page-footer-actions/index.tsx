import { Button } from '../button/index.js';
import { useStyle } from './style.js';

interface FooterActionBase {
  /** Button text; may change between renders (`Save` → `Saving…`) without remounting. */
  label: string;
  /** Greys the button out and blocks clicks. */
  disabled?: boolean;
  /** Spinner; blocks clicks. */
  loading?: boolean;
  /** Red treatment. */
  danger?: boolean;
  /** Renders `type="primary"`; otherwise `type="default"`. */
  emphasis?: boolean;
  /**
   * Which side of the row the button sits on: leading is left, trailing is right.
   * @default 'trailing'
   */
  align?: 'leading' | 'trailing';
}

/**
 * One button in a `PageFooterActions` row: an action (`onClick`, or `submit`) or a link (`to`).
 *
 * @member onClick An action item needs it, even a `submit` item, where it is never called (the form submits; pass `() => {}`). Receives no event. Not called while `disabled` or `loading`. On a link item it is optional and also runs when the link is followed.
 * @member to A router path: renders a link Button (`<a href>`, middle-click and open-in-new-tab work), for a Cancel that navigates. Needs a router above the row. Excludes `submit` and `form`. While `disabled` or `loading` it is an inert link with no `href`.
 * @member submit Renders a native submit button; `onClick` is then ignored. Pair it with `form` when the row sits outside the `<form>`.
 * @member form Id of the `<form>` to submit; needed because the row sits outside the form.
 */
export type FooterAction = FooterActionBase &
  (
    | {
        onClick: () => void;
        to?: never;
        submit?: boolean;
        form?: string;
      }
    | {
        to: string;
        onClick?: () => void;
        submit?: never;
        form?: never;
      }
  );

export interface PageFooterActionsProps {
  /** Items in order within each side: leading items first, then trailing ones. */
  items: FooterAction[];
}

/**
 * Row of page-level buttons below the cards, split into leading and trailing
 * sides. Sits on the page background; don't put it inside a `Card`.
 */
export function PageFooterActions({ items }: PageFooterActionsProps) {
  const styles = useStyle();
  const leading = items.filter((item) => item.align === 'leading');
  const trailing = items.filter((item) => item.align !== 'leading');

  // Key by position within the row, not by label: a label can change across
  // renders (e.g. Save → Saving…) or repeat, and keying on it would remount the
  // button — dropping focus and its loading state.
  const renderButton = (item: FooterAction, key: string) => {
    const common = {
      onClick: item.onClick,
      disabled: item.disabled,
      loading: item.loading,
      danger: item.danger,
      type: item.emphasis ? ('primary' as const) : ('default' as const),
    };
    return item.to !== undefined ? (
      <Button key={key} {...common} to={item.to}>
        {item.label}
      </Button>
    ) : (
      <Button key={key} {...common} submit={item.submit} form={item.form}>
        {item.label}
      </Button>
    );
  };

  return (
    <div className={styles.root}>
      {leading.map((item, i) => renderButton(item, `leading-${i}`))}
      <div className={styles.spacer} />
      {trailing.map((item, i) => renderButton(item, `trailing-${i}`))}
    </div>
  );
}
