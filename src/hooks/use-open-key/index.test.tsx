import { fireEvent, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode, useEffect, useState } from 'react';
import { describe, expect, it } from 'vitest';

import { Modal } from '../../control/modal/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { useOpenKey } from './index.js';

describe('useOpenKey', () => {
  it('starts at 0, adds 1 on each false to true transition, and holds otherwise', () => {
    const { result, rerender } = renderHook(({ open }) => useOpenKey(open), {
      initialProps: { open: false },
    });
    expect(result.current).toBe(0);
    rerender({ open: true });
    expect(result.current).toBe(1);
    rerender({ open: true });
    expect(result.current).toBe(1);
    rerender({ open: false });
    expect(result.current).toBe(1);
    rerender({ open: true });
    expect(result.current).toBe(2);
  });

  it('counts once per open under StrictMode, which renders twice', () => {
    const { result, rerender } = renderHook(({ open }) => useOpenKey(open), {
      initialProps: { open: false },
      wrapper: StrictMode,
    });
    expect(result.current).toBe(0);
    rerender({ open: true });
    expect(result.current).toBe(1);
    rerender({ open: false });
    rerender({ open: true });
    expect(result.current).toBe(2);
  });

  it('counts a hook that mounts open as the first open', () => {
    const { result } = renderHook(() => useOpenKey(true));
    expect(result.current).toBe(1);
  });

  it('computes the key in the same render, with no extra pass for the caller', () => {
    const seen: number[] = [];
    const { rerender } = renderHook(
      ({ open }) => {
        const key = useOpenKey(open);
        useEffect(() => {
          seen.push(key);
        }, [key]);
        return key;
      },
      { initialProps: { open: false } }
    );
    rerender({ open: true });
    // One committed render per key, none with the new `open` and the old key.
    expect(seen).toEqual([0, 1]);
  });
});

function EditDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [note, setNote] = useState('');
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit"
      footer={<span data-testid="footer">Footer sees: {note || 'empty'}</span>}
    >
      <button type="button" onClick={() => setNote('typed')}>
        Type
      </button>
    </Modal>
  );
}

function Host() {
  const [open, setOpen] = useState(false);
  const key = useOpenKey(open);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Opener
      </button>
      <EditDialog key={key} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

describe('useOpenKey with a Modal', () => {
  it('resets state shared with the footer between opens and returns focus to the opener', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Host />);
    const opener = screen.getByRole('button', { name: 'Opener' });
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Type' }));
    expect(screen.getByTestId('footer')).toHaveTextContent('Footer sees: typed');
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
    await user.click(opener);
    expect(screen.getByTestId('footer')).toHaveTextContent('Footer sees: empty');
  });
});
