import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { Card } from '../../component/card/index.js';
import { Space } from '../../component/space/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { Button } from '../button/index.js';
import { Popover } from '../popover/index.js';
import { Select } from '../select/index.js';
import { Modal } from './index.js';

let showModal: Mock<() => void>;
let close: Mock<() => void>;

beforeEach(() => {
  showModal = vi.fn<() => void>();
  close = vi.fn<() => void>();
  HTMLDialogElement.prototype.showModal = showModal;
  HTMLDialogElement.prototype.close = close;
});

const cancel = (container: HTMLElement) =>
  fireEvent(container.querySelector('dialog')!, new Event('cancel', { cancelable: true }));

const radiusOf = (name: string) =>
  getComputedStyle(screen.getByText(name).closest('button')!).borderRadius;

describe('Modal', () => {
  it('calls showModal when mounted open', () => {
    renderWithProviders(<Modal open onClose={() => {}} title="T" />);
    expect(showModal).toHaveBeenCalledOnce();
  });

  it('calls close when open turns false', () => {
    const { rerender } = renderWithProviders(<Modal open onClose={() => {}} title="T" />);
    rerender(<Modal open={false} onClose={() => {}} title="T" />);
    expect(close).toHaveBeenCalled();
  });

  it('Escape calls onClose', () => {
    const onClose = vi.fn();
    const { container } = renderWithProviders(<Modal open onClose={onClose} title="T" />);
    cancel(container);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('a backdrop press and release calls onClose', () => {
    const onClose = vi.fn();
    const { container } = renderWithProviders(<Modal open onClose={onClose} title="T" />);
    const dialog = container.querySelector('dialog')!;
    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('canDismiss={false} blocks Escape and backdrop', () => {
    const onClose = vi.fn();
    const { container } = renderWithProviders(
      <Modal open onClose={onClose} title="T" canDismiss={false} />
    );
    cancel(container);
    const dialog = container.querySelector('dialog')!;
    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('blocks Escape after canDismiss flips to false while open', () => {
    const onClose = vi.fn();
    const { container, rerender } = renderWithProviders(
      <Modal open onClose={onClose} title="T" canDismiss />
    );
    rerender(<Modal open onClose={onClose} title="T" canDismiss={false} />);
    cancel(container);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('names the dialog by its title', () => {
    // jsdom drops the name when the labelled dialog is closed (display: none), so open it as a browser would.
    showModal.mockImplementation(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    renderWithProviders(<Modal open onClose={() => {}} title="Fixes waiting" />);
    expect(screen.getByRole('dialog', { name: 'Fixes waiting', hidden: true })).toBeInTheDocument();
  });

  it('draws no footer bar without footer, and one with it', () => {
    const { container, rerender } = renderWithProviders(
      <Modal open onClose={() => {}} title="T">
        Body
      </Modal>
    );
    expect(container.querySelector('[data-modal-footer]')).toBeNull();
    rerender(
      <Modal open onClose={() => {}} title="T" footer={<span>Foot</span>}>
        Body
      </Modal>
    );
    expect(container.querySelector('[data-modal-footer]')).toHaveTextContent('Foot');
  });

  it('footer Buttons are 8px and an explicit radius wins', () => {
    renderWithProviders(
      <>
        <Button radius="modal">Standalone modal</Button>
        <Button radius="inset">Standalone inset</Button>
        <Button>Standalone default</Button>
        <Modal
          open
          onClose={() => {}}
          title="T"
          footer={
            <>
              <Button>Foot default</Button>
              <Button radius="inset">Foot inset</Button>
            </>
          }
        >
          <Button>Body default</Button>
        </Modal>
      </>
    );
    expect(radiusOf('Foot default')).toBe(radiusOf('Standalone modal'));
    expect(radiusOf('Foot inset')).toBe(radiusOf('Standalone inset'));
    expect(radiusOf('Body default')).toBe(radiusOf('Standalone modal'));
    expect(radiusOf('Standalone modal')).toBe('8px');
    expect(radiusOf('Standalone default')).toBe('16px');
  });

  it('body Buttons are 8px', () => {
    renderWithProviders(
      <Modal open onClose={() => {}} title="T">
        <Button>Body one</Button>
      </Modal>
    );
    expect(radiusOf('Body one')).toBe('8px');
  });

  it('a Modal inside a Card resets its contents to depth 1', () => {
    renderWithProviders(
      <Card title="Card">
        <Modal open onClose={() => {}} title="T">
          <Button>In dialog</Button>
        </Modal>
      </Card>
    );
    expect(radiusOf('In dialog')).toBe('8px');
  });

  it('nested footer Button still gets the modal radius', () => {
    renderWithProviders(
      <>
        <Button radius="modal">Standalone modal</Button>
        <Modal
          open
          onClose={() => {}}
          title="T"
          footer={
            <Space>
              <Button>Nested</Button>
            </Space>
          }
        />
      </>
    );
    expect(radiusOf('Nested')).toBe(radiusOf('Standalone modal'));
  });

  it.each([false, '', null])('renders no footer bar for footer=%j', (footer) => {
    const { container } = renderWithProviders(
      <Modal open onClose={() => {}} title="T" footer={footer as React.ReactNode} />
    );
    expect(container.querySelector('[data-modal-footer]')).toBeNull();
  });

  it('a Modal nested in a footer keeps its body Buttons at 8px', () => {
    renderWithProviders(
      <>
        <Button>Standalone default</Button>
        <Modal
          open
          onClose={() => {}}
          title="Outer"
          footer={
            <Modal open onClose={() => {}} title="Inner">
              <Button>Inner body</Button>
            </Modal>
          }
        />
      </>
    );
    expect(radiusOf('Inner body')).toBe('8px');
  });

  it('a click inside does not bubble to a clickable parent', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    renderWithProviders(
      <div onClick={spy}>
        <Modal open onClose={() => {}} title="T">
          <p>Inside</p>
        </Modal>
      </div>
    );
    await user.click(screen.getByText('Inside'));
    expect(spy).not.toHaveBeenCalled();
  });

  it('applies className to the dialog', () => {
    const { container } = renderWithProviders(
      <Modal open onClose={() => {}} title="T" className="custom" />
    );
    expect(container.querySelector('dialog')).toHaveClass('custom');
  });

  describe('layer stack', () => {
    beforeEach(() => {
      // Open as a browser would, so the dialog and its contents are rendered.
      showModal.mockImplementation(function (this: HTMLDialogElement) {
        this.setAttribute('open', '');
      });
    });

    const PopoverThenDialog = ({
      dialogOpen,
      onPopoverClose,
    }: {
      dialogOpen: boolean;
      onPopoverClose: () => void;
    }) => {
      const anchor = useRef<HTMLDivElement>(null);
      return (
        <>
          <div ref={anchor}>anchor</div>
          <Popover anchorRef={anchor} open onClose={onPopoverClose}>
            <div>popover content</div>
          </Popover>
          <Modal open={dialogOpen} onClose={() => {}} title="T">
            <p>Inside</p>
          </Modal>
        </>
      );
    };

    const setup = () => {
      const onPopoverClose = vi.fn();
      const { rerender } = renderWithProviders(
        <PopoverThenDialog dialogOpen={false} onPopoverClose={onPopoverClose} />
      );
      rerender(<PopoverThenDialog dialogOpen onPopoverClose={onPopoverClose} />);
      return onPopoverClose;
    };

    it('a Modal opened over an open Popover: Escape does not close the popover', () => {
      const onPopoverClose = setup();
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        screen.getByText('Inside').dispatchEvent(event);
      });
      expect(onPopoverClose).not.toHaveBeenCalled();
      // Not prevented, so a real browser's native cancel closes the Modal.
      expect(event.defaultPrevented).toBe(false);
    });

    it('a mousedown inside an open Modal does not close a popover beneath it', () => {
      const onPopoverClose = setup();
      fireEvent.mouseDown(screen.getByText('Inside'));
      expect(onPopoverClose).not.toHaveBeenCalled();
    });

    it('a Select list inside a Modal: first Escape closes the list, Modal onClose not called', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderWithProviders(
        <Modal open onClose={onClose} title="T">
          <Select
            name="genre"
            options={['Fantasy', 'Horror']}
            value={undefined}
            placeholder="Pick…"
          />
        </Modal>
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      const prevented: boolean[] = [];
      const record = (e: KeyboardEvent) => prevented.push(e.defaultPrevented);
      window.addEventListener('keydown', record);
      await user.keyboard('{Escape}');
      window.removeEventListener('keydown', record);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      // jsdom never turns keydown into a native cancel; a prevented keydown is
      // what stops a real browser's dialog cancel.
      expect(prevented).toEqual([true]);
      expect(onClose).not.toHaveBeenCalled();
    });
  });
});

describe('Modal footer slot', () => {
  it('a Space directly in the footer grows; a nested Space does not', () => {
    renderWithProviders(
      <Modal
        open
        onClose={() => {}}
        title="T"
        footer={
          <Space data-testid="outer" justify="between">
            <Space data-testid="inner" />
          </Space>
        }
      >
        Body
      </Modal>
    );
    expect(getComputedStyle(screen.getByTestId('outer')).flexGrow).toBe('1');
    expect(getComputedStyle(screen.getByTestId('inner')).flexGrow).toBe('0');
  });
});

describe('Modal without the dialog methods (jsdom)', () => {
  beforeEach(() => {
    // jsdom has no showModal/close; drop the stubs the file installs above.
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
  });

  it('opens with the open attribute, so getByRole finds it without hidden', () => {
    const { rerender } = renderWithProviders(
      <Modal open onClose={() => {}} title="Fixes waiting">
        Body
      </Modal>
    );
    const dialog = screen.getByRole('dialog', { name: 'Fixes waiting' });
    expect(dialog).toHaveAttribute('open');
    rerender(
      <Modal open={false} onClose={() => {}} title="Fixes waiting">
        Body
      </Modal>
    );
    expect(dialog).not.toHaveAttribute('open');
  });

  it('closing returns focus to the opener button', async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Review fixes</Button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title="Fixes waiting"
            keepMounted={false}
            footer={<Button onClick={() => setOpen(false)}>Done</Button>}
          />
        </>
      );
    };
    renderWithProviders(<Harness />);
    const opener = screen.getByRole('button', { name: 'Review fixes' });
    await user.click(opener);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('button', { name: 'Done' })).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  describe('focus ring on return', () => {
    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Review fixes</Button>
          <Modal
            open={open}
            onClose={() => setOpen(false)}
            title="Fixes waiting"
            footer={<Button onClick={() => setOpen(false)}>Done</Button>}
          />
        </>
      );
    };

    it('a pointer close returns focus with focusVisible false', async () => {
      const user = userEvent.setup();
      renderWithProviders(<Harness />);
      const opener = screen.getByRole('button', { name: 'Review fixes' });
      await user.click(opener);
      const focus = vi.spyOn(opener, 'focus');
      await user.click(screen.getByRole('button', { name: 'Done' }));
      expect(opener).toHaveFocus();
      expect(focus).toHaveBeenLastCalledWith({ focusVisible: false });
    });

    it('a keyboard close returns focus as usual, so the ring shows', async () => {
      const user = userEvent.setup();
      renderWithProviders(<Harness />);
      const opener = screen.getByRole('button', { name: 'Review fixes' });
      await user.click(opener);
      const focus = vi.spyOn(opener, 'focus');
      // A browser moves focus into the dialog on open; jsdom does not.
      screen.getByRole('button', { name: 'Done' }).focus();
      // jsdom turns no Escape into a cancel event, so send both, as a browser would.
      const dialog = screen.getByRole('dialog');
      fireEvent.keyDown(dialog, { key: 'Escape' });
      fireEvent(dialog, new Event('cancel', { cancelable: true }));
      expect(opener).toHaveFocus();
      expect(focus).toHaveBeenCalled();
      expect(focus).not.toHaveBeenCalledWith({ focusVisible: false });
    });
  });

  it('keepMounted={false} renders no title, body or footer while closed', () => {
    renderWithProviders(
      <Modal
        open={false}
        onClose={() => {}}
        title="Title text"
        footer={<span>Footer text</span>}
        keepMounted={false}
      >
        Body text
      </Modal>
    );
    expect(document.querySelector('dialog')).toBeInTheDocument();
    expect(screen.queryByText('Title text')).toBeNull();
    expect(screen.queryByText('Body text')).toBeNull();
    expect(screen.queryByText('Footer text')).toBeNull();
  });

  it('keepMounted (default) keeps the content mounted while closed', () => {
    renderWithProviders(
      <Modal open={false} onClose={() => {}} title="Title text">
        Body text
      </Modal>
    );
    expect(screen.getByText('Body text')).toBeInTheDocument();
  });

  it('keepMounted={false} resets child state between opens', async () => {
    const user = userEvent.setup();
    const Counter = () => {
      const [n, setN] = useState(0);
      return <Button onClick={() => setN((v) => v + 1)}>{`Count ${n}`}</Button>;
    };
    const { rerender } = renderWithProviders(
      <Modal open onClose={() => {}} title="T" keepMounted={false}>
        <Counter />
      </Modal>
    );
    await user.click(screen.getByRole('button', { name: 'Count 0' }));
    expect(screen.getByRole('button', { name: 'Count 1' })).toBeInTheDocument();
    rerender(
      <Modal open={false} onClose={() => {}} title="T" keepMounted={false}>
        <Counter />
      </Modal>
    );
    rerender(
      <Modal open onClose={() => {}} title="T" keepMounted={false}>
        <Counter />
      </Modal>
    );
    expect(screen.getByRole('button', { name: 'Count 0' })).toBeInTheDocument();
  });

  it('caps the dialog height and scrolls only the body', () => {
    renderWithProviders(
      <Modal open onClose={() => {}} title="T">
        Body text
      </Modal>
    );
    const dialog = screen.getByRole('dialog');
    expect(getComputedStyle(dialog).maxHeight).not.toBe('');
    expect(getComputedStyle(dialog).maxHeight).not.toBe('none');
    expect(getComputedStyle(dialog).overflowY).toBe('hidden');
    const body = screen.getByText('Body text');
    expect(getComputedStyle(body).overflowY).toBe('auto');
    expect(getComputedStyle(body).minHeight).toBe('0px');
  });
});
