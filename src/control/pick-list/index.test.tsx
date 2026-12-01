import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SurfaceDepthProvider } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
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
