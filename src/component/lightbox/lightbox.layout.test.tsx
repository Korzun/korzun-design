// Real layout (headless Chromium): a click on the dark area beside a picture that was
// scaled down to fit is a backdrop click. The figure is as wide as the picture's
// natural width, wider than the picture once it shrinks to fit the height, so its
// empty sides must let the click through to the <dialog>. jsdom lays nothing out,
// so this lives here rather than in index.test.tsx.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page as browser, userEvent } from 'vitest/browser';

import { renderWithProviders } from '../../test-utils.js';
import { Lightbox } from './index.js';

afterEach(cleanup);

// A tall cover, far larger than the viewport, so it shrinks to fit the height.
const TALL =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500"><rect width="1000" height="1500" fill="#7a4b1c"/></svg>'
  );

const loaded = async (image: HTMLImageElement) => {
  if (!image.complete) await new Promise((resolve) => image.addEventListener('load', resolve));
};

describe('Lightbox backdrop', () => {
  beforeEach(() => browser.viewport(1280, 800));

  it('closes on a click beside a picture scaled down to fit', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Lightbox open onClose={onClose} src={TALL} alt="Cover" caption="Dune, first edition" />
    );
    const dialog = screen.getByRole('dialog');
    const image = screen.getByRole<HTMLImageElement>('img', { name: 'Cover' });
    await loaded(image);
    const box = image.getBoundingClientRect();
    // The precondition: the picture is narrower than its natural width.
    expect(box.width).toBeLessThan(1000);

    const y = box.top + box.height / 2;
    for (const x of [box.left - 40, box.right + 40]) {
      expect(document.elementFromPoint(x, y)).toBe(dialog);
    }
    const rect = dialog.getBoundingClientRect();
    await userEvent.click(dialog, {
      position: { x: box.left - 40 - rect.left, y: y - rect.top },
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('still takes clicks on the picture and the caption', async () => {
    const onClose = vi.fn();
    renderWithProviders(
      <Lightbox open onClose={onClose} src={TALL} alt="Cover" caption="Dune, first edition" />
    );
    const image = screen.getByRole<HTMLImageElement>('img', { name: 'Cover' });
    await loaded(image);
    const caption = screen.getByText('Dune, first edition');
    for (const element of [image, caption]) {
      const { left, top, width, height } = element.getBoundingClientRect();
      expect(element.contains(document.elementFromPoint(left + width / 2, top + height / 2))).toBe(
        true
      );
      await userEvent.click(element);
    }
    expect(onClose).not.toHaveBeenCalled();
  });
});
