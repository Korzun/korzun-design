import cx from 'classnames';
import { PropsWithChildren, useCallback, useEffect, useMemo, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';

import { BackButton } from '../../control/back-button/index.js';
import { Button } from '../../control/button/index.js';
import { PageActionsBar } from '../../control/page-actions-bar/index.js';
import { PageActionsMenu, type PageActionItem } from '../../control/page-actions-menu/index.js';
import { PageFooterActions, type FooterAction } from '../../control/page-footer-actions/index.js';
import { type IconProps } from '../../icon/index.js';
import { ChevronRightIcon } from '../../icon/outline/index.js';
import { useDocumentTitle } from '../document-title/index.js';
import { PageColumnProvider } from '../space/page-column-context.js';
import { SurfaceDepthProvider } from '../surface/index.js';
import { StickyBarProvider } from './sticky-bar-context.js';
import { useStyle, PageType, PageTypeValue, PageWidthValue } from './style.js';

export type { PageTypeValue, PageWidthValue };

export type PageProps = PropsWithChildren<{
  /** The screen's content, usually one `Card` per feature. Direct children get the column gap. */
  children?: React.ReactNode;
  /**
   * `'minimal'` drops all layout styles (no width, margin, padding or gap) and the header row,
   * for a screen with no chrome such as a sign-in. `'form'` is a centred form column (the
   * `layout.formWidth` token) in the middle of the viewport, with `header` above the children
   * (a logo) and no actions bar or back button: `headerActions`, `back` and `footerActions`
   * are ignored. See [Form](#form).
   * @default 'default'
   */
  type?: PageTypeValue;
  /**
   * Route path for the back control, which shows at every width. On desktop it is a `Button`
   * link, the same size and variant as the actions bar's, with a left chevron and `backLabel`,
   * leading the header row; on mobile it is the round `BackButton` in the sticky row at the top,
   * beside the actions menu. Both navigate to the path with `state: { restoreScroll: true }` (a
   * new history entry); needs a react-router router above the page. Ignored on `form`;
   * `minimal` has no header row, so there it shows on mobile only.
   */
  back?: string;
  /**
   * Names where `back` goes ("Library", a series name). On desktop it is the button's visible
   * label, and the accessible name at every width is "Back to {backLabel}". Unset, the desktop
   * label and the accessible name are both "Back". Ignored without `back`.
   */
  backLabel?: string;
  /**
   * Page-level actions (type from `@korzun/design/control`). On desktop `primary` items are
   * buttons and the rest sit in a "More…" menu; on mobile all of them sit in a floating menu next
   * to the back button.
   */
  headerActions?: PageActionItem[];
  /**
   * Label of the desktop overflow trigger, e.g. "Actions" when every action lives in the menu.
   * @default 'More…'
   */
  actionsLabel?: string;
  /**
   * Content for the header row, leading the desktop actions bar in the same row; ignored on
   * `minimal`. On `form` it sits above the children. See [Header slot](#header-slot).
   */
  header?: React.ReactNode;
  /**
   * Buttons in a row after the children (type from `@korzun/design/control`), rendered as a
   * `PageFooterActions` row. Not sticky.
   */
  footerActions?: FooterAction[];
  /**
   * The width limit of the content column: `'wide'` suits tables and dashboards, `'full'` has no
   * limit. Ignored on `minimal`.
   * @default 'default'
   */
  width?: PageWidthValue;
  /**
   * Sets `document.title` when given. Under a [DocumentTitleProvider](./document-title.md) it is
   * the page part of the app's title scheme, and a page without it shows the app name. The title is
   * not restored on unmount. An empty string counts as not given.
   */
  documentTitle?: string;
  /** Mobile only: reserves space under the content for a floating `NavMobile`. */
  bottomNav?: boolean;
}>;

// Longer than the transition, so a lost transitionend still ends the easing.
const EASING_MS = 500;

// ChevronRightIcon points right; the back button's points left, as BackButton's does.
// A component, not an element, because Button's `prefix` takes one.
const BackChevronIcon = ({ className, ...props }: IconProps) => {
  const styles = useStyle();
  return <ChevronRightIcon {...props} className={cx(className, styles.backChevron)} />;
};

/** The `<main>` of every screen: a centred column of Cards, plus back button, header and footer actions. */
export const Page = ({
  children,
  type = PageType.default as PageTypeValue,
  width = 'default',
  back,
  backLabel,
  headerActions,
  actionsLabel,
  header,
  footerActions,
  documentTitle,
  bottomNav = false,
}: PageProps) => {
  const styles = useStyle();

  const title = useDocumentTitle(documentTitle);
  useEffect(() => {
    if (title !== undefined) document.title = title;
  }, [title]);

  // The height an open `StickyBar` inside reports, or null with none open.
  const [stickyBarHeights, setStickyBarHeights] = useState<ReadonlyMap<string, number>>(new Map());
  const reserve = useCallback((id: string, height: number | null) => {
    setStickyBarHeights((previous) => {
      if ((previous.get(id) ?? null) === height) return previous;
      const next = new Map(previous);
      if (height === null) next.delete(id);
      else next.set(id, height);
      return next;
    });
  }, []);
  // The largest open bar, so closing one never drops another's reservation.
  const stickyBarHeight =
    stickyBarHeights.size === 0 ? null : Math.max(...stickyBarHeights.values());
  // Easing is on while a bar opens or closes, set in the same render as the padding change
  // (adjusting state during render) so the transition is in place when the padding moves.
  const barOpen = stickyBarHeight !== null;
  const [wasBarOpen, setWasBarOpen] = useState(false);
  const [easing, setEasing] = useState(false);
  if (barOpen !== wasBarOpen) {
    setWasBarOpen(barOpen);
    setEasing(true);
  }
  // No transitionend arrives under reduced motion or when the padding did not change.
  useEffect(() => {
    if (!easing) return;
    const timer = setTimeout(() => setEasing(false), EASING_MS);
    return () => clearTimeout(timer);
  }, [easing, barOpen]);
  const stickyBar = useMemo(() => ({ width, bottomNav, reserve }), [width, bottomNav, reserve]);

  const isForm = type === PageType.form;
  const hasHeaderActions = !isForm && headerActions !== undefined && headerActions.length > 0;
  const hasControls = (!isForm && back !== undefined) || hasHeaderActions;
  const backAriaLabel = backLabel ? `Back to ${backLabel}` : 'Back';

  return (
    <Fragment>
      <main
        className={cx(styles[type], {
          [styles.wide]: type === PageType.default && width === 'wide',
          [styles.full]: type === PageType.default && width === 'full',
          [styles.bottomNav]: bottomNav,
          [styles.stickyBarEasing]: easing,
          [styles.stickyBarOpen]: stickyBarHeight !== null,
        })}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === 'padding-bottom') {
            setEasing(false);
          }
        }}
        style={
          stickyBarHeight === null
            ? undefined
            : ({ '--sticky-bar-height': `${stickyBarHeight}px` } as React.CSSProperties)
        }
      >
        <StickyBarProvider value={stickyBar}>
          <SurfaceDepthProvider depth={0}>
            {hasControls && (
              <div className={styles.controlsRow}>
                {!isForm && back !== undefined && (
                  <BackButton to={back} ariaLabel={backAriaLabel} />
                )}
                {hasHeaderActions && <PageActionsMenu items={headerActions} />}
              </div>
            )}
            {/* Rendered for every default page, EMPTY INCLUDED — holding the row
              open is what keeps pages with and without actions starting their
              content at the same height. A minimal page (login, loading, the
              forced password change) has no nav, no actions and nothing to line
              up with, so it gets no row. */}
            {type === PageType.default && (
              <header className={styles.headerRow}>
                {/* The desktop copy, a labelled Button like the actions bar's; the
                  mobile one is the glass circle in the controls row above. Each is
                  display: none at the other width, so only one is ever in the
                  accessibility tree. A real link, so a modified click opens the
                  destination in a new tab. */}
                {back !== undefined && (
                  <Button
                    to={back}
                    state={{ restoreScroll: true }}
                    prefix={BackChevronIcon}
                    ariaLabel={backLabel ? backAriaLabel : undefined}
                    className={styles.headerBack}
                  >
                    {backLabel || 'Back'}
                  </Button>
                )}
                {header}
                {hasHeaderActions && (
                  <PageActionsBar items={headerActions} actionsLabel={actionsLabel} />
                )}
              </header>
            )}
            {isForm ? (
              <div className={styles.formColumn}>
                {header}
                <div className={styles.formBody}>
                  <PageColumnProvider value="form">{children}</PageColumnProvider>
                </div>
              </div>
            ) : (
              <Fragment>
                <PageColumnProvider value={type === PageType.default ? 'default' : null}>
                  {children}
                </PageColumnProvider>
                {footerActions !== undefined && footerActions.length > 0 && (
                  <PageFooterActions items={footerActions} />
                )}
              </Fragment>
            )}
          </SurfaceDepthProvider>
        </StickyBarProvider>
      </main>
    </Fragment>
  );
};
