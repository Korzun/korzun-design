import { act, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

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

  describe('measuring', () => {
    // jsdom has no layout: give each bar the height its aria-label names (`h40`, `h80`).
    const heights = () =>
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
        this: HTMLElement
      ) {
        return Number(/h(\d+)/.exec(this.getAttribute('aria-label') ?? '')?.[1] ?? 0);
      });
    const reserved = () => screen.getByRole('main').style.getPropertyValue('--sticky-bar-height');
    const two = (small: boolean, large: boolean) => (
      <Page>
        {bar(small, { ariaLabel: 'h40' })}
        {bar(large, { ariaLabel: 'h80' })}
      </Page>
    );

    afterEach(() => {
      vi.restoreAllMocks();
      vi.unstubAllGlobals();
    });

    it('reserves the measured height of the bar', () => {
      heights();
      renderWithProviders(<Page>{bar(true, { ariaLabel: 'h56' })}</Page>);
      expect(reserved()).toBe('56px');
    });

    it('reserves the largest height among open bars, and closing one never drops another', () => {
      heights();
      const { rerender } = renderWithProviders(two(true, true));
      expect(reserved()).toBe('80px');
      rerender(two(true, false));
      expect(reserved()).toBe('40px');
      rerender(two(true, true));
      expect(reserved()).toBe('80px');
      rerender(two(false, true));
      expect(reserved()).toBe('80px');
      rerender(two(false, false));
      expect(reserved()).toBe('');
    });

    it('follows the bar when its content wraps (ResizeObserver)', () => {
      let height = 40;
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => height);
      const callbacks: Array<() => void> = [];
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(cb: () => void) {
            callbacks.push(cb);
          }
          observe() {}
          disconnect() {}
        }
      );
      renderWithProviders(<Page>{bar(true)}</Page>);
      expect(reserved()).toBe('40px');
      height = 96;
      act(() => callbacks.forEach((cb) => cb()));
      expect(reserved()).toBe('96px');
    });

    it('transitions the reserved padding with the slide, and not under reduced motion', () => {
      renderWithProviders(<Page>{bar(true)}</Page>);
      const css = collectCss();
      expect(css).toMatch(/padding-bottom 0\.2s ease-in/);
      expect(css).toMatch(
        /prefers-reduced-motion: reduce\)\s*\{\s*\.[^{]*stickyBarEasing[^{]*\{[^}]*transition: none/
      );
    });

    it('eases the padding only while a bar opens or closes, never at rest', () => {
      // So crossing the mobile breakpoint, which changes the page's padding, never animates.
      const { rerender } = renderWithProviders(<Page>{bar(false)}</Page>);
      const main = () => screen.getByRole('main');
      expect(main().className).not.toMatch(/stickyBarEasing/);
      rerender(<Page>{bar(true)}</Page>);
      expect(main().className).toMatch(/stickyBarEasing/);
      act(() => {
        fireEvent.transitionEnd(main(), { propertyName: 'padding-bottom' });
      });
      expect(main().className).not.toMatch(/stickyBarEasing/);
      rerender(<Page>{bar(false)}</Page>);
      expect(main().className).toMatch(/stickyBarEasing/);
      act(() => {
        fireEvent.transitionEnd(main(), { propertyName: 'padding-bottom' });
      });
      expect(main().className).not.toMatch(/stickyBarEasing/);
    });

    it('stops easing after a moment even when no transitionend arrives', () => {
      vi.useFakeTimers();
      try {
        const { rerender } = renderWithProviders(<Page>{bar(false)}</Page>);
        rerender(<Page>{bar(true)}</Page>);
        expect(screen.getByRole('main').className).toMatch(/stickyBarEasing/);
        act(() => {
          vi.advanceTimersByTime(1000);
        });
        expect(screen.getByRole('main').className).not.toMatch(/stickyBarEasing/);
      } finally {
        vi.useRealTimers();
      }
    });

    it('restarts the fallback timer when the bar closes soon after opening', () => {
      vi.useFakeTimers();
      try {
        const { rerender } = renderWithProviders(<Page>{bar(false)}</Page>);
        rerender(<Page>{bar(true)}</Page>);
        act(() => {
          vi.advanceTimersByTime(400);
        });
        rerender(<Page>{bar(false)}</Page>);
        // 300ms after the close is 700ms after the open: the open's timer must not end it.
        act(() => {
          vi.advanceTimersByTime(300);
        });
        expect(screen.getByRole('main').className).toMatch(/stickyBarEasing/);
        act(() => {
          vi.advanceTimersByTime(300);
        });
        expect(screen.getByRole('main').className).not.toMatch(/stickyBarEasing/);
      } finally {
        vi.useRealTimers();
      }
    });

    it('does not ease when a second bar opens or one resizes while another stays open', () => {
      heights();
      const { rerender } = renderWithProviders(two(true, false));
      act(() => {
        fireEvent.transitionEnd(screen.getByRole('main'), { propertyName: 'padding-bottom' });
      });
      rerender(two(true, true));
      expect(screen.getByRole('main').className).not.toMatch(/stickyBarEasing/);
    });

    it('fades visibility with the slide so a closing bar stays drawn until it leaves', () => {
      renderWithProviders(bar(true));
      expect(collectCss()).toContain('visibility 0.2s ease-in');
    });
  });

  it('renders no leading text when status is omitted', () => {
    renderWithProviders(
      <StickyBar open>
        <Button>Save</Button>
      </StickyBar>
    );
    const row = screen.getByRole('button', { name: 'Save' }).parentElement!.parentElement!;
    expect(row.children).toHaveLength(1);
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
