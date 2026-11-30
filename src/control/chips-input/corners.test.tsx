import { describe, expect, it } from 'vitest';

import { SurfaceDepthProvider } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { ChipsInput } from './index.js';

// md (8px) with no surface, as before; lg on the page, sm two or more levels in.
const cases: [string, number | undefined, string][] = [
  ['no surface', undefined, '8px'],
  ['depth 0 (page)', 0, '16px'],
  ['depth 1 (card)', 1, '8px'],
  ['depth 2', 2, '4px'],
  ['depth 3', 3, '4px'],
];
const atDepth = (depth: number | undefined, ui: React.ReactElement) =>
  renderWithProviders(
    depth === undefined ? ui : <SurfaceDepthProvider depth={depth}>{ui}</SurfaceDepthProvider>
  );
const radius = (el: Element) => getComputedStyle(el).borderRadius;

const chipPx: Record<string, string> = { '16px': '8px', '8px': '4px', '4px': '4px' };

describe('ChipsInput corners follow surface depth', () => {
  it.each(cases)('%s: row, box, and chips one step down', (_, depth, px) => {
    const { container, getByText } = atDepth(
      depth,
      <ChipsInput
        name="s"
        label="Subjects"
        layout="horizontal"
        value={['Fiction']}
        onChange={() => {}}
        suggestions={[]}
      />
    );
    expect(radius(container.firstElementChild!)).toBe(px);
    // The text sits in the chip's label span; its parent is the chip.
    const chip = getByText('Fiction').parentElement!;
    expect(radius(chip.parentElement!)).toBe(px);
    expect(radius(chip)).toBe(chipPx[px]);
  });
});

// On the page the chips and text clear the lg corner: 16px in (1rem), 8px (0.5rem) elsewhere.
describe('ChipsInput insets its chips from the corner on a page', () => {
  it.each([
    ['no surface', undefined, '0.5rem'],
    ['depth 0 (page)', 0, '1rem'],
    ['depth 1 (card)', 1, '0.5rem'],
  ] as const)('%s', (_, depth, inset) => {
    const { getByText } = atDepth(
      depth,
      <ChipsInput name="s" value={['Fiction']} onChange={() => {}} suggestions={[]} />
    );
    expect(getComputedStyle(getByText('Fiction').parentElement!.parentElement!).paddingLeft).toBe(
      inset
    );
  });
});
