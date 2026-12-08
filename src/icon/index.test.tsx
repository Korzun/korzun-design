import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as icon from './index.js';

describe('@korzun/design/icon', () => {
  it('exports only what Tabler does not draw: the spinner, the emoji icons and the prop helpers', () => {
    expect(Object.keys(icon).sort()).toEqual([
      'HandLoveYouEmojiIcon',
      'HandOkEmojiIcon',
      'HandPeaceEmojiIcon',
      'HandsClapEmojiIcon',
      'SpinnerIcon',
      'ThumbDownEmojiIcon',
      'defaultFilledIconProps',
      'defaultStrokeIconProps',
    ]);
  });
});

describe.each([
  ['HandLoveYouEmojiIcon', icon.HandLoveYouEmojiIcon, '\u{1F91F}'],
  ['HandOkEmojiIcon', icon.HandOkEmojiIcon, '\u{1F44C}'],
  ['HandPeaceEmojiIcon', icon.HandPeaceEmojiIcon, '✌️'],
  ['HandsClapEmojiIcon', icon.HandsClapEmojiIcon, '\u{1F44F}'],
  ['ThumbDownEmojiIcon', icon.ThumbDownEmojiIcon, '\u{1F44E}'],
])('%s', (_name, Icon, glyph) => {
  it('masks its emoji over currentColor and ignores fill and stroke', () => {
    const { container } = render(<Icon fill="red" stroke="red" strokeWidth={3} />);
    const svg = container.querySelector('svg')!;
    expect(container.querySelector('mask text')!.textContent).toBe(glyph);
    expect(svg.hasAttribute('stroke')).toBe(false);
    expect(svg.hasAttribute('fill')).toBe(false);
    expect(svg.getAttribute('width')).toBe('24');
  });

  it('gives each instance its own mask id', () => {
    const { container } = render(
      <>
        <Icon />
        <Icon />
      </>
    );
    const [a, b] = container.querySelectorAll('mask');
    expect(a.id).not.toBe(b.id);
  });
});

describe('SpinnerIcon', () => {
  it('draws an unfilled quarter arc that takes stroke and strokeWidth', () => {
    const { container } = render(<icon.SpinnerIcon stroke="red" strokeWidth={3} />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('stroke')).toBe('red');
    expect(svg.getAttribute('stroke-width')).toBe('3');
    expect(svg.querySelector('path')!.getAttribute('d')).toBe('M12,1 C18,1 23,6 23,12');
  });
});
