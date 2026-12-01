import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Text } from '../../component/text/index.js';
import { contrast, renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { TextLink } from './index.js';

const rulesFor = (el: Element, pseudo = ''): string[] => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) =>
      Array.from(el.classList).some((cls) => selector.trim() === `.${cls}${pseudo}`)
    )
    .map(([, , body]) => body);
};

describe('TextLink action mode', () => {
  it('onClick alone renders a <button type="button">, not a link', () => {
    renderWithProviders(<TextLink onClick={() => {}}>Details</TextLink>);
    const button = screen.getByRole('button', { name: 'Details' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('has the link look: brand colour, underline at rest, softened underline colour', () => {
    renderWithProviders(<TextLink onClick={() => {}}>Details</TextLink>);
    const rules = rulesFor(screen.getByRole('button', { name: 'Details' })).join(' ');
    expect(rules).toContain(`color: ${lightTheme.color.brand.active}`);
    expect(rules).toContain('text-decoration: underline');
    expect(rules).toContain('text-decoration-color: rgba(');
  });

  it('tone="inherit" takes the surrounding colour', () => {
    renderWithProviders(
      <TextLink tone="inherit" onClick={() => {}}>
        Details
      </TextLink>
    );
    expect(rulesFor(screen.getByRole('button', { name: 'Details' })).join(' ')).toContain(
      'color: inherit'
    );
  });

  it('inherits the surrounding font and drops the native button chrome', () => {
    renderWithProviders(
      <Text size="xs">
        See <TextLink onClick={() => {}}>details</TextLink>
      </Text>
    );
    const rules = rulesFor(screen.getByRole('button', { name: 'details' })).join(' ');
    expect(rules).toContain('font: inherit');
    expect(rules).toContain('background-color: transparent');
    expect(rules).toMatch(/border: (0|none)/);
    expect(rules).toContain('padding: 0');
    expect(rules).toContain('appearance: none');
    for (const p of ['letter-spacing', 'text-transform', 'word-spacing']) {
      expect(rules).toContain(`${p}: inherit`);
    }
  });

  it('is activated by click, Enter and Space, each once, with the event', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    renderWithProviders(<TextLink onClick={onClick}>Details</TextLink>);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Details' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole('button', { name: 'Details' }));
    expect(onClick).toHaveBeenCalledTimes(3);
    expect(onClick.mock.calls[2][0]).toHaveProperty('type', 'click');
  });

  it("does not bubble to a clickable ancestor, as a link's click does not", async () => {
    const user = userEvent.setup();
    const parent = vi.fn();
    renderWithProviders(
      // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
      <div onClick={parent}>
        <TextLink onClick={() => {}}>Details</TextLink>
      </div>
    );
    await user.click(screen.getByRole('button', { name: 'Details' }));
    expect(parent).not.toHaveBeenCalled();
  });

  it('takes ariaLabel, className and a button ref', () => {
    const ref = createRef<HTMLButtonElement>();
    renderWithProviders(
      <TextLink onClick={() => {}} ariaLabel="Upload details" className="extra" ref={ref}>
        Details
      </TextLink>
    );
    const button = screen.getByRole('button', { name: 'Upload details' });
    expect(button).toHaveClass('extra');
    expect(ref.current).toBe(button);
  });

  it('is typed as one arm: onClick alone, or a link', () => {
    // @ts-expect-error an action link cannot also have a destination
    <TextLink to="/x" onClick={(e: unknown) => void e}>
      x
    </TextLink>;
    // @ts-expect-error a link with nothing to do
    <TextLink>x</TextLink>;
    // @ts-expect-error `external` belongs to `href`
    <TextLink onClick={() => {}} external>
      x
    </TextLink>;
  });
});

describe('TextLink', () => {
  it('renders `to` as an <a href> under a router', () => {
    renderWithProviders(<TextLink to="/x">Books</TextLink>);
    const link = screen.getByRole('link', { name: 'Books' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/x');
    expect(link).not.toHaveAttribute('target');
  });

  it('renders `href` as a plain anchor, and `external` opens a new tab safely', () => {
    renderWithProviders(
      <>
        <TextLink href="https://x.test">Plain</TextLink>
        <TextLink href="https://y.test" external>
          Out
        </TextLink>
      </>
    );
    expect(screen.getByRole('link', { name: 'Plain' })).not.toHaveAttribute('target');
    const out = screen.getByRole('link', { name: 'Out' });
    expect(out).toHaveAttribute('target', '_blank');
    expect(out).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('takes ariaLabel as the accessible name', () => {
    renderWithProviders(
      <TextLink href="/a" ariaLabel="Read the changelog">
        here
      </TextLink>
    );
    expect(screen.getByRole('link', { name: 'Read the changelog' })).toBeInTheDocument();
  });

  it('calls onClick and stops propagation on a plain click', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const parent = vi.fn();
    renderWithProviders(
      <div onClick={parent}>
        <TextLink href="#x" onClick={onClick}>
          Go
        </TextLink>
      </div>
    );
    await user.click(screen.getByRole('link', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(parent).not.toHaveBeenCalled();
  });

  it.each([
    ['ctrl', { ctrlKey: true }],
    ['meta', { metaKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle button', { button: 1 }],
  ] as const)(
    'a %s-click is left to the browser (no preventDefault, no stopPropagation) and still calls onClick',
    (_name, init) => {
      const onClick = vi.fn();
      const seen = vi.fn();
      document.addEventListener('click', seen);
      try {
        renderWithProviders(
          <>
            <TextLink to="/books" onClick={onClick}>
              Router
            </TextLink>
            <TextLink href="#x" onClick={onClick}>
              Plain
            </TextLink>
          </>
        );
        for (const name of ['Router', 'Plain']) {
          const link = screen.getByRole('link', { name });
          const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
          link.dispatchEvent(event);
          expect(event.defaultPrevented).toBe(false);
        }
        expect(onClick).toHaveBeenCalledTimes(2);
        expect(seen).toHaveBeenCalledTimes(2);
      } finally {
        document.removeEventListener('click', seen);
      }
    }
  );

  it('is focusable with Tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<TextLink href="#x">Go</TextLink>);
    await user.tab();
    expect(screen.getByRole('link', { name: 'Go' })).toHaveFocus();
  });

  it('sets no font-size of its own, so it follows the surrounding Text', () => {
    renderWithProviders(
      <Text size="xs">
        See <TextLink href="#x">the docs</TextLink>
      </Text>
    );
    const link = screen.getByRole('link', { name: 'the docs' });
    for (const rule of rulesFor(link)) {
      expect(rule).not.toMatch(/font-(size|weight|family)|line-height/);
    }
    expect(link.className).not.toMatch(/size/);
  });

  it('brand tone uses the text-grade brand colour, underlined at rest in a softer colour', () => {
    renderWithProviders(<TextLink href="#x">Go</TextLink>);
    const link = screen.getByRole('link', { name: 'Go' });
    const rules = rulesFor(link).join(' ');
    expect(rules).toContain(`color: ${lightTheme.color.brand.active}`);
    expect(rules).toContain('text-decoration: underline');
    expect(rules).toContain('text-decoration-color: rgba(');
    expect(rulesFor(link, ':hover').join(' ')).toContain('text-decoration-color: currentColor');
  });

  it('tone="inherit" sets color: inherit and is underlined at rest', () => {
    renderWithProviders(
      <TextLink href="#x" tone="inherit">
        Go
      </TextLink>
    );
    const rules = rulesFor(screen.getByRole('link', { name: 'Go' })).join(' ');
    expect(rules).toContain('color: inherit');
    expect(rules).toContain('text-decoration: underline');
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)(
    '%s mode: link colour is 4.5:1 on bg.card and bg.page, rest and hover',
    (_m, theme) => {
      // Hover and active keep the rest colour (only the underline changes), so one colour covers all.
      for (const surface of ['card', 'page'] as const) {
        expect(
          contrast(theme.color.brand.active, theme.color.bg[surface]),
          surface
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  );

  it('hover and active do not change the colour', () => {
    renderWithProviders(<TextLink href="#x">Go</TextLink>);
    const link = screen.getByRole('link', { name: 'Go' });
    expect(rulesFor(link, ':hover').join(' ')).not.toMatch(/(^|[^-])color:/);
    expect(rulesFor(link, ':active')).toEqual([]);
  });

  it('draws a focus ring on :focus-visible, with its own colour', () => {
    renderWithProviders(<TextLink href="#x">Go</TextLink>);
    const link = screen.getByRole('link', { name: 'Go' });
    expect(rulesFor(link).join(' ')).toContain('outline-width: 2px');
    expect(rulesFor(link, ':focus-visible').join(' ')).toContain(
      `outline-color: ${lightTheme.color.border.focus}`
    );
  });

  it('merges className last and forwards ref to the anchor', () => {
    const ref = createRef<HTMLAnchorElement>();
    renderWithProviders(
      <TextLink href="#x" className="mine" ref={ref}>
        Go
      </TextLink>
    );
    const link = screen.getByRole('link', { name: 'Go' });
    expect(link.classList.contains('mine')).toBe(true);
    expect(link.className.endsWith('mine')).toBe(true);
    expect(ref.current).toBe(link);
  });
});
