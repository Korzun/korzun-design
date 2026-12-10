import { screen } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { PixelBackground } from './index.js';

// jsdom has no canvas: the field is not drawn, so these cover the markup and
// the box. Drawing, scaling and the cursor are in pixel-background.layout.test.tsx.
// getContext is stubbed to the null a browser without canvas returns, which jsdom
// would otherwise log as not implemented.
beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

const canvas = () => screen.getByTestId('pixel-background-canvas');

describe('PixelBackground', () => {
  it('renders its children over the canvas, which is hidden from assistive technology', () => {
    renderWithProviders(
      <PixelBackground>
        <button type="button">Sign in</button>
      </PixelBackground>
    );
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(canvas()).toHaveAttribute('aria-hidden', 'true');
    expect(canvas().parentElement?.firstElementChild).toBe(canvas());
  });

  it('is not focusable and adds nothing to the tab order', () => {
    renderWithProviders(<PixelBackground />);
    expect(canvas()).not.toHaveAttribute('tabindex');
    expect(canvas().parentElement).not.toHaveAttribute('tabindex');
  });

  it('draws nothing and does not throw where there is no 2D canvas', () => {
    expect(() => renderWithProviders(<PixelBackground colors={['red', 'blue']} />)).not.toThrow();
    expect((canvas() as HTMLCanvasElement).width).toBe(300);
  });

  it('puts className on the root', () => {
    renderWithProviders(<PixelBackground className="custom" />);
    expect(canvas().parentElement).toHaveClass('custom');
  });

  it('ref is the root element', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(<PixelBackground ref={ref} />);
    expect(ref.current).toBe(canvas().parentElement);
  });

  it('fixed pins the canvas, not the root', () => {
    renderWithProviders(<PixelBackground fixed />);
    expect(getComputedStyle(canvas()).position).toBe('fixed');
    expect(getComputedStyle(canvas().parentElement!).position).toBe('relative');
  });

  it('the canvas fills the root behind its children', () => {
    renderWithProviders(<PixelBackground />);
    const style = getComputedStyle(canvas());
    expect(style.position).toBe('absolute');
    expect(style.zIndex).toBe('-1');
    expect(style.pointerEvents).toBe('none');
    expect(getComputedStyle(canvas().parentElement!).isolation).toBe('isolate');
  });
});
