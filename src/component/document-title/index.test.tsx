import { afterEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { Page } from '../page/index.js';
import { DocumentTitleProvider } from './index.js';

describe('DocumentTitleProvider', () => {
  afterEach(() => {
    document.title = '';
  });

  it('joins the page title and the app name', () => {
    renderWithProviders(
      <DocumentTitleProvider appName="Bookplate">
        <Page documentTitle="Settings">content</Page>
      </DocumentTitleProvider>
    );
    expect(document.title).toBe('Settings · Bookplate');
  });

  it('uses the app name alone for a page with no title', () => {
    renderWithProviders(
      <DocumentTitleProvider appName="Bookplate">
        <Page>content</Page>
      </DocumentTitleProvider>
    );
    expect(document.title).toBe('Bookplate');
  });

  it('uses a custom format', () => {
    renderWithProviders(
      <DocumentTitleProvider appName="Bookplate" format={(p, a) => `${a}: ${p}`}>
        <Page documentTitle="Settings">content</Page>
      </DocumentTitleProvider>
    );
    expect(document.title).toBe('Bookplate: Settings');
  });

  it('follows a changing page title', () => {
    const ui = (title: string) => (
      <DocumentTitleProvider appName="Bookplate">
        <Page documentTitle={title}>content</Page>
      </DocumentTitleProvider>
    );
    const { rerender } = renderWithProviders(ui('Library'));
    expect(document.title).toBe('Library · Bookplate');
    rerender(ui('Settings'));
    expect(document.title).toBe('Settings · Bookplate');
  });

  it('treats an empty documentTitle as unset', () => {
    renderWithProviders(
      <DocumentTitleProvider appName="Bookplate">
        <Page documentTitle="">content</Page>
      </DocumentTitleProvider>
    );
    expect(document.title).toBe('Bookplate');
  });

  it('leaves the tab alone for an empty documentTitle without a provider', () => {
    document.title = 'before';
    renderWithProviders(<Page documentTitle="">content</Page>);
    expect(document.title).toBe('before');
  });

  it('follows a changing appName', () => {
    const ui = (appName: string) => (
      <DocumentTitleProvider appName={appName}>
        <Page documentTitle="Settings">content</Page>
      </DocumentTitleProvider>
    );
    const { rerender } = renderWithProviders(ui('Bookplate'));
    expect(document.title).toBe('Settings · Bookplate');
    rerender(ui('Shelf'));
    expect(document.title).toBe('Settings · Shelf');
  });

  it('falls back to the app name when documentTitle goes from a string to undefined', () => {
    const ui = (title?: string) => (
      <DocumentTitleProvider appName="Bookplate">
        <Page documentTitle={title}>content</Page>
      </DocumentTitleProvider>
    );
    const { rerender } = renderWithProviders(ui('Settings'));
    expect(document.title).toBe('Settings · Bookplate');
    rerender(ui(undefined));
    expect(document.title).toBe('Bookplate');
  });

  it('sets the bare title without a provider', () => {
    renderWithProviders(<Page documentTitle="X">content</Page>);
    expect(document.title).toBe('X');
  });

  it('leaves document.title alone without a provider or a title', () => {
    document.title = 'before';
    renderWithProviders(<Page>content</Page>);
    expect(document.title).toBe('before');
  });
});
