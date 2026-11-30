import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CopyIcon } from './copy.js';
import { DownloadIcon } from './download.js';
import { EyeOffIcon } from './eye-off.js';
import { EyeIcon } from './eye.js';

// Copy, Download, Eye and EyeOff are stroke icons with no test of their own.
describe.each([
  ['CopyIcon', CopyIcon],
  ['DownloadIcon', DownloadIcon],
  ['EyeIcon', EyeIcon],
  ['EyeOffIcon', EyeOffIcon],
])('%s', (_name, Icon) => {
  it('renders an svg that strokes in currentColor and is unfilled', () => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg')!;
    expect(svg).not.toBeNull();
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('fill')).toBe('none');
  });

  it('defaults to 24x24 and honours width and height', () => {
    const { container, rerender } = render(<Icon />);
    expect(container.querySelector('svg')!.getAttribute('width')).toBe('24');
    rerender(<Icon width={14} height={16} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('height')).toBe('16');
  });

  it('puts className on the svg, and none by default', () => {
    const { container, rerender } = render(<Icon />);
    expect(container.querySelector('svg')!.getAttribute('class')).toBe('');
    rerender(<Icon className="my-icon" />);
    expect(container.querySelector('svg')!.getAttribute('class')).toBe('my-icon');
  });

  it('is not hidden from assistive tech unless asked, and passes the accessible-name props', () => {
    const { container, rerender } = render(<Icon />);
    const plain = container.querySelector('svg')!;
    expect(plain.hasAttribute('aria-hidden')).toBe(false);
    expect(plain.hasAttribute('role')).toBe(false);
    rerender(<Icon aria-hidden="true" />);
    expect(container.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    rerender(<Icon role="img" aria-label="Open" />);
    const named = container.querySelector('svg')!;
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Open');
  });

  it('strokes 2 wide with round caps and honours stroke and strokeWidth', () => {
    const { container, rerender } = render(<Icon />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.getAttribute('stroke-linecap')).toBe('round');
    expect(svg.getAttribute('stroke-linejoin')).toBe('round');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    rerender(<Icon stroke="red" strokeWidth={1} />);
    const custom = container.querySelector('svg')!;
    expect(custom.getAttribute('stroke')).toBe('red');
    expect(custom.getAttribute('stroke-width')).toBe('1');
  });
});
