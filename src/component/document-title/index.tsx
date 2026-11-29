import { createContext, useContext, useMemo, type ReactNode } from 'react';

type DocumentTitleContextValue = {
  appName: string;
  format: (page: string, app: string) => string;
};

const DocumentTitleContext = createContext<DocumentTitleContextValue | null>(null);

const defaultFormat = (page: string, app: string) => `${page} · ${app}`;

export type DocumentTitleProviderProps = {
  /** The app's name: the whole tab title on a `Page` with no `documentTitle`, and the app part of every other. */
  appName: string;
  /**
   * Builds the tab title of a `Page` that has a `documentTitle`, from that title and `appName`.
   * Define it at module level so it does not change on every render.
   */
  format?: (page: string, app: string) => string;
  /** The app, with its `Page`s. */
  children?: ReactNode;
};

/** Gives every `Page` below it one tab-title scheme: "Settings · Bookplate" from `documentTitle="Settings"`. */
export const DocumentTitleProvider = ({
  appName,
  format = defaultFormat,
  children,
}: DocumentTitleProviderProps) => {
  const value = useMemo(() => ({ appName, format }), [appName, format]);
  return <DocumentTitleContext.Provider value={value}>{children}</DocumentTitleContext.Provider>;
};

/**
 * The tab title for a page, or `undefined` when `Page` should leave the tab alone.
 * Internal: used by `Page`, not exported from the barrel.
 */
export const useDocumentTitle = (documentTitle: string | undefined): string | undefined => {
  const context = useContext(DocumentTitleContext);
  if (context === null) return documentTitle;
  if (documentTitle === undefined) return context.appName;
  return context.format(documentTitle, context.appName);
};
