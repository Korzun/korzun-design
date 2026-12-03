import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { ThemeProvider } from '../../theme/provider.js';
import { lightTheme } from '../../theme/theme.js';
import { Card } from '../card/index.js';
import { Space } from '../space/index.js';
import { Page } from './index.js';

function LocationProbe() {
  const location = useLocation();
  const state = location.state as { restoreScroll?: boolean } | null;
  return <div>{`library, restore: ${String(state?.restoreScroll === true)}`}</div>;
}

describe('Page', () => {
  afterEach(() => {
    document.title = '';
  });

  it('renders its children inside a main region', () => {
    renderWithProviders(<Page>hello library</Page>);
    expect(document.querySelector('main')).toHaveTextContent('hello library');
  });

  it('renders no background noise overlay', () => {
    const { container } = renderWithProviders(<Page>content</Page>);
    expect(container.querySelector('#page-noise')).toBeNull();
  });

  it('renders no action chrome when no action props are given', () => {
    renderWithProviders(<Page>content</Page>);
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();
  });

  // jsdom applies no media queries, so both copies are in its DOM; CSS shows one
  // per width (`page.layout.test.tsx` checks that in a real browser).
  it('renders a back link in the header row and a round back button in the mobile controls row', () => {
    const { container } = renderWithProviders(<Page back="/library">content</Page>);
    const header = container.querySelector('header')!;
    const headerBack = within(header).getByRole('link', { name: 'Back' });
    expect(headerBack).toHaveAttribute('href', '/library');
    expect(headerBack).toHaveTextContent(/^Back$/);
    // It leads the row, before the header content and the actions bar.
    expect(header.firstElementChild).toBe(headerBack);
    expect(within(header).queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    // The mobile copy is the round button, outside the header row.
    const controlsBack = screen.getByRole('button', { name: 'Back' });
    expect(header.contains(controlsBack)).toBe(false);
    expect(controlsBack).toHaveTextContent('');
  });

  it('labels the header-row back link with backLabel, named "Back to …" at both widths', () => {
    const { container } = renderWithProviders(
      <Page back="/library" backLabel="Library">
        content
      </Page>
    );
    const header = container.querySelector('header')!;
    const headerBack = within(header).getByRole('link', { name: 'Back to Library' });
    expect(headerBack).toHaveTextContent(/^Library$/);
    expect(headerBack).toHaveAttribute('href', '/library');
    // The mobile circle has no visible label; backLabel only names it.
    const controlsBack = screen.getByRole('button', { name: 'Back to Library' });
    expect(header.contains(controlsBack)).toBe(false);
  });

  it('puts the desktop back link in the same Button as the actions bar, with a left chevron first', () => {
    const { container } = renderWithProviders(
      <Page back="/library" headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}>
        content
      </Page>
    );
    const header = container.querySelector('header')!;
    const back = within(header).getByRole('link', { name: 'Back' });
    const edit = within(header).getByRole('button', { name: 'Edit' });
    // The Button's own classes (variant, radius) match; Page adds one for placement.
    for (const name of Array.from(edit.classList)) expect(back).toHaveClass(name);
    const icon = back.firstElementChild!;
    expect(icon.tagName.toLowerCase()).toBe('svg');
    expect(icon.getAttribute('class')).toMatch(/backChevron/);
  });

  it('leads the header row with the back button, before header and actions', () => {
    const { container } = renderWithProviders(
      <Page
        back="/library"
        header={<div>a search bar</div>}
        headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}
      >
        content
      </Page>
    );
    const header = container.querySelector('header')!;
    const back = within(header).getByRole('link', { name: 'Back' });
    const search = within(header).getByText('a search bar');
    const edit = within(header).getByRole('button', { name: 'Edit' });
    expect(back.compareDocumentPosition(search) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(search.compareDocumentPosition(edit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has no back button in the header row without back', () => {
    const { container } = renderWithProviders(
      <Page headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}>content</Page>
    );
    expect(
      within(container.querySelector('header')!).queryByRole('link', { name: 'Back' })
    ).not.toBeInTheDocument();
  });

  it('navigates from the header-row back link with restoreScroll state', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <Routes>
        <Route
          path="/from"
          element={
            <Page back="/library" backLabel="Library">
              content
            </Page>
          }
        />
        <Route path="/library" element={<LocationProbe />} />
      </Routes>,
      { initialEntries: ['/from'] }
    );
    await user.click(
      within(container.querySelector('header')!).getByRole('link', { name: 'Back to Library' })
    );
    expect(screen.getByText('library, restore: true')).toBeInTheDocument();
  });

  it('navigates from the header-row back link on Enter', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <Routes>
        <Route path="/from" element={<Page back="/library">content</Page>} />
        <Route path="/library" element={<LocationProbe />} />
      </Routes>,
      { initialEntries: ['/from'] }
    );
    within(container.querySelector('header')!).getByRole('link', { name: 'Back' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('library, restore: true')).toBeInTheDocument();
  });

  it('navigates from the mobile back button with restoreScroll state', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/from" element={<Page back="/library">content</Page>} />
        <Route path="/library" element={<LocationProbe />} />
      </Routes>,
      { initialEntries: ['/from'] }
    );
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('library, restore: true')).toBeInTheDocument();
  });

  it('shows back only in the controls row on a minimal page, which has no header row', () => {
    const { container } = renderWithProviders(
      <Page type="minimal" back="/library">
        content
      </Page>
    );
    expect(container.querySelector('header')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Back' })).toHaveLength(1);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders header actions as a desktop bar and a mobile menu trigger', () => {
    renderWithProviders(
      <Page headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}>content</Page>
    );
    // Desktop bar shows the primary action inline.
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    // Mobile "⋯" menu trigger is also rendered (CSS hides one per breakpoint).
    expect(screen.getAllByRole('button', { name: 'More actions' }).length).toBeGreaterThan(0);
  });

  /**
   * Every default page renders the header row, actions or not, and the row
   * holds a floor height on desktop (`style.ts`). That is what stops a page
   * with an actions bar and a page without one from starting their content at
   * different heights — switching between `/add`'s Upload and Request views
   * used to jolt, because only one of them publishes actions.
   */
  it('holds the header row open on a page with no actions at all', () => {
    const { container } = renderWithProviders(<Page>content</Page>);

    const header = container.querySelector('header');
    expect(header).toBeInTheDocument();
    // Empty, not absent: the height is reserved by CSS, so there is nothing
    // to render into it.
    expect(header).toBeEmptyDOMElement();
  });

  it('puts the desktop actions bar in that row', () => {
    const { container } = renderWithProviders(
      <Page headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}>content</Page>
    );

    expect(
      within(container.querySelector('header')!).getByRole('button', { name: 'Edit' })
    ).toBeInTheDocument();
  });

  it("puts a page's own header content in that same row", () => {
    const { container } = renderWithProviders(
      <Page header={<div>a search bar</div>}>content</Page>
    );

    // The point of the slot: a page whose own chrome belongs at the top gets
    // it at the SAME height as everyone else's actions, rather than pushed
    // down by a blank reserved row.
    expect(
      within(container.querySelector('header')!).getByText('a search bar')
    ).toBeInTheDocument();
  });

  it('renders no header row on a minimal page', () => {
    // Login, loading and the forced password change: no nav, no actions, and
    // nothing to line up with.
    const { container } = renderWithProviders(<Page type="minimal">content</Page>);

    expect(container.querySelector('header')).toBeNull();
  });

  describe('type="form"', () => {
    const renderForm = (extra: Partial<React.ComponentProps<typeof Page>> = {}) =>
      renderWithProviders(
        <Page type="form" header={<span>the logo</span>} {...extra}>
          <p>first</p>
          <p>second</p>
        </Page>
      );

    it('draws the header slot before the children, in a form-width column', () => {
      renderForm();
      const main = screen.getByRole('main');
      const header = screen.getByText('the logo');
      const first = screen.getByText('first');
      expect(header.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      const column = main.firstElementChild as HTMLElement;
      expect(column).toContainElement(header);
      expect(column).toContainElement(first);
      expect(getComputedStyle(column).width).toBe('400px');
      expect(getComputedStyle(column).maxWidth).toBe('100%');
    });

    it('centres the column both ways in the viewport, with a shrinkable track', () => {
      renderForm();
      const style = getComputedStyle(screen.getByRole('main'));
      expect(style.display).toBe('grid');
      expect(style.placeItems).toMatch(/center/);
      expect(style.minHeight).toBe('100dvh');
      expect(style.gridTemplateColumns).toBe('minmax(0, 1fr)');
    });

    it('follows the formWidth token', () => {
      renderWithProviders(
        <ThemeProvider
          extend={{
            light: { layout: { formWidth: '320px' } },
            dark: { layout: { formWidth: '320px' } },
          }}
        >
          <Page type="form">x</Page>
        </ThemeProvider>
      );
      expect(getComputedStyle(screen.getByRole('main').firstElementChild!).width).toBe('320px');
    });

    it('has no actions bar, back button or footer actions, and ignores those props', () => {
      renderForm({
        back: '/home',
        backLabel: 'Home',
        headerActions: [{ label: 'Save', onClick: vi.fn(), primary: true }],
        footerActions: [{ label: 'Done', onClick: vi.fn() }],
      });
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
    });

    it('still sets the document title', () => {
      renderForm({ documentTitle: 'Sign in' });
      expect(document.title).toBe('Sign in');
    });
  });

  it('renders footer actions', () => {
    renderWithProviders(
      <Page footerActions={[{ label: 'Save', onClick: vi.fn(), emphasis: true }]}>content</Page>
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('sets document.title when documentTitle is given', () => {
    renderWithProviders(<Page documentTitle="Scribe">content</Page>);
    expect(document.title).toBe('Scribe');
  });

  it('leaves document.title alone when documentTitle is absent', () => {
    document.title = 'before';
    renderWithProviders(<Page>content</Page>);
    expect(document.title).toBe('before');
  });

  it('adds the bottom-nav clearance class only when bottomNav is set', () => {
    const { unmount } = renderWithProviders(<Page bottomNav>content</Page>);
    expect(screen.getByRole('main').className).toMatch(/bottomNav/);
    unmount();

    renderWithProviders(<Page>content</Page>);
    expect(screen.getByRole('main').className).not.toMatch(/bottomNav/);
  });
});

describe('Page mobile controls row', () => {
  it('puts the back button and the actions trigger in one row', () => {
    renderWithProviders(
      <Page back="/library" headerActions={[{ label: 'Edit', onClick: vi.fn(), primary: true }]}>
        content
      </Page>
    );
    const back = screen.getByRole('button', { name: 'Back' });
    expect(document.querySelector('header')!.contains(back)).toBe(false);
    const actions = screen.getByRole('button', { name: 'More actions' });
    expect(back.parentElement).toBe(actions.parentElement!.parentElement);
  });

  it('renders no row when the page has neither', () => {
    renderWithProviders(<Page>content</Page>);
    const main = screen.getByRole('main');
    // The header row is the first thing in `<main>` on a page without controls.
    expect(main.firstElementChild?.tagName).toBe('HEADER');
  });
});

describe('Page width', () => {
  const maxWidth = () => getComputedStyle(document.querySelector('main')!).maxWidth;

  it('is 800px by default', () => {
    renderWithProviders(<Page>content</Page>);
    expect(maxWidth()).toBe('800px');
  });

  it('is 1400px when wide', () => {
    renderWithProviders(<Page width="wide">content</Page>);
    expect(maxWidth()).toBe('1400px');
  });

  it('follows the pageWidth and pageWidthWide tokens, so extend can change them', () => {
    render(
      <MemoryRouter>
        <ThemeProvider
          extend={{
            light: { layout: { pageWidth: '640px', pageWidthWide: '1200px' } },
            dark: { layout: { pageWidth: '640px', pageWidthWide: '1200px' } },
          }}
        >
          <Page>content</Page>
          <Page width="wide">wide</Page>
        </ThemeProvider>
      </MemoryRouter>
    );
    const [plain, wide] = Array.from(document.querySelectorAll('main'));
    expect(getComputedStyle(plain).maxWidth).toBe('640px');
    expect(getComputedStyle(wide).maxWidth).toBe('1200px');
  });

  it('has no limit when full', () => {
    renderWithProviders(<Page width="full">content</Page>);
    expect(maxWidth()).toBe('none');
  });
});

describe('Page column gap for a Space as="form"', () => {
  const gapOf = (id: string) => getComputedStyle(screen.getByTestId(id)).gap;

  it('a form Space directly in a Page takes the Page column gap', () => {
    renderWithProviders(
      <Page>
        <Space as="form" direction="vertical" data-testid="f" />
      </Page>
    );
    expect(gapOf('f')).toBe(getComputedStyle(screen.getByRole('main')).gap);
    expect(gapOf('f')).toBe(lightTheme.fontSize.md);
  });

  it('a form Space in a form Page takes that page body gap', () => {
    renderWithProviders(
      <Page type="form">
        <Space as="form" direction="vertical" data-testid="f" />
      </Page>
    );
    expect(gapOf('f')).toBe(lightTheme.space.xxl);
  });

  it('an explicit gap wins', () => {
    renderWithProviders(
      <Page>
        <Space as="form" direction="vertical" gap="lg" data-testid="f" />
      </Page>
    );
    expect(gapOf('f')).toBe(lightTheme.space.lg);
  });

  it('a non-form Space directly in a Page keeps its default gap', () => {
    renderWithProviders(
      <Page>
        <Space direction="vertical" data-testid="s" />
      </Page>
    );
    expect(gapOf('s')).toBe(lightTheme.space.md);
  });

  it('a form Space nested in a Space or a Card keeps its default gap', () => {
    renderWithProviders(
      <Page>
        <Space direction="vertical">
          <Space as="form" direction="vertical" data-testid="inSpace" />
        </Space>
        <Card title="Details">
          <Space as="form" direction="vertical" data-testid="inCard" />
        </Card>
      </Page>
    );
    expect(gapOf('inSpace')).toBe(lightTheme.space.md);
    expect(gapOf('inCard')).toBe(lightTheme.space.md);
  });

  it('a Space nested in a page-level form Space keeps its default gap', () => {
    renderWithProviders(
      <Page>
        <Space as="form" direction="vertical">
          <Space as="form" direction="vertical" data-testid="inner" />
        </Space>
      </Page>
    );
    expect(gapOf('inner')).toBe(lightTheme.space.md);
  });
});
