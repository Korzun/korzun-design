import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter } from 'react-router';

import { GalleryRoutes } from './app.js';
import { siteData } from './data.js';

const mount = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <GalleryRoutes />
    </MemoryRouter>
  );

describe('gallery routes', () => {
  beforeEach(() => localStorage.clear());

  it('renders the overview at / with the header', () => {
    mount('/');
    expect(screen.getByRole('textbox', { name: 'Search components' })).toBeInTheDocument();
    // Scoped to the nav: role queries over the whole overview are slow in jsdom.
    const links = within(screen.getByRole('navigation', { name: 'Site' }))
      .getAllByRole('link')
      .map((l) => [l.textContent, l.getAttribute('href')]);
    expect(links).toEqual([
      ['Components', '/'],
      ['Icons', '/components/icon'],
      ['Recipes', '/recipes'],
      ['Guides', '/guides'],
      ['Tokens', '/tokens'],
      ['Changelog', '/changelog'],
    ]);
    expect(screen.getByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument();
  });

  it.each([
    ['/', 'Components'],
    ['/components/button', 'Components'],
    ['/components/icon', 'Icons'],
    ['/recipes', 'Recipes'],
    ['/guides', 'Guides'],
    ['/guides/corners', 'Guides'],
    ['/tokens', 'Tokens'],
    ['/changelog', 'Changelog'],
  ])('marks the section of %s as current in the header', (path, section) => {
    mount(path);
    const nav = screen.getByRole('navigation', { name: 'Site' });
    const current = Array.from(nav.querySelectorAll('a[aria-current]')).map((a) => a.textContent);
    expect(current).toEqual([section]);
  });

  it('builds the header from the library NavDesktop, links variant', () => {
    mount('/guides/corners');
    const header = screen.getByTestId('nav-desktop');
    expect(header.tagName).toBe('HEADER');
    expect(within(header).getByRole('navigation', { name: 'Site' })).toBeInTheDocument();
    expect(within(header).getByRole('link', { name: /@korzun\/design/ })).toHaveAttribute(
      'href',
      '/'
    );
    expect(within(header).getByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument();
    // The section's own route is the page; a page inside it is the section.
    expect(within(header).getByRole('link', { name: 'Guides' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    expect(within(header).getByRole('link', { name: 'Tokens' })).not.toHaveAttribute(
      'aria-current'
    );
  });

  it('marks the section link as the page on its own route', () => {
    mount('/guides');
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('aria-current', 'page');
  });

  it('lists every guide on the guides page, each linking to its page', () => {
    const { container } = mount('/guides');
    expect(container.querySelector('h1')).toHaveTextContent('Guides');
    const hrefs = Array.from(container.querySelectorAll('main a'), (a) => a.getAttribute('href'));
    expect(hrefs).toEqual(siteData.guides.map((g) => `/guides/${g.slug}`));
  });

  it.each([
    ['/components/button', 'Button'],
    ['/tokens', 'Tokens'],
    ['/changelog', 'Changelog'],
  ])('renders %s with its page heading', (path, heading) => {
    // querySelector, not getByRole: the tokens page is too big for role queries in jsdom.
    const { container } = mount(path);
    expect(container.querySelector('h1')).toHaveTextContent(heading);
  });

  it('renders not-found for an unknown route, component or guide', () => {
    for (const path of ['/nope', '/components/nope', '/guides/nope']) {
      const { unmount } = mount(path);
      expect(screen.getByRole('heading', { level: 1, name: 'Not found' })).toBeInTheDocument();
      expect(screen.getByText(path)).toBeInTheDocument();
      unmount();
    }
  });

  it('renders a frame without the header', () => {
    mount('/frame/button/basic');
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Components' })).toBeNull();
  });

  it('posts the chosen theme to every loaded frame without reloading it', async () => {
    mount('/');
    const frames = Array.from(document.querySelectorAll('iframe'));
    expect(frames.length).toBeGreaterThan(0);
    // A loaded frame keeps its URL; the theme reaches it as a message.
    for (const f of frames) fireEvent.load(f);
    const srcs = frames.map((f) => f.getAttribute('src'));
    const spies = frames.map((f) => vi.spyOn(f.contentWindow!, 'postMessage'));
    await userEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    for (const spy of spies)
      expect(spy).toHaveBeenCalledWith(
        { type: 'gallery:theme', theme: 'dark' },
        window.location.origin
      );
    expect(frames.map((f) => f.getAttribute('src'))).toEqual(srcs);
  });

  it('keeps a frame window a frame when an example links outside it', async () => {
    render(
      <MemoryRouter initialEntries={['/frame/button/basic']}>
        <Link to="/">to root</Link>
        <GalleryRoutes />
      </MemoryRouter>
    );
    await userEvent.click(screen.getByRole('link', { name: 'to root' }));
    expect(screen.queryByRole('textbox', { name: 'Search components' })).toBeNull();
    expect(screen.getByText(/The example navigated to/)).toHaveTextContent('/');
    await userEvent.click(screen.getByRole('link', { name: 'Back to the example' }));
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });
  it('scrolls to the top on a page change, unless the link names a section', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      render(
        <MemoryRouter initialEntries={['/changelog']}>
          <Link to="/components/button">to button</Link>
          <Link to="/components/menu#menuitem">to menu item</Link>
          <GalleryRoutes />
        </MemoryRouter>
      );
      scrollTo.mockClear();
      await userEvent.click(screen.getByRole('link', { name: 'to button' }));
      expect(scrollTo).toHaveBeenCalledWith(0, 0);
      scrollTo.mockClear();
      await userEvent.click(screen.getByRole('link', { name: 'to menu item' }));
      expect(scrollTo).not.toHaveBeenCalled();
      expect(scrollIntoView.mock.contexts.at(-1)).toBe(document.getElementById('menuitem'));
    } finally {
      scrollTo.mockRestore();
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    }
  });
});
