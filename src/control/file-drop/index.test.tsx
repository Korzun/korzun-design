import { act, createEvent, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SurfaceDepthProvider } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/index.js';
import { FileDrop, defaultRejectionMessage } from './index.js';

const file = (name: string, type: string, size = 1) =>
  new File([new Uint8Array(size)], name, { type });
const epub = () => file('a.epub', 'application/epub+zip');
const png = () => file('a.png', 'image/png');

const drop = (target: Element, files: File[]) =>
  fireEvent.drop(target, { dataTransfer: { files, types: ['Files'] } });
// jsdom has no DragEvent, so fireEvent drops `relatedTarget`; set it by hand.
const leave = (target: Element, relatedTarget: EventTarget | null) => {
  const event = createEvent.dragLeave(target);
  Object.defineProperty(event, 'relatedTarget', { value: relatedTarget });
  fireEvent(target, event);
};
const inputOf = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="file"]')!;
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

const setup = (props: Partial<React.ComponentProps<typeof FileDrop>> = {}) => {
  const onFiles = vi.fn();
  const onReject = vi.fn();
  const view = renderWithProviders(
    <FileDrop label="Drop books here" onFiles={onFiles} onReject={onReject} {...props} />
  );
  return {
    onFiles,
    onReject,
    ...view,
    zone: screen.getByRole('button', { name: 'Drop books here' }),
  };
};

describe('FileDrop picker', () => {
  it('is a button named by its label', () => {
    const { zone } = setup({ hint: 'EPUB, up to 50 MB' });
    expect(zone).toHaveAccessibleDescription('EPUB, up to 50 MB');
  });

  it('opens the picker on click, Enter and Space', async () => {
    const user = userEvent.setup();
    const { container, zone } = setup();
    const click = vi.spyOn(inputOf(container), 'click');
    await user.click(zone);
    expect(click).toHaveBeenCalledTimes(1);
    zone.blur();
    await user.tab();
    expect(zone).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(click).toHaveBeenCalledTimes(2);
    await user.keyboard(' ');
    expect(click).toHaveBeenCalledTimes(3);
  });

  it('keeps the hidden input out of the tab order and the accessibility tree', () => {
    const { container } = setup();
    const input = inputOf(container);
    expect(input).toHaveAttribute('tabindex', '-1');
    expect(input).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('passes the chosen files to onFiles and resets the input so the same file can be chosen twice', () => {
    const { container, onFiles } = setup({ multiple: true });
    const input = inputOf(container);
    const a = epub();
    fireEvent.change(input, { target: { files: [a] } });
    expect(onFiles).toHaveBeenCalledWith([a]);
    expect(input.value).toBe('');
    fireEvent.change(input, { target: { files: [a] } });
    expect(onFiles).toHaveBeenCalledTimes(2);
  });

  it('passes accept and multiple to the input', () => {
    const { container } = setup({ accept: '.epub', multiple: true });
    expect(inputOf(container)).toHaveAttribute('accept', '.epub');
    expect(inputOf(container)).toHaveAttribute('multiple');
  });

  it('validates files chosen through the picker as it does drops', () => {
    const { container, onFiles, onReject } = setup({ accept: '.epub' });
    const p = png();
    fireEvent.change(inputOf(container), { target: { files: [p] } });
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith([p], 'type');
  });

  it('applies the count rule to picker picks as to drops', () => {
    const { container, onFiles, onReject } = setup();
    const picked = [epub(), png()];
    fireEvent.change(inputOf(container), { target: { files: picked } });
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith(picked, 'count');
  });

  it('has exactly its label as accessible name, without the hint', () => {
    const { zone } = setup({ hint: 'EPUB, up to 50 MB' });
    expect(zone).toHaveAccessibleName('Drop books here');
    expect(screen.getByRole('button')).toBe(zone);
  });
});

describe('FileDrop dragging', () => {
  it('sets data-dragging on drag enter and clears it on drag leave and drop', () => {
    const { zone, onFiles } = setup();
    expect(zone).not.toHaveAttribute('data-dragging');
    fireEvent.dragEnter(zone);
    expect(zone).toHaveAttribute('data-dragging');
    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveAttribute('data-dragging');
    fireEvent.dragEnter(zone);
    drop(zone, [epub()]);
    expect(zone).not.toHaveAttribute('data-dragging');
    expect(onFiles).toHaveBeenCalledTimes(1);
  });

  it('does not flicker when the drag moves over a child element', () => {
    const { zone } = setup();
    const label = screen.getByText('Drop books here');
    fireEvent.dragEnter(zone);
    // Moving onto a child: the child's enter fires before the zone's leave.
    fireEvent.dragEnter(label);
    leave(zone, label);
    expect(zone).toHaveAttribute('data-dragging');
    leave(label, document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('counts enters that land before a re-render: zone and child in one batch, then the zone leave', () => {
    const { zone } = setup();
    const label = screen.getByText('Drop books here');
    act(() => {
      fireEvent.dragEnter(zone);
      fireEvent.dragEnter(label);
    });
    leave(zone, label);
    expect(zone).toHaveAttribute('data-dragging');
    leave(label, document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('a leave to a known place outside the zone ends the drag however many enters were counted', () => {
    const { zone } = setup();
    const label = screen.getByText('Drop books here');
    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(label);
    leave(zone, document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('a leave with a null relatedTarget (Safari) does not flicker over a child', () => {
    const { zone } = setup();
    const label = screen.getByText('Drop books here');
    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(label);
    leave(zone, null);
    expect(zone).toHaveAttribute('data-dragging');
    leave(label, null);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('a child that unmounts mid-drag (no leave for it) does not leave the zone lit once the drag ends', () => {
    const Zone = ({ preview }: { preview: boolean }) => (
      <FileDrop label="Drop books here" onFiles={vi.fn()}>
        {preview && <span>Preview</span>}
      </FileDrop>
    );
    const { rerender } = renderWithProviders(<Zone preview />);
    const zone = screen.getByRole('button', { name: 'Drop books here' });
    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(screen.getByText('Preview'));
    rerender(<Zone preview={false} />);
    leave(zone, null);
    // One leave short, as a null target gives: still lit until the drag ends.
    expect(zone).toHaveAttribute('data-dragging');
    fireEvent.dragEnd(document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
    // The next drag starts from a clean count: one leave ends it.
    fireEvent.dragEnter(zone);
    leave(zone, null);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('a drop anywhere in the document ends the drag too', () => {
    const { zone } = setup();
    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(screen.getByText('Drop books here'));
    fireEvent.drop(document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('cancels dragover so the browser lets the drop through', () => {
    const { zone } = setup();
    const notCancelled = fireEvent.dragOver(zone, { dataTransfer: { types: ['Files'] } });
    expect(notCancelled).toBe(false);
  });

  it('ignores drags that carry no files', () => {
    const { zone } = setup();
    fireEvent.dragEnter(zone, { dataTransfer: { types: ['text/plain'] } });
    expect(zone).not.toHaveAttribute('data-dragging');
    expect(fireEvent.dragOver(zone, { dataTransfer: { types: ['text/plain'] } })).toBe(true);
  });

  it('draws the brand border and fill while dragging', () => {
    const { zone } = setup();
    expect(channels(getComputedStyle(zone).borderColor)).toEqual(
      channels(lightTheme.color.text.muted)
    );
    fireEvent.dragEnter(zone);
    const dragging = getComputedStyle(zone);
    expect(channels(dragging.borderColor)).toEqual(channels(lightTheme.color.brand.default));
    expect(channels(dragging.backgroundColor)).toEqual(channels(lightTheme.color.brand.light));
  });
});

describe('FileDrop drops', () => {
  it('passes dropped files that match accept to onFiles', () => {
    const { zone, onFiles, onReject } = setup({ accept: '.epub,application/epub+zip' });
    const a = epub();
    drop(zone, [a]);
    expect(onFiles).toHaveBeenCalledWith([a]);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('rejects a dropped file whose type is not accepted', () => {
    const { zone, onFiles, onReject } = setup({ accept: '.epub,application/epub+zip' });
    const p = png();
    drop(zone, [p]);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith([p], 'type');
  });

  it('matches extensions case-insensitively', () => {
    const { zone, onFiles } = setup({ accept: '.epub' });
    const upper = file('BOOK.EPUB', '');
    drop(zone, [upper]);
    expect(onFiles).toHaveBeenCalledWith([upper]);
  });

  it('matches exact MIME types and image/* wildcards', () => {
    const { zone, onFiles, onReject } = setup({ accept: 'image/*', multiple: true });
    const jpg = file('a.jpg', 'image/jpeg');
    const pdf = file('a.pdf', 'application/pdf');
    drop(zone, [jpg, pdf]);
    expect(onFiles).toHaveBeenCalledWith([jpg]);
    expect(onReject).toHaveBeenCalledWith([pdf], 'type');
  });

  it('tolerates spaces after the commas in accept', () => {
    const { zone, onFiles } = setup({ accept: '.epub, .pdf', multiple: true });
    const pdf = file('a.pdf', '');
    drop(zone, [epub(), pdf]);
    expect(onFiles).toHaveBeenCalledWith([expect.any(File), pdf]);
  });

  it('an empty accept accepts everything', () => {
    const { zone, onFiles, onReject } = setup({ accept: '', multiple: true });
    const files = [png(), epub()];
    drop(zone, files);
    expect(onFiles).toHaveBeenCalledWith(files);
    expect(onReject).not.toHaveBeenCalled();
  });

  it('an upper-case MIME type in accept matches the file type', () => {
    const { zone, onFiles } = setup({ accept: 'Application/PDF' });
    const pdf = file('a.bin', 'application/pdf');
    drop(zone, [pdf]);
    expect(onFiles).toHaveBeenCalledWith([pdf]);
  });

  it('accepts anything without accept', () => {
    const { zone, onFiles } = setup();
    const p = png();
    drop(zone, [p]);
    expect(onFiles).toHaveBeenCalledWith([p]);
  });

  it('rejects a file over maxSize and accepts one at it', () => {
    const { zone, onFiles, onReject } = setup({ maxSize: 10 });
    const big = file('big.epub', '', 11);
    drop(zone, [big]);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledWith([big], 'size');
    const exact = file('ok.epub', '', 10);
    drop(zone, [exact]);
    expect(onFiles).toHaveBeenCalledWith([exact]);
  });

  it('rejects two files without multiple, all of them, and passes none', () => {
    const { zone, onFiles, onReject } = setup();
    const both = [epub(), png()];
    drop(zone, both);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledWith(both, 'count');
  });

  it('accepts one file without multiple', () => {
    const { zone, onFiles } = setup();
    const a = epub();
    drop(zone, [a]);
    expect(onFiles).toHaveBeenCalledWith([a]);
  });

  it('with some valid and some invalid files, passes the valid ones and rejects the rest by reason', () => {
    const { zone, onFiles, onReject } = setup({
      accept: '.epub',
      multiple: true,
      maxSize: 10,
    });
    const good = file('good.epub', '', 5);
    const wrongType = png();
    const tooBig = file('big.epub', '', 11);
    drop(zone, [good, wrongType, tooBig]);
    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles).toHaveBeenCalledWith([good]);
    expect(onReject).toHaveBeenCalledTimes(2);
    expect(onReject).toHaveBeenCalledWith([wrongType], 'type');
    expect(onReject).toHaveBeenCalledWith([tooBig], 'size');
  });

  it('drops without onReject do not throw', () => {
    const onFiles = vi.fn();
    renderWithProviders(<FileDrop label="Zone" onFiles={onFiles} accept=".epub" />);
    expect(() => drop(screen.getByRole('button', { name: 'Zone' }), [png()])).not.toThrow();
  });
});

describe('FileDrop disabled', () => {
  it('is aria-disabled, opens no picker and ignores drops and drags', async () => {
    const user = userEvent.setup();
    const { container, zone, onFiles, onReject } = setup({ disabled: true });
    expect(zone).toHaveAttribute('aria-disabled', 'true');
    const click = vi.spyOn(inputOf(container), 'click');
    await user.click(zone);
    zone.focus();
    await user.keyboard('{Enter} ');
    expect(click).not.toHaveBeenCalled();
    fireEvent.dragEnter(zone);
    expect(zone).not.toHaveAttribute('data-dragging');
    drop(zone, [epub()]);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).not.toHaveBeenCalled();
  });

  it('still cancels dragover and drop so the browser never opens the file', () => {
    const { zone, onFiles, onReject } = setup({ disabled: true });
    const dataTransfer = { files: [epub()], types: ['Files'], dropEffect: 'copy' };
    // fireEvent returns false when the event was default-prevented.
    expect(fireEvent.dragOver(zone, { dataTransfer })).toBe(false);
    expect(dataTransfer.dropEffect).toBe('none');
    expect(fireEvent.drop(zone, { dataTransfer })).toBe(false);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).not.toHaveBeenCalled();
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('is not a tab stop while disabled, and is again once enabled', () => {
    const { zone, rerender } = setup({ disabled: true });
    expect(zone).toHaveAttribute('tabindex', '-1');
    expect(zone).not.toHaveAttribute('disabled');
    rerender(<FileDrop label="Drop books here" onFiles={vi.fn()} />);
    expect(zone).not.toHaveAttribute('tabindex');
  });

  it('a focused zone keeps focus when it turns disabled', () => {
    const { zone, rerender } = setup();
    zone.focus();
    rerender(<FileDrop label="Drop books here" onFiles={vi.fn()} disabled />);
    expect(zone).toHaveFocus();
  });

  it('toggling disabled mid-drag does not leave the zone stuck dragging, or the count off', () => {
    const { zone, rerender } = setup();
    fireEvent.dragEnter(zone);
    fireEvent.dragEnter(screen.getByText('Drop books here'));
    rerender(<FileDrop label="Drop books here" onFiles={vi.fn()} disabled />);
    rerender(<FileDrop label="Drop books here" onFiles={vi.fn()} />);
    expect(zone).not.toHaveAttribute('data-dragging');
    fireEvent.dragEnter(zone);
    expect(zone).toHaveAttribute('data-dragging');
    leave(zone, document.body);
    expect(zone).not.toHaveAttribute('data-dragging');
  });

  it('fades like a disabled Button', () => {
    const { zone } = setup({ disabled: true });
    expect(getComputedStyle(zone).opacity).toBe('0.5');
  });
});

describe('FileDrop content', () => {
  it('shows the label, the hint and custom children inside the zone', () => {
    const { zone } = setup({ hint: 'EPUB only', children: <span>Preview: a.epub</span> });
    expect(zone).toHaveTextContent('Drop books here');
    expect(zone).toHaveTextContent('EPUB only');
    expect(zone).toHaveTextContent('Preview: a.epub');
  });

  it('merges className last and forwards ref to the root', () => {
    const ref = createRef<HTMLButtonElement>();
    const { zone } = setup({ className: 'mine', ref });
    expect(zone).toHaveClass('mine');
    expect(ref.current).toBe(zone);
  });
});

describe('FileDrop corners follow surface depth', () => {
  it.each([
    ['no surface', undefined, '8px'],
    ['depth 0 (page)', 0, '16px'],
    ['depth 1 (card)', 1, '8px'],
    ['depth 2', 2, '4px'],
  ] as const)('%s', (_, depth, px) => {
    renderWithProviders(
      depth === undefined ? (
        <FileDrop label="Z" onFiles={() => {}} />
      ) : (
        <SurfaceDepthProvider depth={depth}>
          <FileDrop label="Z" onFiles={() => {}} />
        </SurfaceDepthProvider>
      )
    );
    expect(getComputedStyle(screen.getByRole('button', { name: 'Z' })).borderRadius).toBe(px);
  });
});

describe('FileDrop takeFirst', () => {
  it('passes the first valid file and rejects invalid ones by reason and the other valid ones as count', () => {
    const { zone, onFiles, onReject } = setup({ accept: '.epub', takeFirst: true });
    const bad = png();
    const first = file('one.epub', '');
    const second = file('two.epub', '');
    drop(zone, [bad, first, second]);
    expect(onFiles).toHaveBeenCalledTimes(1);
    expect(onFiles).toHaveBeenCalledWith([first]);
    expect(onReject).toHaveBeenCalledTimes(2);
    expect(onReject).toHaveBeenNthCalledWith(1, [bad], 'type');
    expect(onReject).toHaveBeenNthCalledWith(2, [second], 'count');
  });

  it('rejects size before count, and passes nothing when no file is valid', () => {
    const { zone, onFiles, onReject } = setup({ accept: '.epub', maxSize: 10, takeFirst: true });
    const bad = png();
    const big = file('big.epub', '', 11);
    drop(zone, [bad, big]);
    expect(onFiles).not.toHaveBeenCalled();
    expect(onReject).toHaveBeenNthCalledWith(1, [bad], 'type');
    expect(onReject).toHaveBeenNthCalledWith(2, [big], 'size');
    expect(onReject).toHaveBeenCalledTimes(2);
  });

  it('applies to picks too', () => {
    const { container, onFiles, onReject } = setup({ takeFirst: true });
    const a = epub();
    const b = png();
    fireEvent.change(inputOf(container), { target: { files: [a, b] } });
    expect(onFiles).toHaveBeenCalledWith([a]);
    expect(onReject).toHaveBeenCalledWith([b], 'count');
  });

  it('is ignored with multiple', () => {
    const { zone, onFiles, onReject } = setup({ multiple: true, takeFirst: true });
    const both = [epub(), png()];
    drop(zone, both);
    expect(onFiles).toHaveBeenCalledWith(both);
    expect(onReject).not.toHaveBeenCalled();
  });
});

describe('FileDrop showRejections', () => {
  it('shows nothing unless asked', () => {
    const { zone } = setup({ accept: '.epub' });
    drop(zone, [png()]);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('shows the message under the zone, linked by aria-describedby beside the hint, and clears it on the next accepted file', () => {
    const { zone } = setup({ accept: '.epub', hint: 'EPUB only', showRejections: true });
    drop(zone, [png()]);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Only .epub files can be added.');
    expect(zone).toHaveAccessibleDescription('EPUB only Only .epub files can be added.');
    drop(zone, [epub()]);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(zone).toHaveAccessibleDescription('EPUB only');
  });

  it('shows the first reason of a drop with several', () => {
    const { zone } = setup({ accept: '.epub', maxSize: 10, multiple: true, showRejections: true });
    drop(zone, [file('big.epub', '', 11), png()]);
    expect(screen.getByRole('alert')).toHaveTextContent('Only .epub files can be added.');
  });

  it('uses rejectionMessages over the defaults', () => {
    const { zone } = setup({
      showRejections: true,
      rejectionMessages: { count: 'One book at a time, please.' },
    });
    drop(zone, [epub(), png()]);
    expect(screen.getByRole('alert')).toHaveTextContent('One book at a time, please.');
  });
});

describe('defaultRejectionMessage', () => {
  it('builds the type message from accept', () => {
    expect(defaultRejectionMessage('type', { accept: '.epub' })).toBe(
      'Only .epub files can be added.'
    );
    expect(defaultRejectionMessage('type', { accept: 'image/*' })).toBe(
      'Only image files can be added.'
    );
    expect(defaultRejectionMessage('type', { accept: '.epub, application/pdf, image/*' })).toBe(
      'Only .epub, application/pdf or image files can be added.'
    );
    expect(defaultRejectionMessage('type', {})).toBe("This file type can't be added.");
  });

  it('builds the size message in MB, or KB under 1 MB', () => {
    expect(defaultRejectionMessage('size', { maxSize: 20 * 1024 * 1024 })).toBe(
      'Files must be 20 MB or smaller.'
    );
    expect(defaultRejectionMessage('size', { maxSize: 1.5 * 1024 * 1024 })).toBe(
      'Files must be 1.5 MB or smaller.'
    );
    expect(defaultRejectionMessage('size', { maxSize: 512 * 1024 })).toBe(
      'Files must be 512 KB or smaller.'
    );
  });

  it('builds the count message', () => {
    expect(defaultRejectionMessage('count', {})).toBe('Choose one file at a time.');
  });
});

describe('FileDrop variant="button"', () => {
  const setupButton = (props: Partial<React.ComponentProps<typeof FileDrop>> = {}) =>
    setup({
      variant: 'button',
      hint: 'Ignored hint',
      children: <span>Ignored child</span>,
      ...props,
    });

  it('renders a Button named by the label that opens the picker, without hint or children', async () => {
    const user = userEvent.setup();
    const { container, zone } = setupButton();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(container).not.toHaveTextContent('Ignored hint');
    expect(container).not.toHaveTextContent('Ignored child');
    const click = vi.spyOn(inputOf(container), 'click');
    await user.click(zone);
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('accepts a drop on the button and highlights while dragging', () => {
    const { zone, onFiles } = setupButton();
    const wrapper = zone.parentElement!;
    fireEvent.dragEnter(zone);
    expect(wrapper).toHaveAttribute('data-dragging');
    const a = epub();
    drop(zone, [a]);
    expect(wrapper).not.toHaveAttribute('data-dragging');
    expect(onFiles).toHaveBeenCalledWith([a]);
  });

  it('shares the checks and the rejection message with the zone', () => {
    const { zone, onReject } = setupButton({ accept: '.epub', showRejections: true });
    const p = png();
    drop(zone, [p]);
    expect(onReject).toHaveBeenCalledWith([p], 'type');
    expect(zone).toHaveAccessibleDescription('Only .epub files can be added.');
  });

  it('opens no picker and ignores drops while disabled', async () => {
    const user = userEvent.setup();
    const { container, zone, onFiles } = setupButton({ disabled: true });
    const click = vi.spyOn(inputOf(container), 'click');
    await user.click(zone);
    expect(click).not.toHaveBeenCalled();
    fireEvent.dragEnter(zone);
    expect(zone.parentElement).not.toHaveAttribute('data-dragging');
    drop(zone, [epub()]);
    expect(onFiles).not.toHaveBeenCalled();
  });

  it('takes the Button type: primary fills with the brand colour, the default does not', () => {
    const { zone, unmount } = setupButton();
    expect(channels(getComputedStyle(zone).backgroundColor)).not.toEqual(
      channels(lightTheme.color.brand.default)
    );
    unmount();
    const primary = setupButton({ buttonType: 'primary' }).zone;
    expect(channels(getComputedStyle(primary).backgroundColor)).toEqual(
      channels(lightTheme.color.brand.default)
    );
  });

  it('describes the Button by the rejection, and drops the description once a file is accepted', () => {
    const { zone } = setupButton({ accept: '.epub', showRejections: true });
    drop(zone, [png()]);
    expect(zone).toHaveAccessibleDescription('Only .epub files can be added.');
    drop(zone, [epub()]);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(zone).not.toHaveAttribute('aria-describedby');
    expect(zone).toHaveAccessibleDescription('');
  });

  it('passes ref to the Button root', () => {
    const ref = createRef<HTMLButtonElement>();
    const { zone } = setupButton({ ref });
    expect(ref.current).toBe(zone);
  });

  it("does not flicker when the drag moves over the Button's children", () => {
    const { zone } = setupButton();
    const wrapper = zone.parentElement!;
    const text = screen.getByText('Drop books here');
    act(() => {
      fireEvent.dragEnter(zone);
      fireEvent.dragEnter(text);
    });
    leave(zone, text);
    expect(wrapper).toHaveAttribute('data-dragging');
    // Back from the label to the Button: enter the Button, then leave the label.
    fireEvent.dragEnter(zone);
    leave(text, zone);
    expect(wrapper).toHaveAttribute('data-dragging');
    leave(zone, document.body);
    expect(wrapper).not.toHaveAttribute('data-dragging');
  });
});

describe('FileDrop test hook', () => {
  it('marks the hidden input with data-testid and resets it after a pick', async () => {
    const user = userEvent.setup();
    const { onFiles } = setup();
    const input = screen.getByTestId<HTMLInputElement>('file-drop-input');
    const a = epub();
    await user.upload(input, a);
    expect(onFiles).toHaveBeenCalledWith([a]);
    expect(input.value).toBe('');
    await user.upload(input, a);
    expect(onFiles).toHaveBeenCalledTimes(2);
  });
});

describe('FileDrop variant="button" drag ring', () => {
  it('rings the Button in the focus outline colour while a drag is over it', () => {
    renderWithProviders(<FileDrop variant="button" label="Upload" onFiles={vi.fn()} />);
    const button = screen.getByRole('button', { name: 'Upload' });
    fireEvent.dragEnter(button);
    expect(channels(getComputedStyle(button).outlineColor)).toEqual(
      channels(lightTheme.color.brand.outline)
    );
  });
});
