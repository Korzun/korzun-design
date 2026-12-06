// Real focus (headless Chromium): closing a Modal by the pointer gives focus back
// to the opener without a focus ring, and closing it from the keyboard keeps the
// ring. jsdom has no `:focus-visible`, so this lives here rather than in
// index.test.tsx. Safari is why the hook passes `focusVisible: false`; Chromium
// already leaves the ring off a pointer close, so this guards the keyboard case
// and that the pointer case stays ringless.
import { cleanup, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import { renderWithProviders } from '../../test-utils.js';
import { Button } from '../button/index.js';
import { TextInput } from '../text-input/index.js';
import { Modal } from './index.js';

afterEach(cleanup);

const Harness = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="link" onClick={() => setOpen(true)}>
        Regenerate
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Regenerate codes"
        footer={<Button onClick={() => setOpen(false)}>Cancel</Button>}
      >
        <TextInput name="password" label="Password" value={undefined} />
      </Modal>
    </>
  );
};

const ringed = (element: Element) => element.matches(':focus-visible');

describe('Modal focus on close', () => {
  it('a Cancel click after typing returns focus to the opener with no ring', async () => {
    renderWithProviders(<Harness />);
    const opener = screen.getByRole('button', { name: 'Regenerate' });
    await userEvent.click(opener);
    await userEvent.type(screen.getByLabelText('Password'), 'abc');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(document.activeElement).toBe(opener);
    expect(ringed(opener)).toBe(false);
  });

  it('Escape returns focus to the opener with the ring', async () => {
    renderWithProviders(<Harness />);
    const opener = screen.getByRole('button', { name: 'Regenerate' });
    await userEvent.click(opener);
    await userEvent.keyboard('{Escape}');
    expect(document.activeElement).toBe(opener);
    expect(ringed(opener)).toBe(true);
  });
});
