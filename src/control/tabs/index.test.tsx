import { screen } from '@testing-library/react';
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
    expect(getComputedStyle(screen.getByRole('tab', { name: 'Alpha' })).outlineOffset).toBe('-2px');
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

  describe('with content', () => {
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
