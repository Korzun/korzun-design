import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { CardRow } from '../../component/card-row/index.js';
import { Card } from '../../component/card/index.js';
import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { SearchIcon } from '../../icon/outline/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { ThemeProvider } from '../../theme/provider.js';
import { lightTheme } from '../../theme/theme.js';
import { Button } from './index.js';

describe('Button', () => {
  it('is not disabled and fires onClick when interactive', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(<Button onClick={onClick}>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).not.toHaveAttribute('aria-disabled');

    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('marks itself disabled and blocks activation when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('tabindex', '-1');

    await user.click(button);
    button.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('marks itself disabled and blocks activation when loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(
      <Button loading onClick={onClick}>
        Save
      </Button>
    );

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('tabindex', '-1');

    await user.click(button);
    button.focus();
    await user.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders a native <button type="button"> in action mode', () => {
    renderWithProviders(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).not.toHaveAttribute('role');
    expect(button).not.toHaveAttribute('disabled');
  });

  it('drops the native button background in action mode', () => {
    renderWithProviders(<Button type="text">Go</Button>);
    const button = screen.getByRole('button', { name: 'Go' });
    expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('does not submit an enclosing form when clicked', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onClick = vi.fn();
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <Button onClick={onClick}>Add row</Button>
      </form>
    );
    await user.click(screen.getByRole('button', { name: 'Add row' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('a disabled Button keeps focus, is not natively disabled, and a click does nothing', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).not.toHaveAttribute('disabled');
    button.focus();
    expect(document.activeElement).toBe(button);
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('Enter activates it once and preventDefaults the keydown', async () => {
    const onClick = vi.fn();
    renderWithProviders(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    // fireEvent returns false when the event was preventDefaulted.
    expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(false);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(fireEvent.keyDown(button, { key: 'a' })).toBe(true);
    expect(onClick).toHaveBeenCalledTimes(1);

    const user = userEvent.setup();
    onClick.mockClear();
    button.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('Space activates it once, natively (the click on keyup)', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    button.focus();
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  describe('inside a clickable Card or CardRow', () => {
    const cases = [
      [
        'Card',
        (onClick: () => void, children: ReactNode) => <Card onClick={onClick}>{children}</Card>,
      ],
      [
        'CardRow',
        (onClick: () => void, children: ReactNode) => (
          <CardRow onClick={onClick}>{children}</CardRow>
        ),
      ],
    ] as const;
    for (const [name, wrap] of cases) {
      for (const [label, key] of [
        ['Enter', '{Enter}'],
        ['Space', ' '],
      ] as const) {
        it(`${label} on the Button calls its onClick once and the ${name}'s never`, async () => {
          const user = userEvent.setup();
          const onButton = vi.fn();
          const onOuter = vi.fn();
          renderWithProviders(wrap(onOuter, <Button onClick={onButton}>Remove</Button>));
          screen.getByRole('button', { name: 'Remove' }).focus();
          await user.keyboard(key);
          expect(onButton).toHaveBeenCalledTimes(1);
          expect(onOuter).not.toHaveBeenCalled();
        });
      }
      it(`a click on the Button calls its onClick once and the ${name}'s never`, async () => {
        const user = userEvent.setup();
        const onButton = vi.fn();
        const onOuter = vi.fn();
        renderWithProviders(wrap(onOuter, <Button onClick={onButton}>Remove</Button>));
        await user.click(screen.getByRole('button', { name: 'Remove' }));
        expect(onButton).toHaveBeenCalledTimes(1);
        expect(onOuter).not.toHaveBeenCalled();
      });
    }
  });

  it('honors the incoming tabIndex when interactive', () => {
    renderWithProviders(<Button tabIndex={3}>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('tabindex', '3');
  });

  it('is keyboard-focusable by default', () => {
    renderWithProviders(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('tabindex', '0');
    button.focus();
    expect(document.activeElement).toBe(button);
  });

  it('disabled stays out of the tab order', () => {
    renderWithProviders(<Button disabled>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('tabindex', '-1');
  });

  it('an explicit tabIndex wins', () => {
    renderWithProviders(<Button tabIndex={2}>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('tabindex', '2');
  });

  it('loading forces tabIndex -1', () => {
    renderWithProviders(
      <Button loading tabIndex={2}>
        Save
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('tabindex', '-1');
  });

  it('forwards ref to the root element', () => {
    const ref = createRef<HTMLElement>();
    renderWithProviders(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Save' }));
  });

  it('renders aria-pressed true and false, and none when unset', () => {
    const { rerender } = renderWithProviders(<Button ariaPressed={false}>Show</Button>);
    expect(screen.getByRole('button', { name: 'Show' })).toHaveAttribute('aria-pressed', 'false');
    rerender(<Button ariaPressed>Show</Button>);
    expect(screen.getByRole('button', { name: 'Show' })).toHaveAttribute('aria-pressed', 'true');
    rerender(<Button>Show</Button>);
    expect(screen.getByRole('button', { name: 'Show' })).not.toHaveAttribute('aria-pressed');
  });

  it('renders aria-haspopup', () => {
    renderWithProviders(<Button ariaHasPopup="menu">Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('aria-haspopup', 'menu');
  });
});

describe('Button submit mode', () => {
  it('forwards ref in submit mode', () => {
    const ref = createRef<HTMLElement>();
    renderWithProviders(
      <Button submit ref={ref}>
        Save
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('renders a native submit button and associates via the form attribute', () => {
    renderWithProviders(
      <Button submit form="my-form">
        Save
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('form', 'my-form');
  });

  it('submits its parent form on click', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <Button submit>Go</Button>
      </form>
    );
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it.each([
    ['loading', { loading: true }],
    ['disabled', { disabled: true }],
  ] as const)(
    'a %s submit is aria-disabled, not a tab stop, and does not submit',
    async (_n, props) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
      renderWithProviders(
        <form onSubmit={onSubmit}>
          <input aria-label="Name" />
          <Button submit {...props}>
            Go
          </Button>
        </form>
      );
      const button = screen.getByRole('button', { name: 'Go' });
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).not.toHaveAttribute('disabled');
      expect(button).toHaveAttribute('tabindex', '-1');
      await user.click(button);
      await user.type(screen.getByLabelText('Name'), '{Enter}');
      expect(onSubmit).not.toHaveBeenCalled();
    }
  );

  it('an active submit has no aria-disabled and still submits on Enter in a field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <input aria-label="Name" />
        <Button submit>Go</Button>
      </form>
    );
    expect(screen.getByRole('button', { name: 'Go' })).not.toHaveAttribute('aria-disabled');
    await user.type(screen.getByLabelText('Name'), '{Enter}');
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('a focused submit keeps focus when it turns loading', () => {
    const { rerender } = renderWithProviders(
      <form>
        <Button submit>Go</Button>
      </form>
    );
    const button = screen.getByRole('button', { name: 'Go' });
    button.focus();
    rerender(
      <form>
        <Button submit loading>
          Go
        </Button>
      </form>
    );
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Go' }));
  });

  // In submit mode the root is a native <button>, which the UA styles instead of
  // letting it inherit: it gets its own font and native chrome. Only the
  // background is assertable here — jsdom ships no UA button font and does not
  // model `appearance`, so those two resets are verified in a real browser. The
  // background still catches the visible leak: text and link buttons paint none
  // of their own, so the UA's ButtonFace would show through without the reset.
  it('drops the native button background in submit mode', () => {
    renderWithProviders(
      <Button submit type="text">
        Go
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button.tagName).toBe('BUTTON');
    expect(getComputedStyle(button).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });
});

describe('radius follows surface depth', () => {
  const radiusOf = () => getComputedStyle(screen.getByRole('button', { name: 'Go' })).borderRadius;

  it('is 16px outside any surface', () => {
    renderWithProviders(<Button>Go</Button>);
    expect(radiusOf()).toBe('16px');
  });

  it('is 16px directly on a Page', () => {
    renderWithProviders(
      <Page>
        <Button>Go</Button>
      </Page>
    );
    expect(radiusOf()).toBe('16px');
  });

  it('is 8px inside Page > Surface', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Button>Go</Button>
        </Surface>
      </Page>
    );
    expect(radiusOf()).toBe('8px');
  });

  it('is 4px two levels in', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Surface>
            <Button>Go</Button>
          </Surface>
        </Surface>
      </Page>
    );
    expect(radiusOf()).toBe('4px');
  });

  it('an explicit radius="background" wins inside Page > Surface (16px)', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Button radius="background">Go</Button>
        </Surface>
      </Page>
    );
    expect(radiusOf()).toBe('16px');
  });
});

// The JSS rules whose selector names one of `el`'s classes with `pseudo`,
// as `selector { body }` text. jsdom does not match `:focus-visible`, so the
// focus ring is checked in the sheet rather than through getComputedStyle.
const rulesFor = (el: Element, pseudo: string): string[] => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) =>
      Array.from(el.classList).some((cls) => selector.trim() === `.${cls}${pseudo}`)
    )
    .map(([, selector, body]) => `${selector.trim()} {${body}}`);
};

describe('keyboard focus on borderless variants', () => {
  it.each(['text', 'link'] as const)(
    'a %s button shows a solid border.focus ring on :focus-visible',
    (type) => {
      renderWithProviders(<Button type={type}>Go</Button>);
      const rules = rulesFor(screen.getByRole('button', { name: 'Go' }), ':focus-visible');
      expect(rules).toHaveLength(1);
      expect(rules[0]).toContain(`outline-color: ${lightTheme.color.border.focus}`);
      if (type === 'link') expect(rules[0]).toContain('outline-style: solid');
    }
  );
});

describe('height does not follow inherited line-height', () => {
  it('pins its own line-height and a 32px floor, even under a 1.3 line-height', () => {
    renderWithProviders(
      <div style={{ lineHeight: 1.3, fontSize: '16px' }}>
        <Button>Go</Button>
        <Button prefix={SearchIcon} ariaLabel="Search" />
      </div>
    );
    for (const name of ['Go', 'Search']) {
      const style = getComputedStyle(screen.getByRole('button', { name }));
      expect(style.lineHeight).toBe('0.875rem');
      expect(style.minHeight).toBe('2rem');
      expect(style.boxSizing).toBe('border-box');
    }
  });
});

describe('icons in a link button', () => {
  it('space the spinner and icons from the label and centre them on the text', () => {
    renderWithProviders(
      <>
        <Button type="link" loading>
          Saving
        </Button>
        <Button type="link" prefix={SearchIcon} suffix={SearchIcon}>
          Find
        </Button>
      </>
    );
    const [spinner] = screen.getByRole('button', { name: 'Saving' }).querySelectorAll('svg');
    expect(getComputedStyle(spinner).marginRight).toBe('0.5em');
    expect(getComputedStyle(spinner).verticalAlign).toBe('-0.225em');
    const [prefix, suffix] = screen.getByRole('button', { name: 'Find' }).querySelectorAll('svg');
    expect(getComputedStyle(prefix).marginRight).toBe('0.5em');
    expect(getComputedStyle(suffix).marginLeft).toBe('0.5em');
    expect(getComputedStyle(suffix).marginRight).toBe('0px');
  });

  it('adds no margin to an icon-only link', () => {
    renderWithProviders(<Button type="link" prefix={SearchIcon} ariaLabel="Search" />);
    const [icon] = screen.getByRole('button', { name: 'Search' }).querySelectorAll('svg');
    expect(getComputedStyle(icon).marginRight).toBe('0px');
  });
});

describe('Button as a link', () => {
  const Probe = () => <p data-testid="where">{useLocation().pathname}</p>;
  const renderTo = (ui: React.ReactElement) =>
    renderWithProviders(
      <>
        {ui}
        <Routes>
          <Route path="*" element={<Probe />} />
        </Routes>
      </>,
      { initialEntries: ['/'] }
    );

  it('renders `to` as a router link with the button classes, and a click navigates', async () => {
    const user = userEvent.setup();
    renderTo(
      <>
        <Button type="primary">Plain</Button>
        <Button to="/books" type="primary">
          Books
        </Button>
      </>
    );
    const link = screen.getByRole('link', { name: 'Books' });
    expect(link).toHaveAttribute('href', '/books');
    expect(link.className).toBe(screen.getByRole('button', { name: 'Plain' }).className);
    await user.click(link);
    expect(screen.getByTestId('where')).toHaveTextContent('/books');
  });

  it('passes `state` to the destination with `to`, and keeps a real href', async () => {
    const user = userEvent.setup();
    const StateProbe = () => <p data-testid="state">{JSON.stringify(useLocation().state)}</p>;
    renderWithProviders(
      <>
        <Button to="/books" state={{ restoreScroll: true }}>
          Books
        </Button>
        <Routes>
          <Route path="*" element={<StateProbe />} />
        </Routes>
      </>,
      { initialEntries: ['/'] }
    );
    const link = screen.getByRole('link', { name: 'Books' });
    expect(link).toHaveAttribute('href', '/books');
    await user.click(link);
    expect(screen.getByTestId('state')).toHaveTextContent('{"restoreScroll":true}');
  });

  it('calls onClick when a link is clicked and still navigates', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderTo(
      <Button to="/books" onClick={onClick}>
        Books
      </Button>
    );
    await user.click(screen.getByRole('link', { name: 'Books' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByTestId('where')).toHaveTextContent('/books');
  });

  it('a primary warning is a solid fill with its own text colour', () => {
    renderWithProviders(
      <>
        <Button type="primary">Plain</Button>
        <Button type="primary" warning>
          Revoked
        </Button>
      </>
    );
    const style = (name: string) => getComputedStyle(screen.getByRole('button', { name }));
    expect(style('Revoked').backgroundColor).not.toBe(style('Plain').backgroundColor);
    expect(style('Revoked').color).not.toBe(style('Plain').color);
  });

  it('warning takes the warning chip text and border on the default fill, and danger wins over it', () => {
    renderWithProviders(
      <>
        <Button>Plain</Button>
        <Button warning>Revoked</Button>
        <Button danger>Delete</Button>
        <Button danger warning>
          Both
        </Button>
      </>
    );
    const style = (name: string) => getComputedStyle(screen.getByRole('button', { name }));
    expect(style('Revoked').backgroundColor).toBe(style('Plain').backgroundColor);
    expect(style('Revoked').borderColor).not.toBe(style('Plain').borderColor);
    expect(style('Revoked').color).not.toBe(style('Plain').color);
    expect(style('Both').color).toBe(style('Delete').color);
    expect(style('Both').backgroundColor).toBe(style('Delete').backgroundColor);
  });

  it('draws no underline on a link button, whatever its type', () => {
    renderWithProviders(
      <>
        <Button href="/a">A</Button>
        <Button href="/b" type="primary" danger>
          B
        </Button>
        <Button href="/c" type="link">
          C
        </Button>
        <Button href="/d" disabled>
          D
        </Button>
      </>
    );
    for (const link of screen.getAllByRole('link')) {
      expect(getComputedStyle(link).textDecoration).toBe('none');
    }
  });

  it('renders `href` as a plain anchor with no target', () => {
    renderWithProviders(<Button href="https://x.test">Docs</Button>);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('href', 'https://x.test');
    expect(link).not.toHaveAttribute('target');
    expect(link).not.toHaveAttribute('rel');
  });

  it('opens an `external` href in a new tab', () => {
    renderWithProviders(
      <Button href="https://x.test" external>
        Docs
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps the icons, ariaLabel and title on a link', () => {
    renderWithProviders(
      <Button href="/x" prefix={SearchIcon} ariaLabel="Find it" title="Find">
        Find
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Find it' });
    expect(link).toHaveAttribute('title', 'Find');
    expect(link.querySelector('svg')).not.toBeNull();
  });

  it.each([
    ['to', { to: '/books' }],
    ['href', { href: 'https://x.test' }],
  ] as const)('a disabled `%s` link has no href and does nothing', async (_name, props) => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderTo(
      <Button {...props} disabled onClick={onClick}>
        Go
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('tabindex', '-1');
    await user.click(link);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByTestId('where')).toHaveTextContent('/');
    expect(screen.getByTestId('where')).not.toHaveTextContent('/books');
  });

  it('a loading link is aria-disabled, shows the spinner and does not navigate', async () => {
    const user = userEvent.setup();
    renderTo(
      <Button to="/books" loading>
        Go
      </Button>
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link.querySelector('svg')).not.toBeNull();
    await user.click(link);
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/);
  });

  it('keeps native link keyboard behaviour: Enter follows it, Space is not taken over', async () => {
    const user = userEvent.setup();
    renderTo(<Button to="/books">Books</Button>);
    const link = screen.getByRole('link', { name: 'Books' });
    link.focus();
    const space = fireEvent.keyDown(link, { key: ' ' });
    expect(space).toBe(true); // not preventDefault-ed
    await user.keyboard('{Enter}');
    expect(screen.getByTestId('where')).toHaveTextContent('/books');
  });

  it.each([
    ['to', { to: '/books' }],
    ['href', { href: 'https://x.test' }],
  ] as const)('passes the aria-* props through on a `%s` link, active and inert', (_n, props) => {
    const aria = {
      ariaExpanded: true,
      ariaControls: 'panel',
      ariaHasPopup: 'menu',
      ariaPressed: true,
    } as const;
    renderTo(
      <>
        <Button {...props} {...aria} ariaLabel="Open">
          A
        </Button>
        <Button {...props} {...aria} ariaLabel="Shut" disabled>
          B
        </Button>
      </>
    );
    for (const name of ['Open', 'Shut']) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('aria-expanded', 'true');
      expect(link).toHaveAttribute('aria-controls', 'panel');
      expect(link).toHaveAttribute('aria-haspopup', 'menu');
      expect(link).toHaveAttribute('aria-pressed', 'true');
    }
  });

  it('passes ariaDescribedBy through in every mode', () => {
    renderTo(
      <>
        <p id="why">Only .epub files can be added.</p>
        <Button ariaDescribedBy="why">Action</Button>
        <Button submit ariaDescribedBy="why">
          Submit
        </Button>
        <Button to="/books" ariaDescribedBy="why">
          Router
        </Button>
        <Button href="https://x.test" ariaDescribedBy="why">
          Plain
        </Button>
        <Button href="https://x.test" ariaDescribedBy="why" disabled>
          Inert
        </Button>
      </>
    );
    for (const el of [
      screen.getByRole('button', { name: 'Action' }),
      screen.getByRole('button', { name: 'Submit' }),
      screen.getByRole('link', { name: 'Router' }),
      screen.getByRole('link', { name: 'Plain' }),
      screen.getByRole('link', { name: 'Inert' }),
    ]) {
      expect(el).toHaveAccessibleDescription('Only .epub files can be added.');
    }
  });

  it.each([
    ['ctrl', { ctrlKey: true }],
    ['meta', { metaKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle button', { button: 1 }],
  ] as const)('a %s-click on a link is left to the browser but still calls onClick', (_n, init) => {
    const onClick = vi.fn();
    const seen = vi.fn();
    document.addEventListener('click', seen);
    try {
      renderTo(
        <>
          <Button to="/books" onClick={onClick}>
            Router
          </Button>
          <Button href="#x" onClick={onClick}>
            Plain
          </Button>
        </>
      );
      for (const name of ['Router', 'Plain']) {
        seen.mockClear();
        // fireEvent.click returns false when the event was preventDefault-ed.
        const notPrevented = fireEvent.click(screen.getByRole('link', { name }), init);
        expect(notPrevented, name).toBe(true);
        expect(seen, name).toHaveBeenCalledOnce();
      }
      expect(onClick).toHaveBeenCalledTimes(2);
    } finally {
      document.removeEventListener('click', seen);
    }
  });

  it('a plain click on a link still stops propagation', async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    document.addEventListener('click', seen);
    try {
      renderTo(<Button href="#x">Plain</Button>);
      await user.click(screen.getByRole('link', { name: 'Plain' }));
      expect(seen).not.toHaveBeenCalled();
    } finally {
      document.removeEventListener('click', seen);
    }
  });

  it('forwards the ref to the anchor', () => {
    const ref = createRef<HTMLElement>();
    renderWithProviders(
      <Button href="/x" ref={ref}>
        X
      </Button>
    );
    expect(ref.current).toBe(screen.getByRole('link', { name: 'X' }));
  });

  // A plain `render` with only the theme: no MemoryRouter around it.
  const renderNoRouter = (ui: React.ReactElement) =>
    render(ui, {
      wrapper: ({ children }) => <ThemeProvider identity={null}>{children}</ThemeProvider>,
    });

  it('a plain Button still renders outside any router without throwing', () => {
    expect(() => renderNoRouter(<Button>Plain</Button>)).not.toThrow();
    expect(screen.getByRole('button', { name: 'Plain' })).toBeInTheDocument();
  });

  it('a disabled `to` link renders outside any router', () => {
    expect(() =>
      renderNoRouter(
        <Button to="/books" disabled>
          Go
        </Button>
      )
    ).not.toThrow();
  });

  it('rejects mixed link and submit props at the type level', () => {
    // @ts-expect-error `to` and `href` are exclusive
    const both = <Button to="/a" href="/b" />;
    // @ts-expect-error a link cannot submit
    const linkSubmit = <Button href="/a" submit />;
    // @ts-expect-error `external` belongs to `href`
    const toExternal = <Button to="/a" external />;
    // @ts-expect-error a link cannot name a form to submit
    const linkForm = <Button to="/a" form="f" />;
    // @ts-expect-error a link cannot name a form to submit
    const hrefForm = <Button href="/a" form="f" />;
    // @ts-expect-error `state` belongs to `to`
    const hrefState = <Button href="/a" state={{}} />;
    // @ts-expect-error `state` belongs to `to`
    const actionState = <Button state={{}} />;
    expect([both, linkSubmit, toExternal, linkForm, hrefForm, hrefState, actionState]).toHaveLength(
      7
    );
  });
});
