import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/index.js';
import { Tabs, type TabItem } from './index.js';

const withContent: TabItem[] = [
  { key: 'a', label: 'Alpha', content: <p>Alpha body</p> },
  { key: 'b', label: 'Beta', content: <p>Beta body</p> },
  { key: 'c', label: 'Gamma', content: <p>Gamma body</p>, disabled: true },
  { key: 'd', label: 'Delta', content: <p>Delta body</p> },
];
const routes: TabItem[] = withContent.map(({ key, label, disabled }) => ({ key, label, disabled }));

const Harness = ({
  items,
  initial = 'a',
  onChange = () => {},
  className,
}: {
  items: TabItem[];
  initial?: string;
  onChange?: (k: string) => void;
  className?: string;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <Tabs
      ariaLabel="Sections"
      items={items}
      value={value}
      className={className}
      onChange={(k) => {
        setValue(k);
        onChange(k);
      }}
    />
  );
};

const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

describe('Tabs', () => {
  it('is a tablist named by ariaLabel, with the current tab selected', () => {
    renderWithProviders(<Harness items={withContent} initial="b" />);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'false');
  });

  it('puts only the current tab in the tab order', () => {
    renderWithProviders(<Harness items={withContent} initial="b" />);
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tab', { name: 'Delta' })).toHaveAttribute('tabindex', '-1');
  });

  it('keeps one tab reachable when value matches no enabled tab', () => {
    renderWithProviders(<Harness items={withContent} initial="nope" />);
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '0');
  });

  it('draws the underline on the current tab only', () => {
    renderWithProviders(<Harness items={withContent} initial="b" />);
    const colour = (name: string) =>
      channels(getComputedStyle(screen.getByRole('tab', { name })).borderBottomColor);
    expect(colour('Beta')).toEqual(channels(lightTheme.color.text.primary));
    expect(colour('Alpha')).not.toEqual(channels(lightTheme.color.text.primary));
  });

  it('shows each tab label as visible text', () => {
    renderWithProviders(<Harness items={withContent} />);
    expect(screen.getByText('Delta')).toBeVisible();
  });

  it('calls onChange with the key on click, and not for a disabled tab', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Harness items={withContent} onChange={onChange} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith('b');
    await userEvent.click(screen.getByRole('tab', { name: 'Gamma' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('does not flip without a change to value', async () => {
    renderWithProviders(<Tabs ariaLabel="S" items={withContent} value="a" onChange={() => {}} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Alpha body')).toBeInTheDocument();
  });

  it('disables a disabled tab and fades it', () => {
    renderWithProviders(<Harness items={withContent} />);
    const gamma = screen.getByRole('tab', { name: 'Gamma' });
    expect(gamma).toBeDisabled();
    expect(getComputedStyle(gamma).opacity).toBe('0.5');
  });

  it('puts className on the root', () => {
    const { container } = renderWithProviders(<Harness items={withContent} className="mine" />);
    expect(container.firstElementChild).toHaveClass('mine');
  });

  it('exposes ref as the root element', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = renderWithProviders(
      <Tabs ref={ref} ariaLabel="S" items={withContent} value="a" onChange={() => {}} />
    );
    expect(ref.current).toBe(container.firstElementChild);
  });

  it('scrolls the tablist sideways instead of wrapping or clipping', () => {
    renderWithProviders(<Harness items={withContent} />);
    const list = getComputedStyle(screen.getByRole('tablist'));
    expect(list.overflowX).toBe('auto');
  });

  it('draws the focus ring in the focus colour on :focus-visible, and not at rest', () => {
    // jsdom does not match :focus-visible, so read the rule the browser would apply.
    renderWithProviders(<Harness items={withContent} />);
    const alpha = screen.getByRole('tab', { name: 'Alpha' });
    const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]) as CSSStyleRule[];
    const focusRule = rules.find(
      (r) =>
        r.selectorText?.includes(':focus-visible') &&
        alpha.matches(r.selectorText.replace(':focus-visible', ''))
    );
    expect(channels(focusRule?.style.outlineColor ?? '')).toEqual(
      channels(lightTheme.color.border.focus)
    );
    expect(getComputedStyle(alpha).outlineWidth).toBe('2px');
    expect(channels(getComputedStyle(alpha).outlineColor)).not.toEqual(
      channels(lightTheme.color.border.focus)
    );
  });

  it('draws the focus ring inside the tab, clear of the 2px underline', () => {
    // An offset of only -2px put the ring exactly where the underline is, and
    // hid it. The ring must sit above the underline: inset by the ring's width
    // plus the underline's, and inside the box so the scrolling list never clips it.
    renderWithProviders(<Harness items={withContent} initial="b" />);
    const beta = getComputedStyle(screen.getByRole('tab', { name: 'Beta' }));
    const inset = -parseFloat(beta.outlineOffset);
    expect(inset).toBeGreaterThanOrEqual(
      parseFloat(beta.outlineWidth) + parseFloat(beta.borderBottomWidth)
    );
  });

  it('with every item disabled, nothing is focusable and the keys do nothing', async () => {
    const user = userEvent.setup();
    const allOff = routes.map((item) => ({ ...item, disabled: true }));
    renderWithProviders(
      <>
        <button>before</button>
        <Harness items={allOff} initial="a" />
        <button>after</button>
      </>
    );
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab).toBeDisabled();
      expect(tab).toHaveAttribute('tabindex', '-1');
    }
    await user.tab();
    expect(screen.getByRole('button', { name: 'before' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{End}{Home}');
    expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
  });

  it('gives two instances distinct ids, so each panel is labelled by its own tab', () => {
    renderWithProviders(
      <>
        <Tabs ariaLabel="One" items={withContent} value="a" onChange={() => {}} />
        <Tabs ariaLabel="Two" items={withContent} value="a" onChange={() => {}} />
      </>
    );
    const ids = screen.getAllByRole('tab').map((tab) => tab.id);
    expect(new Set(ids).size).toBe(ids.length);
    const panels = screen.getAllByRole('tabpanel');
    expect(panels[0].id).not.toBe(panels[1].id);
    expect(screen.getAllByRole('tab', { name: 'Alpha' })[0]).toHaveAttribute(
      'aria-controls',
      panels[0].id
    );
    expect(screen.getAllByRole('tab', { name: 'Alpha' })[1]).toHaveAttribute(
      'aria-controls',
      panels[1].id
    );
  });

  describe('a value naming a disabled tab', () => {
    // Disabled blocks choosing a tab, not showing the one `value` already names.
    it('still shows its panel and marks it selected', () => {
      renderWithProviders(<Harness items={withContent} initial="c" />);
      const gamma = screen.getByRole('tab', { name: 'Gamma' });
      expect(gamma).toBeDisabled();
      expect(gamma).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Gamma body');
      expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', gamma.id);
      expect(gamma).toHaveAttribute('aria-controls', screen.getByRole('tabpanel').id);
    });

    it('keeps one enabled tab in the tab order, and arrows still work from it', async () => {
      const user = userEvent.setup();
      renderWithProviders(<Harness items={withContent} initial="c" />);
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '0');
      expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveAttribute('tabindex', '-1');
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
    });
  });

  describe('with content', () => {
    describe('panel focus', () => {
      it('is a tab stop when its content has nothing focusable', () => {
        renderWithProviders(<Harness items={withContent} />);
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
      });

      it('is not a tab stop when the content holds a focusable element', () => {
        const items: TabItem[] = [
          { key: 'a', label: 'Alpha', content: <button>Inside</button> },
          { key: 'b', label: 'Beta', content: <p>Plain</p> },
        ];
        renderWithProviders(<Harness items={items} />);
        expect(screen.getByRole('tabpanel')).not.toHaveAttribute('tabindex');
      });

      it('follows the content: on again when the new panel has nothing to focus', async () => {
        const items: TabItem[] = [
          { key: 'a', label: 'Alpha', content: <a href="/x">Link</a> },
          { key: 'b', label: 'Beta', content: <p>Plain</p> },
        ];
        renderWithProviders(<Harness items={items} />);
        expect(screen.getByRole('tabpanel')).not.toHaveAttribute('tabindex');
        await userEvent.click(screen.getByRole('tab', { name: 'Beta' }));
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
      });

      it('ignores a descendant taken out of the tab order or disabled', () => {
        const items: TabItem[] = [
          {
            key: 'a',
            label: 'Alpha',
            content: (
              <>
                <button tabIndex={-1}>Skipped</button>
                <button disabled>Off</button>
              </>
            ),
          },
        ];
        renderWithProviders(<Harness items={items} />);
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
      });

      it.each([
        [
          'a hidden wrapper',
          <div key="h" hidden>
            <button>In hidden</button>
          </div>,
        ],
        [
          'an inert wrapper',
          <div key="i" inert>
            <button>In inert</button>
          </div>,
        ],
        [
          'a disabled fieldset',
          <fieldset key="f" disabled>
            <button>In fieldset</button>
          </fieldset>,
        ],
      ])('ignores a focusable inside %s', (_name, node) => {
        renderWithProviders(<Harness items={[{ key: 'a', label: 'Alpha', content: node }]} />);
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
      });

      it('ignores a focusable under display:none, inline or from a class', async () => {
        const Sheet = () => (
          <>
            <style>{'.gone { display: none; }'}</style>
            <div data-testid="gone" className="gone">
              <button>Via class</button>
            </div>
            <div style={{ display: 'none' }}>
              <button>Inline</button>
            </div>
          </>
        );
        renderWithProviders(<Harness items={[{ key: 'a', label: 'Alpha', content: <Sheet /> }]} />);
        const panel = screen.getByRole('tabpanel');
        expect(panel).toHaveAttribute('tabindex', '0');
        act(() => screen.getByTestId('gone').classList.remove('gone'));
        await waitFor(() => expect(panel).not.toHaveAttribute('tabindex'));
      });

      it('a hidden or inert panel itself offers nothing focusable', async () => {
        renderWithProviders(
          <Harness items={[{ key: 'a', label: 'Alpha', content: <button>Go</button> }]} />
        );
        const panel = screen.getByRole('tabpanel');
        expect(panel).not.toHaveAttribute('tabindex');
        for (const attr of ['hidden', 'inert']) {
          act(() => panel.setAttribute(attr, ''));
          await waitFor(() => expect(panel).toHaveAttribute('tabindex', '0'));
          act(() => panel.removeAttribute(attr));
          await waitFor(() => expect(panel).not.toHaveAttribute('tabindex'));
        }
      });

      it('reacts when a wrapper is hidden, made inert or disabled after render', async () => {
        const content = (
          <div data-testid="wrap">
            <fieldset data-testid="set">
              <button>Go</button>
            </fieldset>
          </div>
        );
        renderWithProviders(<Harness items={[{ key: 'a', label: 'Alpha', content }]} />);
        const panel = screen.getByRole('tabpanel');
        const flip = async (el: HTMLElement, attr: string, on: boolean) => {
          act(() => (on ? el.setAttribute(attr, '') : el.removeAttribute(attr)));
          await waitFor(() =>
            on
              ? expect(panel).toHaveAttribute('tabindex', '0')
              : expect(panel).not.toHaveAttribute('tabindex')
          );
        };
        expect(panel).not.toHaveAttribute('tabindex');
        for (const [id, attr] of [
          ['wrap', 'hidden'],
          ['wrap', 'inert'],
          ['set', 'disabled'],
        ] as const) {
          const el = screen.getByTestId(id);
          await flip(el, attr, true);
          await flip(el, attr, false);
        }
      });

      it('reacts when the content gains or loses a focusable element on its own', async () => {
        const Toggle = () => {
          const [open, setOpen] = useState(false);
          return (
            <>
              <p onClick={() => setOpen(true)}>Open</p>
              {open && <button onClick={() => setOpen(false)}>Close</button>}
            </>
          );
        };
        renderWithProviders(
          <Harness items={[{ key: 'a', label: 'Alpha', content: <Toggle /> }]} />
        );
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
        await userEvent.click(screen.getByText('Open'));
        await waitFor(() => expect(screen.getByRole('tabpanel')).not.toHaveAttribute('tabindex'));
        await userEvent.click(screen.getByRole('button', { name: 'Close' }));
        await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0'));
      });

      it.each([
        ['an iframe', <iframe key="i" title="f" />],
        ['an audio with controls', <audio key="a" controls />],
        ['a video with controls', <video key="v" controls />],
        [
          'a details summary',
          <details key="d">
            <summary>More</summary>x
          </details>,
        ],
        [
          'a contenteditable',
          <div key="c" contentEditable suppressContentEditableWarning>
            x
          </div>,
        ],
      ])('counts %s as focusable', (_name, node) => {
        renderWithProviders(<Harness items={[{ key: 'a', label: 'Alpha', content: node }]} />);
        expect(screen.getByRole('tabpanel')).not.toHaveAttribute('tabindex');
      });

      it('does not count audio or video without controls', () => {
        renderWithProviders(<Harness items={[{ key: 'a', label: 'Alpha', content: <audio /> }]} />);
        expect(screen.getByRole('tabpanel')).toHaveAttribute('tabindex', '0');
      });

      it('goes Tab from the tab to the focusable content, and from plain content to the panel', async () => {
        const user = userEvent.setup();
        const items: TabItem[] = [
          { key: 'a', label: 'Alpha', content: <button>Inside</button> },
          { key: 'b', label: 'Beta', content: <p>Plain</p> },
        ];
        renderWithProviders(<Harness items={items} />);
        await user.tab();
        await user.tab();
        expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus();
        await user.click(screen.getByRole('tab', { name: 'Beta' }));
        await user.tab();
        expect(screen.getByRole('tabpanel')).toHaveFocus();
      });
    });

    it('ArrowRight moves focus and activates, skipping disabled and wrapping', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(<Harness items={withContent} onChange={onChange} />);
      await user.tab();
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith('b');
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith('d');
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus();
      expect(onChange).toHaveBeenLastCalledWith('a');
    });

    it('ArrowLeft wraps to the last enabled tab', async () => {
      const user = userEvent.setup();
      renderWithProviders(<Harness items={withContent} />);
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus();
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveAttribute('aria-selected', 'true');
    });

    it('Home and End go to the ends, skipping disabled tabs there', async () => {
      const user = userEvent.setup();
      const items: TabItem[] = [
        { key: 'x', label: 'X', disabled: true, content: 'x' },
        { key: 'y', label: 'Y', content: 'y' },
        { key: 'z', label: 'Z', content: 'z' },
        { key: 'w', label: 'W', disabled: true, content: 'w' },
      ];
      renderWithProviders(<Harness items={items} initial="y" />);
      await user.tab();
      await user.keyboard('{End}');
      expect(screen.getByRole('tab', { name: 'Z' })).toHaveFocus();
      await user.keyboard('{Home}');
      expect(screen.getByRole('tab', { name: 'Y' })).toHaveFocus();
    });

    it('renders only the active panel, labelled by its tab', () => {
      renderWithProviders(<Harness items={withContent} initial="b" />);
      const panel = screen.getByRole('tabpanel');
      expect(panel).toHaveTextContent('Beta body');
      expect(screen.queryByText('Alpha body')).not.toBeInTheDocument();
      const tab = screen.getByRole('tab', { name: 'Beta' });
      expect(panel).toHaveAttribute('aria-labelledby', tab.id);
      expect(tab).toHaveAttribute('aria-controls', panel.id);
      expect(screen.getByRole('tabpanel', { name: 'Beta' })).toBe(panel);
    });

    it('swaps the panel when another tab is chosen', async () => {
      renderWithProviders(<Harness items={withContent} />);
      await userEvent.click(screen.getByRole('tab', { name: 'Delta' }));
      expect(screen.getByRole('tabpanel')).toHaveTextContent('Delta body');
    });
  });

  describe('without content (route tabs)', () => {
    it('ArrowRight moves focus only; Enter and Space activate', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(<Harness items={routes} onChange={onChange} />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenLastCalledWith('b');
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus();
      await user.keyboard(' ');
      expect(onChange).toHaveBeenLastCalledWith('d');
    });

    const around = (
      <>
        <button>before</button>
        <Harness items={routes} />
        <button>after</button>
      </>
    );

    it('ArrowLeft wraps to the last enabled tab, Home and End go to the ends', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(<Harness items={routes} onChange={onChange} />);
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus();
      await user.keyboard('{ArrowLeft}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
      await user.keyboard('{End}');
      expect(screen.getByRole('tab', { name: 'Delta' })).toHaveFocus();
      await user.keyboard('{Home}');
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus();
      // Moving focus chooses nothing.
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('aria-selected', 'true');
    });

    it('makes the focused tab the Tab stop while focus is in the row', async () => {
      const user = userEvent.setup();
      renderWithProviders(<Harness items={routes} />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '0');
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '-1');
    });

    it('Shift+Tab from a moved-to tab leaves the row instead of landing on the selected tab', async () => {
      const user = userEvent.setup();
      renderWithProviders(around);
      await user.tab();
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole('button', { name: 'before' })).toHaveFocus();
    });

    it('returns the Tab stop to the selected tab once focus leaves the row', async () => {
      const user = userEvent.setup();
      renderWithProviders(around);
      await user.tab();
      await user.tab();
      await user.keyboard('{ArrowRight}');
      await user.tab();
      expect(screen.getByRole('button', { name: 'after' })).toHaveFocus();
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute('tabindex', '0');
      expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '-1');
      await user.tab({ shift: true });
      expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus();
    });

    describe('when the focused tab changes under focus', () => {
      // Browsers fire no blur when a focused element is removed or disabled, so
      // the stored focus must not outlive the tab it names.
      const focusBeta = async (items: TabItem[]) => {
        const view = renderWithProviders(
          <Tabs ariaLabel="S" items={items} value="a" onChange={() => {}} />
        );
        act(() => screen.getByRole('tab', { name: 'Beta' }).focus());
        expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute('tabindex', '0');
        return view;
      };
      const stops = () =>
        screen.getAllByRole('tab').filter((tab) => tab.getAttribute('tabindex') === '0');
      const rerender = (view: Awaited<ReturnType<typeof focusBeta>>, items: TabItem[]) =>
        view.rerender(<Tabs ariaLabel="S" items={items} value="a" onChange={() => {}} />);

      it('falls back to the selected tab when the focused tab is removed', async () => {
        const view = await focusBeta(routes);
        rerender(
          view,
          routes.filter((item) => item.key !== 'b')
        );
        expect(stops().map((tab) => tab.textContent)).toEqual(['Alpha']);
      });

      it('falls back to the selected tab when the focused tab becomes disabled', async () => {
        const view = await focusBeta(routes);
        rerender(
          view,
          routes.map((item) => (item.key === 'b' ? { ...item, disabled: true } : item))
        );
        expect(stops().map((tab) => tab.textContent)).toEqual(['Alpha']);
      });

      it('does not make a re-enabled tab the Tab stop while focus is elsewhere', async () => {
        const view = await focusBeta(routes);
        const disabledBeta = routes.map((item) =>
          item.key === 'b' ? { ...item, disabled: true } : item
        );
        rerender(view, disabledBeta);
        // Focus is gone with no blur event (a disabled button loses it silently).
        rerender(view, routes);
        expect(stops().map((tab) => tab.textContent)).toEqual(['Alpha']);
      });

      it('follows the focused tab when items are reordered', async () => {
        const view = await focusBeta(routes);
        rerender(view, [routes[1], routes[0], routes[3]]);
        expect(stops().map((tab) => tab.textContent)).toEqual(['Beta']);
      });
    });

    it('renders no tabpanel and sets no aria-controls', () => {
      renderWithProviders(<Harness items={routes} />);
      expect(screen.queryByRole('tabpanel')).not.toBeInTheDocument();
      for (const tab of screen.getAllByRole('tab'))
        expect(tab).not.toHaveAttribute('aria-controls');
    });
  });

  describe('badge', () => {
    const badged: TabItem[] = [
      { key: 'a', label: 'Inbox', badge: 3 },
      { key: 'b', label: 'Sent' },
      { key: 'c', label: 'Spam', badge: 12 },
      { key: 'd', label: 'Empty', badge: 0 },
    ];

    it('shows the count, and names the tab with its accessible text', () => {
      renderWithProviders(<Harness items={badged} />);
      const inbox = screen.getByRole('tab', { name: 'Inbox 3 new' });
      expect(inbox).toHaveTextContent('3');
      expect(screen.getByText('3')).toBeVisible();
    });

    it('caps a large count visibly', () => {
      renderWithProviders(<Harness items={badged} />);
      expect(screen.getByText('9+')).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: 'Spam 12 new' })).toBeInTheDocument();
    });

    it('draws nothing for no badge or zero', () => {
      renderWithProviders(<Harness items={badged} />);
      expect(screen.getByRole('tab', { name: 'Sent' })).toHaveTextContent(/^Sent$/);
      expect(screen.getByRole('tab', { name: 'Empty' })).toHaveTextContent(/^Empty$/);
    });
  });
});
