import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SurfaceDepthProvider } from '../../component/surface/index.js';
import { contrast, renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { PickList, type PickListItem } from './index.js';

const items: PickListItem[] = [
  { key: 'a', title: 'Alpha', description: 'First' },
  { key: 'b', title: 'Beta' },
  { key: 'c', title: 'Gamma', disabled: true },
  { key: 'd', title: 'Delta' },
];

const setup = (props: Partial<React.ComponentProps<typeof PickList>> = {}) => {
  const onPick = vi.fn();
  const view = renderWithProviders(
    <PickList items={items} onPick={onPick} ariaLabel="Letters" {...props} />
  );
  return { onPick, ...view };
};
const option = (name: string) => screen.getByRole('option', { name: new RegExp(name) });

const hexToRgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;

// `contrast` reads #RRGGBB only; two tokens are 3-digit shorthand.
const full = (hex: string) =>
  hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex;

// A token that is #RRGGBB or `rgba(r, g, b, a)`, composited over an opaque hex surface.
const blend = (top: string, under: string) => {
  const rgba = top.match(/rgba?\(([^)]+)\)/);
  const [r, g, b, a = 1] = rgba
    ? rgba[1].split(',').map(Number)
    : [1, 3, 5].map((i) => parseInt(top.slice(i, i + 2), 16));
  const below = [1, 3, 5].map((i) => parseInt(under.slice(i, i + 2), 16));
  return (
    '#' +
    [r, g, b]
      .map((v, i) => Math.round(v * a + below[i] * (1 - a)))
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
};

describe('PickList', () => {
  it('is a listbox named by ariaLabel with option rows', () => {
    setup();
    expect(screen.getByRole('listbox', { name: 'Letters' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(4);
    expect(option('Alpha')).toHaveAttribute('aria-selected', 'false');
  });

  it('has exactly one Tab stop, the first enabled row', () => {
    setup();
    const stops = screen.getAllByRole('option').filter((o) => o.tabIndex === 0);
    expect(stops).toEqual([option('Alpha')]);
  });

  it('Tab enters on the first row and moves with arrows, Home and End, skipping disabled', async () => {
    const user = userEvent.setup();
    const { onPick } = setup();
    await user.tab();
    expect(option('Alpha')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(option('Beta')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(option('Delta')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(option('Beta')).toHaveFocus();
    await user.keyboard('{End}');
    expect(option('Delta')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(option('Alpha')).toHaveFocus();
    expect(onPick).not.toHaveBeenCalled();
  });

  it('keeps the moved-to row as the Tab stop', async () => {
    const user = userEvent.setup();
    setup();
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(option('Beta').tabIndex).toBe(0);
    expect(option('Alpha').tabIndex).toBe(-1);
  });

  it('Enter, Space and a click each call onPick once with the key', async () => {
    const user = userEvent.setup();
    const { onPick } = setup();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onPick).toHaveBeenLastCalledWith('a');
    await user.keyboard('{ArrowDown} ');
    expect(onPick).toHaveBeenCalledTimes(2);
    expect(onPick).toHaveBeenLastCalledWith('b');
    await user.click(option('Delta'));
    expect(onPick).toHaveBeenCalledTimes(3);
    expect(onPick).toHaveBeenLastCalledWith('d');
  });

  it('ignores auto-repeat: holding Enter or Space picks once', async () => {
    const user = userEvent.setup();
    const { onPick } = setup();
    await user.tab();
    const row = option('Alpha');
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: 'Enter', repeat: true });
    fireEvent.keyDown(row, { key: ' ', repeat: true });
    expect(onPick).toHaveBeenCalledTimes(1);
  });

  it('does not pick a disabled row', async () => {
    const user = userEvent.setup();
    const { onPick } = setup();
    expect(option('Gamma')).toHaveAttribute('aria-disabled', 'true');
    await user.click(option('Gamma'));
    expect(onPick).not.toHaveBeenCalled();
  });

  it('hands the Tab stop to the first enabled row when the focused key goes', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    const { rerender } = renderWithProviders(
      <PickList items={items} onPick={onPick} ariaLabel="Letters" />
    );
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(option('Beta').tabIndex).toBe(0);
    rerender(
      <PickList items={[items[2], items[3], items[0]]} onPick={onPick} ariaLabel="Letters" />
    );
    expect(option('Delta').tabIndex).toBe(0);
    expect(option('Alpha').tabIndex).toBe(-1);
  });

  it('applies maxHeight inline with overflow-y auto', () => {
    setup({ maxHeight: '12rem' });
    const list = screen.getByRole('listbox');
    expect(list.style.maxHeight).toBe('12rem');
    expect(getComputedStyle(list).overflowY).toBe('auto');
  });

  it('shows empty when there are no items', () => {
    setup({ items: [], empty: 'No projects yet' });
    expect(screen.getByText('No projects yet')).toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('puts className on the list and ref on the ul', () => {
    const ref = createRef<HTMLUListElement>();
    setup({ className: 'extra', ref });
    expect(screen.getByRole('listbox')).toHaveClass('extra');
    expect(ref.current).toBe(screen.getByRole('listbox'));
  });

  describe('selectedKey', () => {
    it('marks that row aria-selected and the others false', () => {
      setup({ selectedKey: 'b' });
      expect(option('Beta')).toHaveAttribute('aria-selected', 'true');
      for (const name of ['Alpha', 'Gamma', 'Delta']) {
        expect(option(name)).toHaveAttribute('aria-selected', 'false');
      }
    });

    it('draws the selected row on brand.light, and no other row', () => {
      setup({ selectedKey: 'b' });
      const tint = getComputedStyle(option('Beta')).backgroundColor;
      expect(tint).toBe(hexToRgb(lightTheme.color.brand.light));
      expect(getComputedStyle(option('Alpha')).backgroundColor).not.toBe(tint);
    });

    it('starts the Tab stop at the selected row', async () => {
      const user = userEvent.setup();
      setup({ selectedKey: 'd' });
      expect(option('Delta').tabIndex).toBe(0);
      expect(option('Alpha').tabIndex).toBe(-1);
      await user.tab();
      expect(option('Delta')).toHaveFocus();
    });

    it('still lets the focused row take the Tab stop from the selected one', async () => {
      const user = userEvent.setup();
      setup({ selectedKey: 'd' });
      await user.tab();
      await user.keyboard('{ArrowUp}');
      expect(option('Beta').tabIndex).toBe(0);
      expect(option('Delta').tabIndex).toBe(-1);
    });

    it('falls back to the first enabled row for an unknown or disabled key', () => {
      const { unmount } = setup({ selectedKey: 'nope' });
      expect(option('Alpha').tabIndex).toBe(0);
      expect(screen.getAllByRole('option').every((o) => o.ariaSelected === 'false')).toBe(true);
      unmount();
      setup({ selectedKey: 'c' });
      expect(option('Alpha').tabIndex).toBe(0);
    });

    it('still calls onPick on Enter and click, for pick-then-confirm', async () => {
      const user = userEvent.setup();
      const { onPick } = setup({ selectedKey: 'b' });
      await user.tab();
      expect(option('Beta')).toHaveFocus();
      await user.keyboard('{Enter}');
      expect(onPick).toHaveBeenLastCalledWith('b');
      await user.click(option('Delta'));
      expect(onPick).toHaveBeenLastCalledWith('d');
    });

    it.each([
      ['light', lightTheme],
      ['dark', darkTheme],
    ] as const)('%s mode: title and description keep 4.5:1 on the brand.light row', (_m, theme) => {
      const row = blend(theme.color.brand.light, theme.color.bg.card);
      expect(contrast(full(theme.color.text.primary), row)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(full(theme.color.text.muted), row)).toBeGreaterThanOrEqual(4.5);
    });
  });

  describe('corners follow surface depth', () => {
    it.each([
      ['no surface', undefined, '8px'],
      ['depth 0', 0, '16px'],
      ['depth 2', 2, '4px'],
    ] as const)('%s', (_, depth, px) => {
      renderWithProviders(
        depth === undefined ? (
          <PickList items={items} onPick={() => {}} ariaLabel="L" />
        ) : (
          <SurfaceDepthProvider depth={depth}>
            <PickList items={items} onPick={() => {}} ariaLabel="L" />
          </SurfaceDepthProvider>
        )
      );
      expect(getComputedStyle(screen.getByRole('listbox')).borderRadius).toBe(px);
    });
  });
});
