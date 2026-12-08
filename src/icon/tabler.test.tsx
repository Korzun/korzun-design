import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as filled from './filled/index.js';
import * as outline from './outline/index.js';
import { tablerFilledIcon, tablerStrokeIcon } from './tabler.js';

const entries = (set: Record<string, unknown>) =>
  Object.entries(set) as [string, (props: object) => React.ReactNode][];

describe('Tabler sets', () => {
  it('export every icon of Tabler 3.56.0, each named after its file', () => {
    expect(entries(outline)).toHaveLength(5543);
    expect(entries(filled)).toHaveLength(1373);
    for (const [name] of entries(outline)) expect(name).toMatch(/^[A-Z][A-Za-z0-9]*Icon$/);
    for (const [name] of entries(filled)) expect(name).toMatch(/^[A-Z][A-Za-z0-9]*FilledIcon$/);
    expect(outline.HomeIcon).toBeTypeOf('function');
    expect(filled.HomeFilledIcon).toBeTypeOf('function');
  });

  it('render every outline icon as a stroked, unfilled svg with paths', () => {
    for (const [name, Icon] of entries(outline)) {
      const { container, unmount } = render(<Icon />);
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('stroke'), name).toBe('currentColor');
      expect(svg.getAttribute('fill'), name).toBe('none');
      expect(svg.querySelectorAll('path').length, name).toBeGreaterThan(0);
      unmount();
    }
  });

  it('render every filled icon as a currentColor fill with no stroke', () => {
    for (const [name, Icon] of entries(filled)) {
      const { container, unmount } = render(<Icon />);
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('fill'), name).toBe('currentColor');
      expect(svg.hasAttribute('stroke'), name).toBe(false);
      expect(svg.querySelectorAll('path').length, name).toBeGreaterThan(0);
      unmount();
    }
  });

  it('keep the attributes a path sets for itself', () => {
    // 84 outline icons draw a dot with fill="currentColor" on its path.
    const Dot = tablerStrokeIcon('DotIcon', ['M1 1h2', ['M5 5h1', { fill: 'currentColor' }]]);
    const { container } = render(<Dot />);
    const [plain, dot] = container.querySelectorAll('path');
    expect(plain.getAttribute('d')).toBe('M1 1h2');
    expect(plain.hasAttribute('fill')).toBe(false);
    expect(dot.getAttribute('fill')).toBe('currentColor');
  });

  it('name the component for React devtools', () => {
    expect(outline.HomeIcon.displayName).toBe('HomeIcon');
    expect(filled.HomeFilledIcon.displayName).toBe('HomeFilledIcon');
  });
});

describe.each([
  ['tablerStrokeIcon', tablerStrokeIcon('TestIcon', ['M1 1h2'])],
  ['tablerFilledIcon', tablerFilledIcon('TestFilledIcon', ['M1 1h2'])],
])('%s', (_name, Icon) => {
  it('defaults to 24x24 and honours width, height and className', () => {
    const { container, rerender } = render(<Icon />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('height')).toBe('24');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.getAttribute('class')).toBe('');
    rerender(<Icon width={14} height={16} className="my-icon" />);
    const sized = container.querySelector('svg')!;
    expect(sized.getAttribute('width')).toBe('14');
    expect(sized.getAttribute('height')).toBe('16');
    expect(sized.getAttribute('class')).toBe('my-icon');
  });

  it('is not hidden from assistive tech unless asked, and passes the accessible-name props', () => {
    const { container, rerender } = render(<Icon />);
    const plain = container.querySelector('svg')!;
    expect(plain.hasAttribute('aria-hidden')).toBe(false);
    expect(plain.hasAttribute('role')).toBe(false);
    rerender(<Icon aria-hidden="true" role="img" aria-label="Open" />);
    const named = container.querySelector('svg')!;
    expect(named.getAttribute('aria-hidden')).toBe('true');
    expect(named.getAttribute('role')).toBe('img');
    expect(named.getAttribute('aria-label')).toBe('Open');
  });
});

describe('tablerStrokeIcon', () => {
  it('strokes 2 wide with round caps and honours stroke and strokeWidth', () => {
    const Icon = tablerStrokeIcon('TestIcon', ['M1 1h2']);
    const { container, rerender } = render(<Icon />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.getAttribute('stroke-linecap')).toBe('round');
    expect(svg.getAttribute('stroke-linejoin')).toBe('round');
    rerender(<Icon stroke="red" strokeWidth={1} />);
    const custom = container.querySelector('svg')!;
    expect(custom.getAttribute('stroke')).toBe('red');
    expect(custom.getAttribute('stroke-width')).toBe('1');
  });
});

describe('tablerFilledIcon', () => {
  it('ignores stroke and strokeWidth and honours fill', () => {
    const Icon = tablerFilledIcon('TestFilledIcon', ['M1 1h2']);
    const { container } = render(<Icon stroke="red" strokeWidth={3} fill="blue" />);
    const svg = container.querySelector('svg')!;
    expect(svg.hasAttribute('stroke')).toBe(false);
    expect(svg.hasAttribute('stroke-width')).toBe(false);
    expect(svg.getAttribute('fill')).toBe('blue');
  });
});
