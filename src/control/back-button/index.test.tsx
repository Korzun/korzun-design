import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { BackButton } from './index.js';

function LibraryProbe() {
  const state = useLocation().state as { restoreScroll?: boolean } | null;
  return (
    <div>
      <div>Library page</div>
      {state?.restoreScroll && <div>restore requested</div>}
    </div>
  );
}

function renderAt(to: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/from" element={<BackButton to={to} />} />
      <Route path="/library" element={<LibraryProbe />} />
    </Routes>,
    { initialEntries: ['/from'] }
  );
}

describe('BackButton', () => {
  it('renders a button labelled "Back"', () => {
    renderAt('/library');
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
  });

  it('navigates to the `to` path when clicked', async () => {
    const user = userEvent.setup();
    renderAt('/library');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('Library page')).toBeInTheDocument();
  });

  it('navigates on Enter key', async () => {
    const user = userEvent.setup();
    renderAt('/library');
    screen.getByRole('button', { name: 'Back' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Library page')).toBeInTheDocument();
  });

  it('asks the destination to restore its scroll position', async () => {
    const user = userEvent.setup();
    renderAt('/library');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText('restore requested')).toBeInTheDocument();
  });
});

describe('BackButton className', () => {
  it('adds the class to the button', () => {
    renderWithProviders(<BackButton to="/library" className="placed" />, {
      initialEntries: ['/from'],
    });
    expect(screen.getByRole('button', { name: 'Back' })).toHaveClass('placed');
  });

  it('navigates on Space', async () => {
    const user = userEvent.setup();
    renderAt('/library');
    screen.getByRole('button', { name: 'Back' }).focus();
    await user.keyboard(' ');
    expect(screen.getByText('Library page')).toBeInTheDocument();
  });
});

describe('BackButton ariaLabel', () => {
  it('names the button after its destination', () => {
    renderWithProviders(<BackButton to="/library" ariaLabel="Back to Library" />, {
      initialEntries: ['/from'],
    });
    expect(screen.getByRole('button', { name: 'Back to Library' })).toBeInTheDocument();
  });
});
