// Real layout (headless Chromium): Page's back button is on screen, and in the
// accessibility tree, exactly once at each width: the header-row copy on desktop,
// the controls-row copy on mobile. jsdom applies no media queries, so this lives
// here rather than in index.test.tsx.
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

// The buttons in the accessibility tree: getAllByRole skips display: none.
const backButtons = () => screen.queryAllByRole('button', { name: 'Back' });

describe.each([
  ['without headerActions', undefined],
  ['with headerActions', actions],
])('Page back %s', (_, headerActions) => {
  describe('on desktop', () => {
    beforeEach(() => browser.viewport(1024, 600));

    it('shows one back button, leading the header row, sized to it', () => {
      const { container } = renderWithProviders(
        <Page back="/library" headerActions={headerActions}>
          content
        </Page>
      );
      const header = container.querySelector('header')!;
      const buttons = backButtons();
      expect(buttons).toHaveLength(1);
      const [back] = buttons;
      expect(header.contains(back)).toBe(true);
      const row = header.getBoundingClientRect();
      const box = back.getBoundingClientRect();
      expect(box.left).toBe(row.left);
      expect(box.width).toBe(36);
      expect(box.height).toBe(36);
      // The row is no taller than its floor, as on a page without back.
      expect(row.height).toBe(36);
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

    it('shows one back button, the 46px one in the controls row', () => {
      const { container } = renderWithProviders(
        <Page back="/library" headerActions={headerActions}>
          content
        </Page>
      );
      const buttons = backButtons();
      expect(buttons).toHaveLength(1);
      const [back] = buttons;
      expect(container.querySelector('header')!.contains(back)).toBe(false);
      expect(back.getBoundingClientRect().width).toBe(46);
      expect(back.getBoundingClientRect().height).toBe(46);
    });
  });
});
