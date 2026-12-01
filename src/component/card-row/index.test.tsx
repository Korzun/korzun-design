import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { Button } from '../../control/button/index.js';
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
