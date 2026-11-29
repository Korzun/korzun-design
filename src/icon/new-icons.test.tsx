import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CopyIcon } from './copy.js';
import { DownloadIcon } from './download.js';
import { EyeOffIcon } from './eye-off.js';
import { EyeIcon } from './eye.js';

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
});
