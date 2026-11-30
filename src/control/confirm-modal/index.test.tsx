// client/src/control/confirm-modal/index.test.tsx
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { Button } from '../button/index.js';
import { TextInput } from '../text-input/index.js';
import { ConfirmModal } from './index.js';

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = vi.fn();
  HTMLDialogElement.prototype.close = vi.fn();
});

describe('ConfirmModal', () => {
  it('renders the title and children', () => {
    const { container } = renderWithProviders(
      <ConfirmModal isOpen title="Delete book">
        <p>Are you sure?</p>
      </ConfirmModal>
    );
    expect(container.textContent).toContain('Delete book');
    expect(container.textContent).toContain('Are you sure?');
  });

  it('calls onConfirm when the confirm button is clicked', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<ConfirmModal isOpen onConfirm={onConfirm} confirmText="Yes, delete" />);
    await user.click(screen.getByRole('button', { name: 'Yes, delete', hidden: true }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('calls onCancel when the cancel button is clicked', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    renderWithProviders(<ConfirmModal isOpen onCancel={onCancel} cancelText="No, keep it" />);
    await user.click(screen.getByRole('button', { name: 'No, keep it', hidden: true }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('renders default button labels when no custom text is given', () => {
    renderWithProviders(<ConfirmModal isOpen />);
    expect(screen.getByRole('button', { name: 'Confirm', hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel', hidden: true })).toBeInTheDocument();
  });

  it('dismisses on Escape (cancel event) when idle', () => {
    const onCancel = vi.fn();
    const { container } = renderWithProviders(<ConfirmModal isOpen onCancel={onCancel} />);
    fireEvent(container.querySelector('dialog')!, new Event('cancel', { cancelable: true }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('ignores Escape while the action is loading', () => {
    const onCancel = vi.fn();
    const { container } = renderWithProviders(<ConfirmModal isOpen loading onCancel={onCancel} />);
    fireEvent(container.querySelector('dialog')!, new Event('cancel', { cancelable: true }));
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('disables the confirm button when confirmDisabled is set', () => {
    renderWithProviders(<ConfirmModal isOpen confirmDisabled />);
    expect(screen.getByRole('button', { name: 'Confirm', hidden: true })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('does not call onConfirm when confirmDisabled and the button is clicked', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<ConfirmModal isOpen onConfirm={onConfirm} confirmDisabled />);
    await user.click(screen.getByRole('button', { name: 'Confirm', hidden: true }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('leaves the confirm button enabled by default', () => {
    renderWithProviders(<ConfirmModal isOpen />);
    expect(screen.getByRole('button', { name: 'Confirm', hidden: true })).not.toHaveAttribute(
      'aria-disabled'
    );
  });

  it('is named by its title', () => {
    // jsdom drops the name when the labelled dialog is closed (display: none), so open it as a browser would.
    vi.mocked(HTMLDialogElement.prototype.showModal).mockImplementationOnce(function (
      this: HTMLDialogElement
    ) {
      this.setAttribute('open', '');
    });
    renderWithProviders(<ConfirmModal isOpen title="Delete book" />);
    expect(screen.getByRole('dialog', { name: 'Delete book', hidden: true })).toBeInTheDocument();
  });

  it('footer buttons keep the modal radius', () => {
    renderWithProviders(
      <>
        <ConfirmModal isOpen />
        <Button type="text" radius="modal">
          Standalone
        </Button>
      </>
    );
    const radiusOf = (name: string) =>
      getComputedStyle(screen.getByText(name).closest('[role="button"]')!).borderRadius;
    expect(radiusOf('Cancel')).toBe(radiusOf('Standalone'));
  });
});

describe('ConfirmModal form mode', () => {
  afterEach(() => vi.restoreAllMocks());

  const confirmButton = (name = 'Confirm') => screen.getByRole('button', { name, hidden: true });
  const field = () => screen.getByRole('textbox', { hidden: true });

  it('confirms once when Enter is pressed in a field', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(
      <ConfirmModal isOpen form onConfirm={onConfirm}>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    await user.type(field(), 'x{Enter}');
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('confirms once when the submit button is clicked', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(
      <ConfirmModal isOpen form onConfirm={onConfirm}>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    await user.click(confirmButton());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it.each([['confirmDisabled'], ['loading']])('Enter calls nothing with %s', async (prop) => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(
      <ConfirmModal isOpen form onConfirm={onConfirm} {...{ [prop]: true }}>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    await user.type(field(), 'x{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it.each([['confirmDisabled'], ['loading']])(
    'Confirm is aria-disabled, off the tab order and not natively disabled with %s',
    (prop) => {
      renderWithProviders(
        <ConfirmModal isOpen form {...{ [prop]: true }}>
          <TextInput name="reason" label="Reason" value={undefined} />
        </ConfirmModal>
      );
      const button = confirmButton();
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAttribute('tabindex', '-1');
      expect(button).not.toHaveAttribute('disabled');
    }
  );

  it('a focused Confirm keeps focus when it turns loading', () => {
    const { rerender } = renderWithProviders(
      <ConfirmModal isOpen form>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    confirmButton().focus();
    rerender(
      <ConfirmModal isOpen form loading>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    expect(confirmButton()).toHaveFocus();
  });

  it('the submit handler alone does nothing while Confirm is blocked', () => {
    const onConfirm = vi.fn();
    const { container } = renderWithProviders(
      <ConfirmModal isOpen form confirmDisabled onConfirm={onConfirm}>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    // Bypasses the button: a submit that arrives some other way still must not confirm.
    const event = new Event('submit', { bubbles: true, cancelable: true });
    container.querySelector('form')!.dispatchEvent(event);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it('gives each modal its own form id, and Confirm names its form', () => {
    const { container } = renderWithProviders(
      <>
        <ConfirmModal isOpen form confirmText="First">
          <TextInput name="a" label="A" value={undefined} />
        </ConfirmModal>
        <ConfirmModal isOpen form confirmText="Second">
          <TextInput name="b" label="B" value={undefined} />
        </ConfirmModal>
      </>
    );
    const [one, two] = Array.from(container.querySelectorAll('form'));
    expect(one.id).not.toBe('');
    expect(one.id).not.toBe(two.id);
    expect(confirmButton('First')).toHaveAttribute('form', one.id);
    expect(confirmButton('Second')).toHaveAttribute('form', two.id);
  });

  it('a plain (non-form) Confirm has no form attribute', () => {
    renderWithProviders(<ConfirmModal isOpen />);
    expect(confirmButton()).not.toHaveAttribute('form');
  });

  it('treats an empty confirmPhrase as unset: no field, not form mode', () => {
    const { container } = renderWithProviders(<ConfirmModal isOpen confirmPhrase="" />);
    expect(screen.queryByRole('textbox', { hidden: true })).toBeNull();
    expect(container.querySelector('form')).toBeNull();
    expect(confirmButton()).not.toHaveAttribute('aria-disabled');
  });

  it('keeps focus in the phrase field when it turns read-only while loading', () => {
    const { rerender } = renderWithProviders(<ConfirmModal isOpen confirmPhrase="DELETE" />);
    field().focus();
    rerender(<ConfirmModal isOpen loading confirmPhrase="DELETE" />);
    expect(field()).toHaveFocus();
    expect(field()).toHaveAttribute('readonly');
    expect(field()).not.toBeDisabled();
  });

  it('does not pull focus back to the phrase field on a rerender', () => {
    const { rerender } = renderWithProviders(
      <ConfirmModal isOpen confirmPhrase="DELETE">
        <input aria-label="Reason" />
      </ConfirmModal>
    );
    expect(screen.getByLabelText(/Type .DELETE. to confirm/)).toHaveFocus();
    screen.getByLabelText('Reason').focus();
    rerender(
      <ConfirmModal isOpen confirmPhrase="DELETE" danger>
        <input aria-label="Reason" />
      </ConfirmModal>
    );
    expect(screen.getByLabelText('Reason')).toHaveFocus();
  });

  it('does not submit the page form natively', () => {
    const { container } = renderWithProviders(
      <ConfirmModal isOpen form>
        <TextInput name="reason" label="Reason" value={undefined} />
      </ConfirmModal>
    );
    const form = container.querySelector('form')!;
    const event = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('shows a labelled phrase field and keeps Confirm disabled until it matches exactly', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<ConfirmModal isOpen confirmPhrase="DELETE" onConfirm={onConfirm} />);
    const input = screen.getByLabelText('Type "DELETE" to confirm', { selector: 'input' });
    expect(confirmButton()).toHaveAttribute('aria-disabled', 'true');
    await user.type(input, 'delete');
    expect(confirmButton()).toHaveAttribute('aria-disabled', 'true');
    await user.clear(input);
    await user.type(input, 'DELETE');
    expect(confirmButton()).not.toHaveAttribute('aria-disabled');
    await user.click(confirmButton());
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('Enter in the phrase field confirms once only after it matches', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(<ConfirmModal isOpen confirmPhrase="DELETE" onConfirm={onConfirm} />);
    await user.type(field(), 'DELET{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
    await user.type(field(), 'E{Enter}');
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('stays disabled while loading even when the phrase matches', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    renderWithProviders(
      <ConfirmModal isOpen loading confirmPhrase="DELETE" onConfirm={onConfirm} />
    );
    await user.type(field(), 'DELETE{Enter}');
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('clears the phrase when the modal closes and reopens', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<ConfirmModal isOpen confirmPhrase="DELETE" />);
    await user.type(field(), 'DELETE');
    expect(confirmButton()).not.toHaveAttribute('aria-disabled');
    rerender(<ConfirmModal isOpen={false} confirmPhrase="DELETE" />);
    rerender(<ConfirmModal isOpen confirmPhrase="DELETE" />);
    expect(field()).toHaveValue('');
    expect(confirmButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('focuses the phrase field when the modal opens', () => {
    const { rerender } = renderWithProviders(
      <ConfirmModal isOpen={false} confirmPhrase="DELETE">
        <Button onClick={() => {}}>Earlier focusable</Button>
      </ConfirmModal>
    );
    rerender(
      <ConfirmModal isOpen confirmPhrase="DELETE">
        <Button onClick={() => {}}>Earlier focusable</Button>
      </ConfirmModal>
    );
    expect(field()).toHaveFocus();
  });

  it('focuses the phrase field, not an input the body brings itself', () => {
    const { rerender } = renderWithProviders(
      <ConfirmModal isOpen={false} confirmPhrase="DELETE">
        <input aria-label="Reason" />
      </ConfirmModal>
    );
    rerender(
      <ConfirmModal isOpen confirmPhrase="DELETE">
        <input aria-label="Reason" />
      </ConfirmModal>
    );
    expect(screen.getByLabelText(/Type .DELETE. to confirm/)).toHaveFocus();
    expect(screen.getByLabelText('Reason')).not.toHaveFocus();
  });

  it('Enter in the phrase field does not cancel', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    renderWithProviders(<ConfirmModal isOpen confirmPhrase="OK" onCancel={onCancel} />);
    await user.type(field(), 'OK{Enter}');
    expect(onCancel).not.toHaveBeenCalled();
  });
});

describe('ConfirmModal keepMounted', () => {
  beforeEach(() => {
    // jsdom has no showModal/close; drop the stubs the file installs above.
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal;
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close;
  });
  afterEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
  });

  it('keepMounted={false} renders no title, body or buttons while closed', () => {
    renderWithProviders(
      <ConfirmModal isOpen={false} keepMounted={false} title="Delete book">
        <p>Are you sure?</p>
      </ConfirmModal>
    );
    expect(document.querySelector('dialog')).toBeInTheDocument();
    expect(screen.queryByText('Delete book')).toBeNull();
    expect(screen.queryByText('Are you sure?')).toBeNull();
    expect(screen.queryByRole('button', { hidden: true })).toBeNull();
  });

  it('keepMounted={false} resets state in the body between opens', async () => {
    const user = userEvent.setup();
    const Reason = () => <input aria-label="Reason" />;
    const { rerender } = renderWithProviders(
      <ConfirmModal isOpen keepMounted={false}>
        <Reason />
      </ConfirmModal>
    );
    await user.type(screen.getByLabelText('Reason'), 'dup');
    expect(screen.getByLabelText('Reason')).toHaveValue('dup');
    rerender(
      <ConfirmModal isOpen={false} keepMounted={false}>
        <Reason />
      </ConfirmModal>
    );
    rerender(
      <ConfirmModal isOpen keepMounted={false}>
        <Reason />
      </ConfirmModal>
    );
    expect(screen.getByLabelText('Reason')).toHaveValue('');
  });
});
