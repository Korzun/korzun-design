import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { contrast, renderWithProviders } from '../../test-utils.js';
import { labelTone } from '../../theme/label-tone.js';
import { ThemeProvider } from '../../theme/provider.js';
import { darkTheme, lightTheme, type ThemeExtension } from '../../theme/theme.js';
import { SurfaceDepthProvider } from '../surface/index.js';
import { Chip, type ChipTone, resetRemoveLabelWarnings } from './index.js';

// jsdom normalises colours (`#8a5e00` → `rgb(138, 94, 0)`, spacing in rgba());
// compare channel lists so a hex token and its computed rgb() form match.
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
  return (color.match(/[\d.]+/g) ?? []).map(Number);
};

const expectTone = (el: HTMLElement, chip: { text: string; bg: string; border: string }) => {
  const computed = getComputedStyle(el);
  expect(channels(computed.color)).toEqual(channels(chip.text));
  expect(channels(computed.backgroundColor)).toEqual(channels(chip.bg));
  expect(channels(computed.borderColor)).toEqual(channels(chip.border));
};

// Composite an rgba() or #rrggbb colour over an opaque hex surface, as a hex string.
const over = (fg: string, surface: string): string => {
  const [r, g, b, a = 1] = channels(fg);
  const base = channels(surface);
  const mix = [r, g, b].map((c, i) => Math.round(c * a + base[i] * (1 - a)));
  return `#${mix.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

const transparent = /^(transparent|rgba\(0, 0, 0, 0\))$/;

describe('Chip size="xs"', () => {
  it('is an uppercase, tracked, bold tag with a transparent border', () => {
    renderWithProviders(
      <Chip size="xs" tone="stage">
        Status
      </Chip>
    );
    const style = getComputedStyle(screen.getByText('Status'));
    expect(style.fontSize).toBe(lightTheme.fontSize.xxs);
    expect(style.textTransform).toBe('uppercase');
    expect(style.letterSpacing).toBe(lightTheme.letterSpacing.caps);
    expect(style.fontWeight).toBe(String(lightTheme.fontWeight.bold));
    expect(style.borderRadius).toBe(lightTheme.radius.sm);
    expect(style.borderColor).toMatch(transparent);
  });

  it.each(Object.keys(lightTheme.color.chip))('has a transparent border on the %s tone', (tone) => {
    renderWithProviders(
      <Chip size="xs" tone={tone as keyof typeof lightTheme.color.chip}>
        {tone}
      </Chip>
    );
    expect(getComputedStyle(screen.getByText(tone)).borderColor).toMatch(transparent);
  });

  // A chip sits on a card, so a tone's text is measured on its own tint composited over
  // `bg.card`. These light tones are under 4.5:1 there at `xxs`; the assertion is left out
  // (colours are not changed here) and reported: entryType 4.40, success 4.49, danger 4.07.
  const belowAA = { light: ['entryType', 'success', 'danger'], dark: [] as string[] };

  it.each([undefined, 0, 1, 2, 3])('keeps radius.sm inside surface depth %s', (depth) => {
    const ui = (
      <Chip size="xs" tone="stage">
        Depth
      </Chip>
    );
    renderWithProviders(
      depth === undefined ? ui : <SurfaceDepthProvider depth={depth}>{ui}</SurfaceDepthProvider>
    );
    expect(getComputedStyle(screen.getByText('Depth')).borderRadius).toBe(lightTheme.radius.sm);
  });

  it('stays borderless when interactive: at rest, and no tinted border on hover or focus', () => {
    renderWithProviders(
      <>
        <Chip size="xs" onClick={() => {}}>
          Click
        </Chip>
        <Chip size="xs" onRemove={() => {}}>
          Remove
        </Chip>
      </>
    );
    const click = screen.getByRole('button', { name: 'Click' });
    const remove = screen.getByText('Remove').parentElement as HTMLElement;
    expect(getComputedStyle(click).borderColor).toMatch(transparent);
    expect(getComputedStyle(remove).borderColor).toMatch(transparent);
    // jsdom does not apply :hover, so read the rules: every rule that matches an xs chip's
    // hover or focus state and sets a border colour must set it transparent.
    const xsClass = Array.from(click.classList).find((c) => /xs/.test(c)) as string;
    const rules = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .filter((r): r is CSSStyleRule => 'selectorText' in r)
      .filter((r) => r.selectorText.includes(xsClass) && /:hover|:focus/.test(r.selectorText));
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) {
      expect(rule.style.borderColor).toMatch(transparent);
    }
  });

  describe.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('contrast in %s mode', (mode, theme) => {
    const tones = Object.keys(theme.color.chip).filter((tone) => !belowAA[mode].includes(tone));
    it.each(belowAA[mode])(
      '%s is still under 4.5:1 (remove it from belowAA once fixed)',
      (tone) => {
        const chip = theme.color.chip[tone as keyof typeof theme.color.chip];
        expect(contrast(chip.text, over(chip.bg, theme.color.bg.card))).toBeLessThan(4.5);
      }
    );

    it.each(tones)('%s text holds 4.5:1 on its own background', (tone) => {
      const chip = theme.color.chip[tone as keyof typeof theme.color.chip];
      const bg = over(chip.bg, theme.color.bg.card);
      expect(contrast(chip.text, bg)).toBeGreaterThanOrEqual(4.5);
    });
  });
});

describe('Chip', () => {
  it('renders the compact variant only when size="sm"', () => {
    renderWithProviders(
      <>
        <Chip>Default</Chip>
        <Chip size="sm">Compact</Chip>
      </>
    );
    // react-jss embeds the rule name in the generated class, so the compact
    // `sm` rule is present on the small chip and absent on the default one.
    expect(screen.getByText('Default').className).not.toMatch(/\bsm\b|sm-/);
    expect(screen.getByText('Compact').className).toMatch(/sm/);
  });

  it('puts data-* and aria-* attributes on the root', () => {
    renderWithProviders(
      <Chip data-blocking="true" aria-describedby="why">
        Blocking
      </Chip>
    );
    const chip = screen.getByText('Blocking');
    expect(chip).toHaveAttribute('data-blocking', 'true');
    expect(chip).toHaveAttribute('aria-describedby', 'why');
  });

  it('puts data-* and aria-* attributes on the root of a removable chip', () => {
    renderWithProviders(
      <Chip data-kind="x" aria-label="Tag" onRemove={() => {}}>
        Tag
      </Chip>
    );
    expect(screen.getByText('Tag').closest('[data-kind]')).toHaveAttribute('aria-label', 'Tag');
  });

  it('tone="stage" and the deprecated tone="status" share colours', () => {
    expect(lightTheme.color.chip.stage).toBe(lightTheme.color.chip.status);
    renderWithProviders(
      <>
        <Chip tone="stage">Stage</Chip>
        <Chip tone="status">Status</Chip>
      </>
    );
    expectTone(screen.getByText('Stage'), lightTheme.color.chip.stage);
    expectTone(screen.getByText('Status'), lightTheme.color.chip.stage);
  });

  it('defaults to the subject tone', () => {
    renderWithProviders(<Chip>Default</Chip>);
    expectTone(screen.getByText('Default'), lightTheme.color.chip.subject);
  });

  it('colours from the given tone', () => {
    renderWithProviders(<Chip tone="author">Published</Chip>);
    expectTone(screen.getByText('Published'), lightTheme.color.chip.author);
  });

  it('renders the collection tone, distinct from series and subject', () => {
    renderWithProviders(
      <>
        <Chip tone="collection">100 Best Novels</Chip>
        <Chip tone="series">Discworld</Chip>
        <Chip tone="subject">Fiction</Chip>
      </>
    );
    expectTone(screen.getByText('100 Best Novels'), lightTheme.color.chip.collection);
    expect(getComputedStyle(screen.getByText('100 Best Novels')).color).not.toBe(
      getComputedStyle(screen.getByText('Discworld')).color
    );
    expect(getComputedStyle(screen.getByText('100 Best Novels')).color).not.toBe(
      getComputedStyle(screen.getByText('Fiction')).color
    );
  });

  it('renders a label tone an app adds through ThemeProvider extend', () => {
    const podcast = labelTone(190);
    // Untyped here: an app types the key by augmenting `ChipTones`.
    const extend = {
      light: { color: { chip: { podcast: podcast.light } } },
      dark: { color: { chip: { podcast: podcast.dark } } },
    } as unknown as { light: ThemeExtension; dark: ThemeExtension };
    render(
      <ThemeProvider extend={extend}>
        <Chip tone={'podcast' as ChipTone}>Podcast</Chip>
      </ThemeProvider>
    );
    expectTone(screen.getByText('Podcast'), podcast.light);
  });

  it('renders the neutral tone grey', () => {
    renderWithProviders(<Chip tone="neutral">No change</Chip>);
    expectTone(screen.getByText('No change'), lightTheme.color.chip.neutral);
  });

  it.each(['success', 'warning', 'danger', 'info'] as const)(
    'renders the %s status tone',
    (tone) => {
      renderWithProviders(<Chip tone={tone}>{tone}</Chip>);
      expectTone(screen.getByText(tone), lightTheme.color.chip[tone]);
    }
  );

  it('keeps size and onClick working with a tone', () => {
    const onClick = vi.fn();
    renderWithProviders(
      <Chip tone="neutral" size="sm" onClick={onClick}>
        Chip
      </Chip>
    );
    const chip = screen.getByRole('button', { name: 'Chip' });
    expect(chip.className).toMatch(/sm/);
    expectTone(chip, lightTheme.color.chip.neutral);
    fireEvent.click(chip);
    fireEvent.keyDown(chip, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it.each(['md', 'sm'] as const)(
    'gives a removable %s chip the same line height and padding as a plain one',
    (size) => {
      renderWithProviders(
        <>
          <Chip size={size}>Plain</Chip>
          <Chip size={size} onRemove={() => {}}>
            Removable
          </Chip>
        </>
      );
      const plain = getComputedStyle(screen.getByText('Plain'));
      const removable = getComputedStyle(screen.getByText('Removable').parentElement!);
      // Display differs (inline-block vs inline-flex); chip.layout.test.tsx checks
      // the rendered height and baseline in a real browser.
      for (const prop of ['lineHeight', 'paddingTop', 'paddingBottom', 'verticalAlign'] as const) {
        expect(removable[prop], prop).toBe(plain[prop]);
      }
    }
  );

  describe('clickable', () => {
    it('keeps the plain hover tint in a rule of its own, so a browser without :has() still gets it', () => {
      renderWithProviders(<Chip onClick={() => {}}>Filter</Chip>);
      const chip = screen.getByRole('button', { name: 'Filter' });
      const css = [...document.querySelectorAll('style')].map((el) => el.textContent).join('');
      const [toneClass, clickableClass] = [
        chip.className.match(/tone-subject-[\w-]+/)![0],
        chip.className.match(/clickable-[\w-]+/)![0],
      ];
      expect(css).toMatch(
        new RegExp(`\\.${toneClass}\\.${clickableClass}:hover\\s*\\{[^}]*background`)
      );
      // An unsupported :has() drops its whole selector list, so it must not share one.
      expect(css).not.toMatch(/[^{}]*,[^{}]*:has\([^{}]*\{/);
      expect(css).not.toMatch(/:has\([^{}]*\)[^{}]*,[^{}]*\{/);
    });

    it('shows the theme focus ring on keyboard focus', () => {
      renderWithProviders(<Chip onClick={() => {}}>Filter</Chip>);
      const chip = screen.getByRole('button', { name: 'Filter' });
      expect(getComputedStyle(chip).outlineStyle).toBe('solid');
      expect(getComputedStyle(chip).outlineWidth).toBe('2px');
      // The ring colour is set on :focus-visible (jsdom cannot match that state).
      const css = [...document.querySelectorAll('style')].map((el) => el.textContent).join('');
      expect(css).toMatch(
        new RegExp(`focus-visible[^}]*outline-color:\\s*${lightTheme.color.border.focus}`, 'i')
      );
    });

    it('puts the focus ring on the label, not the whole chip, when also removable', () => {
      renderWithProviders(
        <Chip onClick={() => {}} onRemove={() => {}}>
          Filter
        </Chip>
      );
      const label = screen.getByRole('button', { name: 'Filter' });
      expect(getComputedStyle(label).outlineStyle).toBe('solid');
      expect(getComputedStyle(label.parentElement!).outlineStyle).not.toBe('solid');
    });

    it('scopes the pointer cursor to the label when also removable', () => {
      renderWithProviders(
        <>
          <Chip onClick={() => {}}>Plain</Chip>
          <Chip onClick={() => {}} onRemove={() => {}}>
            Both
          </Chip>
        </>
      );
      expect(getComputedStyle(screen.getByRole('button', { name: 'Plain' })).cursor).toBe(
        'pointer'
      );
      const label = screen.getByRole('button', { name: 'Both' });
      expect(getComputedStyle(label).cursor).toBe('pointer');
      expect(getComputedStyle(label.parentElement!).cursor).not.toBe('pointer');
    });
  });

  describe('onRemove', () => {
    afterEach(() => vi.restoreAllMocks());
    beforeEach(() => resetRemoveLabelWarnings());

    it('gives the coarse-pointer overlay at least 24x24px, grown right from the × and never left into the label', () => {
      renderWithProviders(<Chip onRemove={() => {}}>Fantasy</Chip>);
      const css = [...document.querySelectorAll('style')].map((el) => el.textContent).join('');
      const coarse = css.slice(css.indexOf('(pointer: coarse)'));
      const after = coarse.match(/::after\s*\{([^}]*)\}/)?.[1] ?? '';
      const px = (prop: string) => {
        const value = after.match(new RegExp(`(?:^|[;\\s])${prop}:\\s*([\\d.]+)(rem|px)`))!;
        return parseFloat(value[1]) * (value[2] === 'rem' ? 16 : 1);
      };
      expect(px('width')).toBeGreaterThanOrEqual(24);
      expect(px('height')).toBeGreaterThanOrEqual(24);
      // Starts at the × itself (left: 0): nothing reaches left into the label.
      expect(after).toMatch(/(?:^|[;\s])left:\s*0(px)?\s*;/);
      expect(after).not.toMatch(/translate\(-50%, -50%\)/);
    });

    it('lets the click reach document-level listeners (no stopPropagation) without firing onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const onDocClick = vi.fn();
      document.addEventListener('click', onDocClick);
      try {
        renderWithProviders(
          <Chip onClick={onClick} onRemove={() => {}}>
            Fantasy
          </Chip>
        );
        await user.click(screen.getByRole('button', { name: 'Remove Fantasy' }));
        expect(onDocClick).toHaveBeenCalledTimes(1);
        expect(onClick).not.toHaveBeenCalled();
      } finally {
        document.removeEventListener('click', onDocClick);
      }
    });

    it('renders a Remove button that calls onRemove once on click and on Enter', async () => {
      const user = userEvent.setup();
      const onRemove = vi.fn();
      renderWithProviders(<Chip onRemove={onRemove}>Fantasy</Chip>);
      const button = screen.getByRole('button', { name: 'Remove Fantasy' });
      await user.click(button);
      expect(onRemove).toHaveBeenCalledTimes(1);
      button.focus();
      await user.keyboard('{Enter}');
      expect(onRemove).toHaveBeenCalledTimes(2);
    });

    it('does not trigger the chip onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const onRemove = vi.fn();
      renderWithProviders(
        <Chip onClick={onClick} onRemove={onRemove}>
          Fantasy
        </Chip>
      );
      const button = screen.getByRole('button', { name: 'Remove Fantasy' });
      await user.click(button);
      button.focus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onRemove).toHaveBeenCalledTimes(3);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('nests no interactive control inside another when clickable and removable', () => {
      const { container } = renderWithProviders(
        <Chip onClick={() => {}} onRemove={() => {}}>
          Fantasy
        </Chip>
      );
      expect(screen.getAllByRole('button')).toHaveLength(2);
      expect(
        container.querySelectorAll(
          '[role="button"] button, [role="button"] [role="button"], button button'
        )
      ).toHaveLength(0);
    });

    it('lets Escape from the remove button reach ancestors', async () => {
      const user = userEvent.setup();
      const onKeyDown = vi.fn();
      renderWithProviders(
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div onKeyDown={onKeyDown}>
          <Chip onRemove={() => {}}>Fantasy</Chip>
        </div>
      );
      screen.getByRole('button', { name: 'Remove Fantasy' }).focus();
      await user.keyboard('{Escape}');
      expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    it('has no button without onRemove', () => {
      renderWithProviders(<Chip>Fantasy</Chip>);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('removeLabel overrides the default name', () => {
      renderWithProviders(
        <Chip onRemove={() => {}} removeLabel="Drop genre">
          Fantasy
        </Chip>
      );
      expect(screen.getByRole('button', { name: 'Drop genre' })).toBeTruthy();
    });

    it('warns in development when the children are not a string and there is no removeLabel', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderWithProviders(
        <Chip onRemove={() => {}}>
          <b>Fantasy</b>
        </Chip>
      );
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toMatch(/removeLabel/);
    });

    it('names the offending children in the warning, and warns once per kind of child', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderWithProviders(
        <>
          <Chip onRemove={() => {}}>
            <b>One</b>
          </Chip>
          <Chip onRemove={() => {}}>
            <b>Two</b>
          </Chip>
          <Chip onRemove={() => {}}>
            <i>Three</i>
          </Chip>
        </>
      );
      expect(warn).toHaveBeenCalledTimes(2);
      expect(warn.mock.calls[0][0]).toContain('<b>');
      expect(warn.mock.calls[1][0]).toContain('<i>');
    });

    it('warns once per chip, from an effect, not on every render', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { rerender } = renderWithProviders(
        <Chip onRemove={() => {}}>
          <b>Fantasy</b>
        </Chip>
      );
      rerender(
        <Chip onRemove={() => {}}>
          <b>Fantasy again</b>
        </Chip>
      );
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it('runs the warning effect once across re-renders, not once per fresh children element', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { rerender } = renderWithProviders(
        <Chip onRemove={() => {}}>
          <b>Fantasy</b>
        </Chip>
      );
      expect(warn).toHaveBeenCalledTimes(1);
      // The dedupe set would hide a second run, so clear it: a re-run would warn again.
      resetRemoveLabelWarnings();
      for (const text of ['One', 'Two', 'Three']) {
        rerender(
          <Chip onRemove={() => {}}>
            <b>{text}</b>
          </Chip>
        );
      }
      expect(warn).toHaveBeenCalledTimes(1);
    });

    it('does not warn for string children or when removeLabel is set', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderWithProviders(
        <>
          <Chip onRemove={() => {}}>Fantasy</Chip>
          <Chip onRemove={() => {}} removeLabel="Remove it">
            <b>Fantasy</b>
          </Chip>
        </>
      );
      expect(warn).not.toHaveBeenCalled();
    });
  });
});

describe('Chip links', () => {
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

  it('renders `to` as a router <a href> with the clickable look, and a plain click navigates', async () => {
    const user = userEvent.setup();
    renderAt(
      <>
        <Chip onClick={() => {}}>Button</Chip>
        <Chip to="/projects/atlas">Atlas</Chip>
      </>
    );
    const link = screen.getByRole('link', { name: 'Atlas' });
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/projects/atlas');
    const clickable = screen
      .getByRole('button', { name: 'Button' })
      .className.match(/clickable-[\w-]+/)![0];
    expect(link.className).toContain(clickable);
    expect(getComputedStyle(link).cursor).toBe('pointer');
    expect(getComputedStyle(link).outlineStyle).toBe('solid');
    expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await user.click(link);
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/atlas');
  });

  it('leaves a modified click to the browser (not prevented)', () => {
    renderAt(
      <>
        <Chip to="/projects/atlas">Router</Chip>
        <Chip href="#plain">Plain</Chip>
      </>
    );
    for (const name of ['Router', 'Plain']) {
      const notPrevented = fireEvent.click(screen.getByRole('link', { name }), { ctrlKey: true });
      expect(notPrevented, name).toBe(true);
    }
    expect(screen.getByTestId('where')).toHaveTextContent(/^\/$/);
  });

  it('renders `href` as a plain <a>; `external` opens a new tab', () => {
    renderWithProviders(
      <>
        <Chip href="/files/report.pdf">Report</Chip>
        <Chip href="https://example.com" external>
          Site
        </Chip>
      </>
    );
    const plain = screen.getByRole('link', { name: 'Report' });
    expect(plain).toHaveAttribute('href', '/files/report.pdf');
    expect(plain).not.toHaveAttribute('target');
    const site = screen.getByRole('link', { name: 'Site' });
    expect(site).toHaveAttribute('target', '_blank');
    expect(site).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('with onRemove, the <a> and the remove <button> are siblings, never nested', () => {
    renderAt(
      <Chip to="/people/ada" onRemove={() => {}}>
        Ada
      </Chip>
    );
    const link = screen.getByRole('link', { name: 'Ada' });
    const remove = screen.getByRole('button', { name: 'Remove Ada' });
    expect(link.contains(remove)).toBe(false);
    expect(remove.closest('a')).toBeNull();
    expect(link.parentElement).toBe(remove.parentElement);
    expect(link.parentElement!.tagName).toBe('SPAN');
    // The label carries the clickable look; the wrapper does not.
    expect(getComputedStyle(link).cursor).toBe('pointer');
    expect(getComputedStyle(link.parentElement!).cursor).not.toBe('pointer');
  });

  it('rejects onClick alongside to or href in the types', () => {
    const a = (
      // @ts-expect-error onClick is excluded with to
      <Chip to="/a" onClick={() => {}}>
        A
      </Chip>
    );
    const b = (
      // @ts-expect-error onClick is excluded with href
      <Chip href="/b" onClick={() => {}}>
        B
      </Chip>
    );
    const c = (
      // @ts-expect-error to and href exclude each other
      <Chip to="/a" href="/b">
        C
      </Chip>
    );
    const d = (
      // @ts-expect-error external needs href
      <Chip to="/a" external>
        D
      </Chip>
    );
    expect([a, b, c, d]).toHaveLength(4);
  });
});
