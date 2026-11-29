import { act, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { Button } from '../../control/button/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { Page } from '../page/index.js';
import { StickyBar } from './index.js';

const bar = (open: boolean, props: Partial<Parameters<typeof StickyBar>[0]> = {}) => (
  <StickyBar open={open} status="2 unsaved changes" {...props}>
    <Button>Discard</Button>
    <Button type="primary">Save</Button>
  </StickyBar>
);

const collectCss = (): string =>
  Array.from(document.styleSheets)
    .flatMap((sheet) => Array.from(sheet.cssRules).map((rule) => rule.cssText))
    .join('\n');

describe('StickyBar', () => {
  it('is a region named Actions holding the status and the actions while open', () => {
    renderWithProviders(bar(true));
    const region = screen.getByRole('region', { name: 'Actions' });
    expect(region).toHaveTextContent('2 unsaved changes');
    expect(screen.getByRole('button', { name: 'Save' })).toBeVisible();
    expect(region).toContainElement(screen.getByRole('button', { name: 'Discard' }));
  });

  it('names the region from ariaLabel', () => {
    renderWithProviders(bar(true, { ariaLabel: 'Unsaved changes' }));
    expect(screen.getByRole('region', { name: 'Unsaved changes' })).toBeInTheDocument();
  });

  it('is out of the accessibility tree and the tab order while closed', () => {
    renderWithProviders(bar(false));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    expect(screen.getByText('2 unsaved changes').closest('[inert]')).not.toBeNull();
  });

  it('returns when reopened', () => {
    const { rerender } = renderWithProviders(bar(false));
    rerender(bar(true));
    expect(screen.getByRole('button', { name: 'Save' })).toBeVisible();
  });

  it('slides with the medium transition, and not under reduced motion', () => {
    renderWithProviders(bar(true));
    const css = collectCss();
    expect(css).toContain('transform 0.2s ease-in');
    expect(css).toMatch(/prefers-reduced-motion: reduce[^}]*\{[^}]*transition: none/);
  });

  it('works outside a Page', () => {
    renderWithProviders(bar(true));
    expect(screen.getByRole('region', { name: 'Actions' })).toBeInTheDocument();
  });

  it('merges className last on the root', () => {
    renderWithProviders(bar(true, { className: 'mine' }));
    expect(screen.getByRole('region', { name: 'Actions' }).className).toMatch(/mine$/);
  });

  describe('inside a Page', () => {
    it('reserves space under the content only while open', () => {
      const { rerender } = renderWithProviders(<Page>{bar(true)}</Page>);
      expect(screen.getByRole('main').className).toMatch(/stickyBarOpen/);
      rerender(<Page>{bar(false)}</Page>);
      expect(screen.getByRole('main').className).not.toMatch(/stickyBarOpen/);
    });

    it('reserves nothing when it is never opened', () => {
      renderWithProviders(<Page>{bar(false)}</Page>);
      expect(screen.getByRole('main').className).not.toMatch(/stickyBarOpen/);
    });

    it('stops reserving when it unmounts', () => {
      const { rerender } = renderWithProviders(<Page>{bar(true)}</Page>);
      rerender(<Page>content</Page>);
      expect(screen.getByRole('main').className).not.toMatch(/stickyBarOpen/);
    });

    it('lifts above NavMobile with bottomNav, and only then', () => {
      const { unmount } = renderWithProviders(<Page bottomNav>{bar(true)}</Page>);
      expect(screen.getByRole('region').className).toMatch(/aboveNav/);
      unmount();
      renderWithProviders(<Page>{bar(true)}</Page>);
      expect(screen.getByRole('region').className).not.toMatch(/aboveNav/);
    });

    it('follows the page width', () => {
      const { unmount } = renderWithProviders(<Page width="wide">{bar(true)}</Page>);
      expect(screen.getByRole('region').className).toMatch(/wide/);
      unmount();
      renderWithProviders(<Page width="full">{bar(true)}</Page>);
      expect(screen.getByRole('region').className).toMatch(/full/);
    });

    it('takes its height from the bar through a measured variable', () => {
      renderWithProviders(<Page>{bar(true)}</Page>);
      expect(screen.getByRole('main').style.getPropertyValue('--sticky-bar-height')).toBe('0px');
    });
  });

  describe('radius follows surface depth', () => {
    it('gives its Buttons the card-depth corner (8px) inside a Page', () => {
      renderWithProviders(<Page>{bar(true)}</Page>);
      expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).borderRadius).toBe(
        '8px'
      );
    });

    it('draws its own box at the surrounding depth (16px on a Page)', () => {
      renderWithProviders(<Page>{bar(true)}</Page>);
      const box = screen.getByRole('region').firstElementChild as HTMLElement;
      expect(getComputedStyle(box).borderRadius).toBe('16px');
    });

    it('gives its Buttons the card-depth corner outside a Page too', () => {
      renderWithProviders(bar(true));
      expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).borderRadius).toBe(
        '8px'
      );
    });
  });

  it('does not move focus when it opens', () => {
    const { rerender } = renderWithProviders(
      <>
        <input aria-label="Name" />
        {bar(false)}
      </>
    );
    act(() => screen.getByRole('textbox').focus());
    rerender(
      <>
        <input aria-label="Name" />
        {bar(true)}
      </>
    );
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});

describe('StickyBar prop parity', () => {
  it('forwards ref to the bar', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(bar(true, { ref }));
    expect(ref.current).toBe(screen.getByRole('region', { name: 'Actions' }));
  });
});
