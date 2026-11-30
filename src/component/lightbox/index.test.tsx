import { act, fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { Button } from '../../control/button/index.js';
import { Menu } from '../../control/menu/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/index.js';
import { Lightbox } from './index.js';

let showModal: Mock<() => void>;
let close: Mock<() => void>;

beforeEach(() => {
  // Open as a browser would, so the dialog and its contents are rendered and named.
  showModal = vi.fn<() => void>(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  });
  close = vi.fn<() => void>(function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  });
  HTMLDialogElement.prototype.showModal = showModal;
  HTMLDialogElement.prototype.close = close;
});

// A real Escape press makes the browser fire `cancel` on the open dialog, which is what
// `useModal` listens for. jsdom has no such behaviour (userEvent's Escape only dispatches
// keydown), so the event is dispatched by hand: it is the browser's half of the contract.
const cancel = (dialog: HTMLElement) =>
  fireEvent(dialog, new Event('cancel', { cancelable: true }));

const SRC = '/cover.jpg';

// 'rgb(r, g, b)' or 'rgba(r, g, b, a)' as numbers; hex as its channels.
const channels = (color: string): number[] => {
  if (color.startsWith('#')) {
    const hex =
      color.length === 4 ? [...color.slice(1)].map((c) => c + c).join('') : color.slice(1);
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number);
};

const luminance = ([r, g, b]: number[]) => {
  const [lr, lg, lb] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr! + 0.7152 * lg! + 0.0722 * lb!;
};

const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('Lightbox', () => {
  it('shows a dialog named by alt, holding the image', () => {
    renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover of Dune" />);
    const dialog = screen.getByRole('dialog', { name: 'Cover of Dune' });
    const image = screen.getByRole('img', { name: 'Cover of Dune' });
    expect(dialog).toContainElement(image);
    expect(image).toHaveAttribute('src', SRC);
  });

  it('names the dialog by the caption text when given, keeping alt on the image', () => {
    renderWithProviders(
      <Lightbox
        open
        onClose={() => {}}
        src={SRC}
        alt="Cover of Dune"
        caption={<em>Dune, first edition</em>}
      />
    );
    expect(screen.getByRole('dialog', { name: 'Dune, first edition' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Cover of Dune' })).toBeInTheDocument();
    expect(screen.getByText('Dune, first edition')).toBeVisible();
  });

  it('shows no dialog while closed, and loads no image', () => {
    renderWithProviders(<Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('img', { hidden: true })).toBeNull();
  });

  it('opens and closes the native dialog with open', () => {
    const { rerender } = renderWithProviders(
      <Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />
    );
    expect(showModal).not.toHaveBeenCalled();
    rerender(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
    expect(showModal).toHaveBeenCalledOnce();
    rerender(<Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />);
    expect(close).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('Escape calls onClose', () => {
    const onClose = vi.fn();
    renderWithProviders(<Lightbox open onClose={onClose} src={SRC} alt="Cover" />);
    cancel(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('Escape is intercepted, so the browser never closes the dialog behind React', () => {
    renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
    const event = new Event('cancel', { cancelable: true });
    fireEvent(screen.getByRole('dialog'), event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('a backdrop click calls onClose', () => {
    const onClose = vi.fn();
    renderWithProviders(<Lightbox open onClose={onClose} src={SRC} alt="Cover" />);
    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('a click on the image or the caption does not close it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(
      <Lightbox open onClose={onClose} src={SRC} alt="Cover" caption="Dune, first edition" />
    );
    await user.click(screen.getByRole('img', { name: 'Cover' }));
    await user.click(screen.getByText('Dune, first edition'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('a click inside does not reach a clickable parent', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    renderWithProviders(
      <div onClick={spy}>
        <Lightbox open onClose={() => {}} src={SRC} alt="Cover" />
      </div>
    );
    await user.click(screen.getByRole('img', { name: 'Cover' }));
    expect(spy).not.toHaveBeenCalled();
  });

  it('the Close button calls onClose and has focus on open', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<Lightbox open onClose={onClose} src={SRC} alt="Cover" />);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button).toHaveFocus();
    await user.click(button);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('draws a white focus ring on :focus-visible, and not at rest', () => {
    // jsdom does not match :focus-visible, so read the rule the browser would apply.
    renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
    const button = screen.getByRole('button', { name: 'Close' });
    const rules = [...document.styleSheets].flatMap((s) => [...s.cssRules]) as CSSStyleRule[];
    const focusRule = rules.find(
      (r) =>
        r.selectorText?.includes(':focus-visible') &&
        button.matches(r.selectorText.replace(':focus-visible', ''))
    );
    expect(channels(focusRule?.style.outlineColor ?? '')).toEqual([255, 255, 255]);
    expect(getComputedStyle(button).outlineWidth).toBe('2px');
    expect(channels(getComputedStyle(button).outlineColor)).not.toEqual([255, 255, 255]);
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('caption text meets 4.5:1 on the backdrop in the %s theme, over even a white page', (_, t) => {
    // The backdrop is translucent black: over a white page it is the lightest it can get.
    const [r, g, b, a] = channels(t.color.overlay.backdrop);
    const over = [r, g, b].map((c) => c * (a ?? 1) + 255 * (1 - (a ?? 1)));
    const text = channels(t.color.text.onPrimary);
    expect(contrast(text, over)).toBeGreaterThanOrEqual(4.5);
  });

  it('draws the caption in white on a see-through frame, so the backdrop shows', () => {
    renderWithProviders(
      <Lightbox open onClose={() => {}} src={SRC} alt="Cover" caption="Dune, first edition" />
    );
    expect(channels(getComputedStyle(screen.getByRole('dialog')).color)).toEqual([255, 255, 255]);
    expect(getComputedStyle(screen.getByRole('dialog')).backgroundColor).toBe('rgba(0, 0, 0, 0)');
  });

  it('frames the dialog over the whole viewport and centres the figure', () => {
    renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
    const dialog = getComputedStyle(screen.getByRole('dialog'));
    expect(dialog.display).toBe('flex');
    expect(dialog.alignItems).toBe('center');
    expect(dialog.justifyContent).toBe('center');
    expect(dialog.width).toBe('100%');
    expect(dialog.height).toBe('100%');
    expect(dialog.maxWidth).toBe('none');
    expect(dialog.maxHeight).toBe('none');
  });

  it('keeps the caption inside the figure and no wider than it', () => {
    renderWithProviders(
      <Lightbox open onClose={() => {}} src={SRC} alt="Cover" caption="Dune, first edition" />
    );
    const caption = getComputedStyle(screen.getByText('Dune, first edition'));
    expect(caption.maxWidth).toBe('100%');
    expect(caption.textAlign).toBe('center');
    expect(getComputedStyle(screen.getByRole('figure')).flexDirection).toBe('column');
  });

  it('sizes the picture to fit 90vw by 90vh and keeps its ratio', () => {
    renderWithProviders(
      <Lightbox open onClose={() => {}} src={SRC} alt="Cover" caption="Dune, first edition" />
    );
    const figure = screen.getByRole('figure');
    const image = getComputedStyle(screen.getByRole('img'));
    expect(getComputedStyle(figure).maxWidth).toBe('90vw');
    expect(getComputedStyle(figure).maxHeight).toBe('90vh');
    expect(image.maxWidth).toBe('100%');
    expect(image.width).toBe('auto');
    expect(image.height).toBe('auto');
    expect(image.objectFit).toBe('contain');
  });

  describe('scroll lock', () => {
    const root = document.documentElement;
    afterEach(() => {
      root.style.overflow = '';
    });

    it('hides page overflow while open and restores it on close', () => {
      const { rerender } = renderWithProviders(
        <Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />
      );
      expect(root.style.overflow).toBe('');
      rerender(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
      expect(root.style.overflow).toBe('hidden');
      rerender(<Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />);
      expect(root.style.overflow).toBe('');
    });

    it('restores the previous value rather than clearing it', () => {
      root.style.overflow = 'scroll';
      const { rerender } = renderWithProviders(
        <Lightbox open onClose={() => {}} src={SRC} alt="Cover" />
      );
      expect(root.style.overflow).toBe('hidden');
      rerender(<Lightbox open={false} onClose={() => {}} src={SRC} alt="Cover" />);
      expect(root.style.overflow).toBe('scroll');
    });

    it('restores it when unmounted while open', () => {
      root.style.overflow = 'auto';
      const { unmount } = renderWithProviders(
        <Lightbox open onClose={() => {}} src={SRC} alt="Cover" />
      );
      expect(root.style.overflow).toBe('hidden');
      unmount();
      expect(root.style.overflow).toBe('auto');
    });

    it('stops touch scrolling and scroll chaining on the frame', () => {
      renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" />);
      const dialog = getComputedStyle(screen.getByRole('dialog'));
      expect(dialog.touchAction).toBe('none');
      expect(dialog.overscrollBehavior).toBe('contain');
    });
  });

  it('applies className to the dialog', () => {
    renderWithProviders(
      <Lightbox open onClose={() => {}} src={SRC} alt="Cover" className="custom" />
    );
    expect(screen.getByRole('dialog')).toHaveClass('custom');
  });

  describe('layer stack', () => {
    const MenuThenLightbox = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
      <>
        <Menu
          trigger={(p) => <Button {...p}>Actions</Button>}
          items={[{ label: 'Rename', onClick: () => {} }]}
        />
        <Lightbox open={open} onClose={onClose} src={SRC} alt="Cover" />
      </>
    );

    it('over an open Menu, Escape closes the lightbox and leaves the menu open', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      const { rerender } = renderWithProviders(<MenuThenLightbox open={false} onClose={onClose} />);
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      expect(screen.getByRole('menu')).toBeInTheDocument();
      rerender(<MenuThenLightbox open onClose={onClose} />);

      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });
      act(() => {
        screen.getByRole('button', { name: 'Close' }).dispatchEvent(event);
      });
      // The menu below ignores it; not prevented, so the browser's native cancel closes the lightbox.
      expect(screen.getByRole('menu')).toBeInTheDocument();
      expect(event.defaultPrevented).toBe(false);
      cancel(screen.getByRole('dialog'));
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('a press inside the lightbox does not close the menu beneath it', async () => {
      const user = userEvent.setup();
      const { rerender } = renderWithProviders(
        <MenuThenLightbox open={false} onClose={() => {}} />
      );
      await user.click(screen.getByRole('button', { name: 'Actions' }));
      rerender(<MenuThenLightbox open onClose={() => {}} />);
      fireEvent.mouseDown(screen.getByRole('img', { name: 'Cover' }));
      expect(screen.getByRole('menu')).toBeInTheDocument();
    });
  });

  it('works controlled from a thumbnail', async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Enlarge</Button>
          <Lightbox open={open} onClose={() => setOpen(false)} src={SRC} alt="Cover" />
        </>
      );
    };
    renderWithProviders(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Enlarge' }));
    expect(screen.getByRole('dialog', { name: 'Cover' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Lightbox prop parity', () => {
  it('forwards ref to the dialog, which still opens', () => {
    const ref = createRef<HTMLDialogElement>();
    renderWithProviders(<Lightbox open onClose={() => {}} src={SRC} alt="Cover" ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('dialog', { name: 'Cover' }));
    expect(showModal).toHaveBeenCalledTimes(1);
  });
});
