import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../../control/button/index.js';
import {
  classOf,
  hasBorderRule,
  restingBorderSelectors,
} from '../../shared/hover-border.test.helpers.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Page } from '../page/index.js';
import { Space } from '../space/index.js';
import { Card, resetEmptyLinkTitleWarning } from './index.js';

describe('Card', () => {
  it('renders footer content when a footer is provided', () => {
    renderWithProviders(
      <Card title="Title" footer={<button>Act</button>}>
        Body
      </Card>
    );
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Act' })).toBeInTheDocument();
  });

  it('renders a footer even when the card has no header', () => {
    renderWithProviders(<Card footer={<button>Act</button>}>Body</Card>);
    expect(screen.getByRole('button', { name: 'Act' })).toBeInTheDocument();
  });

  it('hides the footer when a collapsible card is collapsed', () => {
    renderWithProviders(
      <Card title="Title" isCollapsible defaultCollapsed footer={<button>Act</button>}>
        Body
      </Card>
    );
    expect(screen.queryByRole('button', { name: 'Act' })).not.toBeInTheDocument();
  });

  it('does not render a footer when none is provided', () => {
    renderWithProviders(<Card title="Title">Body</Card>);
    expect(screen.queryByRole('button', { name: 'Act' })).not.toBeInTheDocument();
  });

  it('shows a string title in full as a tooltip, since a long one is cut to one line', () => {
    renderWithProviders(
      <>
        <Card title="Plain" />
        <Card isCollapsible title="Collapsible" />
        <Card title={<em>Rich</em>} />
      </>
    );
    expect(screen.getByText('Plain')).toHaveAttribute('title', 'Plain');
    expect(screen.getByText('Collapsible')).toHaveAttribute('title', 'Collapsible');
    expect(screen.getByText('Rich').parentElement).not.toHaveAttribute('title');
  });

  it('gives a wrapped title no tooltip, since all of it shows', () => {
    renderWithProviders(
      <>
        <Card wrapTitle title="Plain" />
        <Card isCollapsible wrapTitle title="Collapsible" />
      </>
    );
    expect(screen.getByText('Plain')).not.toHaveAttribute('title');
    expect(screen.getByText('Collapsible')).not.toHaveAttribute('title');
  });
});

describe('Card corners', () => {
  it('is lg when large and md + its 1px inset when small (concentric with md children)', () => {
    const { container } = renderWithProviders(
      <>
        <Card>large</Card>
        <Card size="small">small</Card>
      </>
    );
    const [large, small] = Array.from(container.children);
    expect(getComputedStyle(large).borderRadius).toBe(lightTheme.radius.lg);
    // jsdom folds the calc() to `calc(9px)`; compare the resolved pixels.
    const px = (v: string) => parseFloat(v.replace(/^calc\(/, ''));
    expect(px(getComputedStyle(small).borderRadius)).toBe(px(lightTheme.radius.md) + 1);
  });
});

describe('Card follows surface depth', () => {
  const radiusOf = (el: Element) => getComputedStyle(el).borderRadius;

  it('is 16px outside any surface and on a Page', () => {
    const { container } = renderWithProviders(<Card>a</Card>);
    expect(radiusOf(container.firstElementChild!)).toBe('16px');
    const page = renderWithProviders(
      <Page>
        <Card>b</Card>
      </Page>
    );
    expect(radiusOf(page.getByText('b').parentElement!)).toBe('16px');
  });

  it('a Card inside a Card is 8px', () => {
    renderWithProviders(
      <Page>
        <Card>
          <Card>inner</Card>
        </Card>
      </Page>
    );
    expect(radiusOf(screen.getByText('inner').parentElement!)).toBe('8px');
  });

  it('a Card three deep is 4px and its Button is 4px', () => {
    renderWithProviders(
      <Page>
        <Card>
          <Card>
            <Card>
              deep
              <Button>Go</Button>
            </Card>
          </Card>
        </Card>
      </Page>
    );
    expect(radiusOf(screen.getByText('deep').parentElement!)).toBe('4px');
    expect(radiusOf(screen.getByRole('button', { name: 'Go' }))).toBe('4px');
  });

  it('small card is calc(8px + 1px) on a Page and calc(4px + 1px) inside a Card', () => {
    renderWithProviders(
      <Page>
        <Card size="small">outer</Card>
        <Card>
          <Card size="small">inner</Card>
        </Card>
      </Page>
    );
    // jsdom folds calc(8px + 1px) to calc(9px).
    expect(radiusOf(screen.getByText('outer').parentElement!)).toBe('calc(9px)');
    expect(radiusOf(screen.getByText('inner').parentElement!)).toBe('calc(5px)');
  });

  it('Buttons in the body, headerAction and footer are 8px on a Page', () => {
    renderWithProviders(
      <Page>
        <Card title="T" headerAction={<Button>Head</Button>} footer={<Button>Foot</Button>}>
          <Button>Body</Button>
        </Card>
      </Page>
    );
    for (const name of ['Head', 'Body', 'Foot']) {
      expect(radiusOf(screen.getByRole('button', { name }))).toBe('8px');
    }
  });
});

describe('Card footer slot', () => {
  it('a Space directly in the footer grows to its width; a nested Space and a Button do not', () => {
    renderWithProviders(
      <Card
        footer={
          <Space data-testid="outer" justify="between">
            <Space data-testid="inner">
              <span>a</span>
            </Space>
            <Button>Save</Button>
          </Space>
        }
      >
        Body
      </Card>
    );
    expect(getComputedStyle(screen.getByTestId('outer')).flexGrow).toBe('1');
    expect(getComputedStyle(screen.getByTestId('inner')).flexGrow).toBe('0');
    expect(getComputedStyle(screen.getByRole('button', { name: 'Save' })).flexGrow).not.toBe('1');
  });

  it('a Space in the card body does not grow', () => {
    renderWithProviders(
      <Card footer={<span>f</span>}>
        <Space data-testid="body" />
      </Card>
    );
    expect(getComputedStyle(screen.getByTestId('body')).flexGrow).toBe('0');
  });
});

describe('Card links', () => {
  const Where = () => <span data-testid="where">{useLocation().pathname}</span>;
  const renderAt = (ui: React.ReactElement) =>
    renderWithProviders(
      <>
        {ui}
        <Routes>
          <Route path="*" element={<Where />} />
        </Routes>
      </>,
      { initialEntries: ['/'] }
    );
  const css = () => [...document.querySelectorAll('style')].map((el) => el.textContent).join('');

  it('renders the title as a router <a> that stretches over the card, and a click navigates', async () => {
    const user = userEvent.setup();
    const { container } = renderAt(
      <Card title="Atlas" to="/projects/atlas">
        Body
      </Card>
    );
    const link = screen.getByRole('link', { name: 'Atlas' });
    expect(link).toHaveAttribute('href', '/projects/atlas');
    const root = container.firstElementChild!;
    expect(getComputedStyle(root).position).toBe('relative');
    // The ::after overlay (jsdom cannot compute pseudo-elements, so read the sheet).
    expect(css()).toMatch(
      new RegExp(
        `\\.${classOf(link, 'link')!}::after\\s*\\{(?=[^}]*position: absolute)(?=[^}]*inset: 0)`
      )
    );
    expect(screen.queryByRole('button')).toBeNull();
    await user.click(link);
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/atlas');
  });

  it('renders `href` as a plain <a>; `external` opens a new tab', () => {
    renderWithProviders(
      <>
        <Card title="Report" href="/files/report.pdf" />
        <Card title="Site" href="https://example.com" external />
      </>
    );
    expect(screen.getByRole('link', { name: 'Report' })).not.toHaveAttribute('target');
    const site = screen.getByRole('link', { name: 'Site' });
    expect(site).toHaveAttribute('target', '_blank');
    expect(site).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps a Button in the body working and above the overlay; Tab reaches the link first', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderAt(
      <Card
        title="Atlas"
        to="/projects/atlas"
        headerAction={<Button onClick={onClick}>Star</Button>}
      >
        <Button onClick={onClick}>Archive</Button>
      </Card>
    );
    const archive = screen.getByRole('button', { name: 'Archive' });
    await user.click(archive);
    await user.click(screen.getByRole('button', { name: 'Star' }));
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/);
    for (const el of [archive, screen.getByRole('button', { name: 'Star' })]) {
      expect(getComputedStyle(el).position).toBe('relative');
      expect(getComputedStyle(el).zIndex).toBe(String(lightTheme.zIndex.base));
    }
    // The stretched link itself stays static, so its overlay spans the card.
    expect(getComputedStyle(screen.getByRole('link', { name: 'Atlas' })).position).toBe('static');
    (document.activeElement as HTMLElement).blur();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Atlas' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Star' })).toHaveFocus();
    await user.tab();
    expect(archive).toHaveFocus();
  });

  it('rings the whole card only while the link has keyboard focus, :focus-within as the no-:has() fallback', () => {
    const { container } = renderAt(<Card title="Atlas" to="/projects/atlas" />);
    const linked = classOf(container.firstElementChild!, 'linked')!;
    const link = classOf(screen.getByRole('link', { name: 'Atlas' }), 'link')!;
    const focus = lightTheme.color.border.focus;
    const sheet = css();
    // Its own rule (no selector list), so a browser without :has() drops only it.
    expect(sheet).toMatch(
      new RegExp(
        `\\n\\.${linked}:has\\(\\.${link}:focus-visible\\)\\s*\\{[^}]*outline-color:\\s*${focus}`,
        'i'
      )
    );
    // The bare :focus-within rule (an inner Button would ring the card) only applies without :has().
    const fallback = sheet.slice(sheet.indexOf('@supports not selector(:has(*))'));
    expect(sheet).toContain('@supports not selector(:has(*))');
    expect(fallback).toMatch(
      new RegExp(`\\.${linked}:focus-within\\s*\\{[^}]*outline-color:\\s*${focus}`, 'i')
    );
    const outside = sheet.slice(0, sheet.indexOf('@supports not selector(:has(*))'));
    expect(outside).not.toMatch(new RegExp(`\\.${linked}:focus-within`));
  });

  describe('empty title', () => {
    beforeEach(() => resetEmptyLinkTitleWarning());
    afterEach(() => vi.restoreAllMocks());

    it.each([
      ['undefined', undefined],
      ['null', null],
      ['false', false],
      ["''", ''],
    ])(
      'warns in development when a link card has a %s title, which renders no link',
      (_n, title) => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        renderAt(<Card title={title} to="/projects/atlas" />);
        expect(screen.queryByRole('link')).toBeNull();
        expect(warn).toHaveBeenCalledOnce();
        expect(warn.mock.calls[0][0]).toMatch(/Card: to or href with an empty title/);
      }
    );

    it('warns once per session, and not for a titled link card or a plain card', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderAt(
        <>
          <Card title="Atlas" to="/projects/atlas" />
          <Card>plain</Card>
        </>
      );
      expect(warn).not.toHaveBeenCalled();
      renderAt(
        <>
          <Card title="" href="/a" />
          <Card title="" href="/b" />
        </>
      );
      expect(warn).toHaveBeenCalledOnce();
    });
  });

  it('requires a title with to or href, and excludes the click and collapse props', () => {
    // @ts-expect-error a link card needs a title to render as the link
    const a = <Card to="/a">A</Card>;
    // @ts-expect-error onClick is excluded with to
    const b = <Card title="B" to="/b" onClick={() => {}} />;
    // @ts-expect-error a collapsible header is a button, so it cannot hold the link
    const c = <Card title="C" href="/c" isCollapsible />;
    // @ts-expect-error external needs href
    const d = <Card title="D" to="/d" external />;
    expect([a, b, c, d]).toHaveLength(4);
  });
});

describe('Card hover border', () => {
  const { hover } = lightTheme.color.border;
  const rootOf = (text: string) => screen.getByText(text).closest('[class*="root-"]')!;

  it.each([0, 1, 2])(
    'a clickable or link card turns border.hover on hover, over the shell, at depth %i',
    (depth) => {
      const cards = (
        <>
          <Card onClick={() => {}}>click</Card>
          <Card to="/a" title="To">
            to
          </Card>
          <Card href="/b" title="Href">
            href
          </Card>
        </>
      );
      renderWithProviders(
        <Page>
          {depth === 0 ? (
            cards
          ) : depth === 1 ? (
            <Card>{cards}</Card>
          ) : (
            <Card>
              <Card>{cards}</Card>
            </Card>
          )}
        </Page>
      );
      for (const text of ['click', 'to', 'href']) {
        const card = rootOf(text);
        const hoverable = classOf(card, 'hoverable');
        expect(hoverable).toBeDefined();
        expect(card).toHaveAttribute('data-hover-surface');
        expect(hasBorderRule(`.${hoverable}:hover`, hover)).toBe(true);
        // Only the root (one class) sets the resting border colour, so the
        // two-part `.hoverable:hover` wins at every depth.
        expect(restingBorderSelectors(card)).toEqual([`.${classOf(card, 'root')}`]);
      }
    }
  );

  it('a plain card, or one with only a clickable header, has no hover border', () => {
    renderWithProviders(
      <>
        <Card>plain</Card>
        <Card title="Header" onClickHeader={() => {}}>
          header click
        </Card>
        <Card title="Toggle" isCollapsible defaultCollapsed={false}>
          collapsible
        </Card>
      </>
    );
    for (const text of ['plain', 'header click', 'collapsible']) {
      const card = rootOf(text);
      expect(classOf(card, 'hoverable')).toBeUndefined();
      expect(card).not.toHaveAttribute('data-hover-surface');
    }
    expect(document.querySelector('[class*="hoverable-"]')).toBeNull();
  });
});
