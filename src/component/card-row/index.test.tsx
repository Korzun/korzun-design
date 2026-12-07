import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '../../control/button/index.js';
import {
  classOf,
  hasBorderRule,
  restingBorderSelectors,
} from '../../shared/hover-border.test.helpers.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Card } from '../card/index.js';
import { Page } from '../page/index.js';
import { CardRow } from './index.js';

describe('CardRow', () => {
  it('calls onClick on click, Enter and Space', () => {
    const onClick = vi.fn();
    renderWithProviders(<CardRow onClick={onClick}>row</CardRow>);
    const row = screen.getByText('row');
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: ' ' });
    fireEvent.keyDown(row, { key: 'a' });
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('renders its children without a handler', () => {
    renderWithProviders(<CardRow>plain</CardRow>);
    expect(screen.getByText('plain')).toBeInTheDocument();
  });
});

describe('CardRow size', () => {
  const paddingOf = (el: Element) => getComputedStyle(el).padding;

  it('is compact by default and pads like a large card body when large', () => {
    const { container } = renderWithProviders(
      <>
        <CardRow>small</CardRow>
        <CardRow size="large">large</CardRow>
      </>
    );
    const [small, large] = Array.from(container.children);
    expect(paddingOf(small!)).toBe('6px');
    expect(paddingOf(large!)).toBe(lightTheme.space.xl);
  });

  it('a large link row keeps its overlay link', () => {
    renderWithProviders(
      <CardRow size="large" to="/atlas" linkLabel="Open Atlas">
        Atlas
      </CardRow>
    );
    expect(screen.getByRole('link', { name: 'Open Atlas' })).toHaveAttribute('href', '/atlas');
  });
});

describe('CardRow corners', () => {
  it('takes the card shell radius (lg), since it sits on the page background', () => {
    const { container } = renderWithProviders(<CardRow>row</CardRow>);
    expect(getComputedStyle(container.firstElementChild!).borderRadius).toBe(lightTheme.radius.lg);
  });
});

describe('CardRow follows surface depth', () => {
  const radiusOf = (el: Element) => getComputedStyle(el).borderRadius;

  it('is 16px on a Page', () => {
    renderWithProviders(
      <Page>
        <CardRow>row</CardRow>
      </Page>
    );
    expect(radiusOf(screen.getByText('row'))).toBe('16px');
  });

  it('is 8px inside a Card', () => {
    renderWithProviders(
      <Page>
        <Card>
          <CardRow>row</CardRow>
        </Card>
      </Page>
    );
    expect(radiusOf(screen.getByText('row'))).toBe('8px');
  });

  it('its Button is 4px inside a Card', () => {
    renderWithProviders(
      <Page>
        <Card>
          <CardRow>
            <Button>Go</Button>
          </CardRow>
        </Card>
      </Page>
    );
    expect(radiusOf(screen.getByRole('button', { name: 'Go' }))).toBe('4px');
  });
});

describe('CardRow links', () => {
  const Where = () => <span data-testid="where">{useLocation().pathname}</span>;
  const css = () => [...document.querySelectorAll('style')].map((el) => el.textContent).join('');

  it('renders a stretched router link named by linkLabel; a click navigates', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <>
        <CardRow to="/people/ada" linkLabel="Open Ada Lovelace">
          <span>Ada Lovelace</span>
          <Button onClick={() => {}}>Message</Button>
        </CardRow>
        <Routes>
          <Route path="*" element={<Where />} />
        </Routes>
      </>,
      { initialEntries: ['/'] }
    );
    const link = screen.getByRole('link', { name: 'Open Ada Lovelace' });
    expect(link).toHaveAttribute('href', '/people/ada');
    expect(getComputedStyle(container.firstElementChild!).position).toBe('relative');
    const linkClass = [...link.classList].find((c) => c.startsWith('link-'))!;
    expect(css()).toMatch(new RegExp(`\\.${linkClass}::after\\s*\\{[^}]*inset: 0`));
    const message = screen.getByRole('button', { name: 'Message' });
    expect(getComputedStyle(message).position).toBe('relative');
    expect(link.contains(message)).toBe(false);
    await user.tab();
    expect(link).toHaveFocus();
    await user.tab();
    expect(message).toHaveFocus();
    await user.click(message);
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/);
    await user.click(link);
    expect(screen.getByTestId('where')).toHaveTextContent('/people/ada');
  });

  it('`href` with `external` opens a new tab; the surface rings while the link has keyboard focus', () => {
    const { container } = renderWithProviders(
      <CardRow href="https://example.com" external linkLabel="Example site">
        site
      </CardRow>
    );
    const link = screen.getByRole('link', { name: 'Example site' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const linked = [...container.firstElementChild!.classList].find((c) =>
      c.startsWith('linked-')
    )!;
    expect(linked).toBeDefined();
    const linkClass = [...link.classList].find((c) => c.startsWith('link-'))!;
    const sheet = css();
    expect(sheet).toMatch(
      new RegExp(
        `\\.${linked}:has\\(\\.${linkClass}:focus-visible\\)\\s*\\{[^}]*outline-color:\\s*${lightTheme.color.border.focus}`,
        'i'
      )
    );
    const outside = sheet.slice(0, sheet.indexOf('@supports not selector(:has(*))'));
    expect(outside).not.toMatch(new RegExp(`\\.${linked}:focus-within`));
  });

  it('requires linkLabel with to or href in the types', () => {
    // @ts-expect-error linkLabel is required with to
    const a = <CardRow to="/a">A</CardRow>;
    // @ts-expect-error linkLabel is required with href
    const b = <CardRow href="/b">B</CardRow>;
    // @ts-expect-error onClick is excluded with to
    const c = <CardRow to="/c" linkLabel="C" onClick={() => {}} />;
    expect([a, b, c]).toHaveLength(3);
  });
});

describe('CardRow hover border', () => {
  const { hover, strong } = lightTheme.color.border;
  // Page (depth 0), a Card (1), a Card in a Card (2).
  const atDepth = (depth: number, row: React.ReactNode) =>
    depth === 0 ? (
      <Page>{row}</Page>
    ) : depth === 1 ? (
      <Page>
        <Card>{row}</Card>
      </Page>
    ) : (
      <Page>
        <Card>
          <Card>{row}</Card>
        </Card>
      </Page>
    );

  it.each([0, 1, 2])(
    'a clickable or link row turns border.hover on hover, over the shell, at depth %i',
    (depth) => {
      renderWithProviders(
        atDepth(
          depth,
          <>
            <CardRow onClick={() => {}}>click</CardRow>
            <CardRow to="/a" linkLabel="Open A">
              to
            </CardRow>
            <CardRow href="/b" linkLabel="Open B">
              href
            </CardRow>
          </>
        )
      );
      for (const text of ['click', 'to', 'href']) {
        const row = screen.getByText(text);
        const hoverable = classOf(row, 'hoverable');
        expect(hoverable).toBeDefined();
        expect(row).toHaveAttribute('data-hover-surface');
        expect(hasBorderRule(`.${hoverable}:hover`, hover)).toBe(true);
        // The shell's border colour comes from one class (the root); no depth class
        // sets one, so the two-part `.hoverable:hover` wins at every depth.
        const resting = restingBorderSelectors(row);
        expect(resting).toEqual([`.${classOf(row, 'root')}`]);
      }
    }
  );

  it('a plain row has no hover border', () => {
    renderWithProviders(<CardRow>plain</CardRow>);
    const row = screen.getByText('plain');
    expect(classOf(row, 'hoverable')).toBeUndefined();
    expect(row).not.toHaveAttribute('data-hover-surface');
  });

  it('in a clickable Card, hovering the row leaves the Card border as it was', () => {
    renderWithProviders(
      <Page>
        <Card onClick={() => {}}>
          <span>card</span>
          <CardRow to="/a" linkLabel="Open A">
            row
          </CardRow>
        </Card>
      </Page>
    );
    const card = screen.getByText('card').closest('[data-hover-surface]')!;
    const cardHover = classOf(card, 'hoverable');
    expect(cardHover).toBeDefined();
    expect(hasBorderRule(`.${cardHover}:hover:has([data-hover-surface]:hover)`, strong)).toBe(true);
    expect(card).toContainElement(screen.getByText('row'));
  });
});
