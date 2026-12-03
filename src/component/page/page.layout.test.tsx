// Real layout (headless Chromium): Page's back control is on screen, and in the
// accessibility tree, exactly once at each width: the header-row link (a Button
// like the actions bar's) on desktop, the round controls-row button on mobile.
// jsdom applies no media queries, so this lives here rather than in index.test.tsx.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page as browser } from 'vitest/browser';

import { renderWithProviders } from '../../test-utils.js';
import { Page } from './index.js';

afterEach(cleanup);

const actions = [
  { label: 'Edit', onClick: vi.fn(), primary: true },
  { label: 'Delete', onClick: vi.fn(), danger: true },
];

// The back controls in the accessibility tree: getAllByRole skips display: none.
const backControls = () => [
  ...screen.queryAllByRole('button', { name: 'Back' }),
  ...screen.queryAllByRole('link', { name: 'Back' }),
];

describe.each([
  ['without headerActions', undefined],
  ['with headerActions', actions],
])('Page back %s', (_, headerActions) => {
  describe('on desktop', () => {
    beforeEach(() => browser.viewport(1024, 600));

    it('shows one back control, a link leading the header row at its natural width', () => {
      const { container } = renderWithProviders(
        <Page back="/library" headerActions={headerActions}>
          content
        </Page>
      );
      const header = container.querySelector('header')!;
      const controls = backControls();
      expect(controls).toHaveLength(1);
      const [back] = controls;
      expect(back.tagName).toBe('A');
      expect(header.contains(back)).toBe(true);
      const row = header.getBoundingClientRect();
      const box = back.getBoundingClientRect();
      expect(box.left).toBe(row.left);
      // Natural width: the label and chevron, not a share of the row.
      expect(box.width).toBeLessThan(120);
      // A default Button's height, under the row's floor, which holds.
      expect(box.height).toBe(32);
      expect(row.height).toBe(36);
    });

    it('has no glass shadow or blur', () => {
      renderWithProviders(<Page back="/library">content</Page>);
      const [back] = backControls();
      const style = getComputedStyle(back);
      expect(style.backdropFilter).toBe('none');
    });

    it('starts the content at the same height as a page without back', () => {
      const top = (back?: string) => {
        renderWithProviders(
          <Page back={back} headerActions={headerActions}>
            <div data-testid="content">content</div>
          </Page>
        );
        const y = screen.getByTestId('content').getBoundingClientRect().top;
        cleanup();
        return y;
      };
      expect(top('/library')).toBe(top(undefined));
    });

    if (headerActions) {
      it('matches the height, radius, border, background and shadow of the Edit button', () => {
        renderWithProviders(
          <Page back="/library" backLabel="Library" headerActions={headerActions}>
            content
          </Page>
        );
        const back = screen.getByRole('link', { name: 'Back to Library' });
        const edit = screen.getByRole('button', { name: 'Edit' });
        const a = getComputedStyle(back);
        const b = getComputedStyle(edit);
        for (const key of [
          'borderTopLeftRadius',
          'borderTopWidth',
          'borderTopColor',
          'backgroundColor',
          'boxShadow',
          'fontSize',
        ] as const) {
          expect(a[key], key).toBe(b[key]);
        }
        const backBox = back.getBoundingClientRect();
        const editBox = edit.getBoundingClientRect();
        expect(backBox.height).toBe(editBox.height);
        expect(backBox.top).toBe(editBox.top);
      });

      it('keeps the actions trigger hard right', () => {
        const { container } = renderWithProviders(
          <Page back="/library" headerActions={headerActions}>
            content
          </Page>
        );
        const row = container.querySelector('header')!.getBoundingClientRect();
        const more = screen.getByRole('button', { name: 'More actions' }).getBoundingClientRect();
        expect(Math.round(more.right)).toBe(Math.round(row.right));
      });
    }
  });

  describe('on mobile', () => {
    beforeEach(() => browser.viewport(390, 700));

    it('shows one back control, the 46px button in the controls row', () => {
      const { container } = renderWithProviders(
        <Page back="/library" headerActions={headerActions}>
          content
        </Page>
      );
      const controls = backControls();
      expect(controls).toHaveLength(1);
      const [back] = controls;
      expect(back.getAttribute('role')).toBe('button');
      expect(container.querySelector('header')!.contains(back)).toBe(false);
      expect(back.getBoundingClientRect().width).toBe(46);
      expect(back.getBoundingClientRect().height).toBe(46);
    });
  });
});
