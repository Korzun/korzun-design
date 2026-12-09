// Real layout (headless Chromium): a Checkbox, and a RadioGroup option, take their row's
// baseline from the label's text, ticked or not. Before, an empty box (unticked) put the
// row on the box's bottom edge and a ticked one on the tick's, so a checkbox in a line of
// text sat off that text and the line changed height as it was ticked. jsdom has no
// layout, so this lives here rather than in index.test.tsx.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { RadioGroup } from '../radio-group/index.js';
import { Checkbox } from './index.js';

afterEach(cleanup);

/**
 * The baseline of the line that `el` holds text in: an empty inline-block's bottom edge
 * sits on its line's baseline whatever the font, so one is put in and read.
 */
const baselineIn = (el: Element): number => {
  const marker = document.createElement('span');
  marker.style.display = 'inline-block';
  el.append(marker);
  const at = marker.getBoundingClientRect().bottom;
  marker.remove();
  return at;
};

const line = (checked: boolean) => (
  <div data-testid="line">
    <span data-testid="word">Word</span>{' '}
    <Checkbox label="Remember me" checked={checked} onChange={() => {}} />
  </div>
);

describe('Checkbox in a line of text', () => {
  it.each([false, true])('sits on the text baseline (checked: %s)', (checked) => {
    renderWithProviders(line(checked));
    const offset =
      baselineIn(screen.getByText('Remember me')) - baselineIn(screen.getByTestId('word'));
    expect(Math.abs(offset)).toBeLessThan(0.5);
  });

  it('keeps the line the same height when ticked', () => {
    const { rerender } = renderWithProviders(line(false));
    const before = screen.getByTestId('line').getBoundingClientRect().height;
    rerender(line(true));
    expect(screen.getByTestId('line').getBoundingClientRect().height).toBe(before);
  });
});

describe('RadioGroup', () => {
  const group = (value: string) => (
    <div data-testid="group">
      <RadioGroup
        label="Pick"
        value={value}
        onChange={() => {}}
        options={[
          { value: 'a', label: 'Option A' },
          { value: 'b', label: 'Option B' },
        ]}
      />
    </div>
  );

  it('keeps its height and its rows when an option is selected', () => {
    const { rerender } = renderWithProviders(group(''));
    const rows = () =>
      screen.getAllByRole('radio').map((r) => r.closest('label')!.getBoundingClientRect().height);
    const before = {
      height: screen.getByTestId('group').getBoundingClientRect().height,
      rows: rows(),
    };
    rerender(group('b'));
    expect(screen.getByTestId('group').getBoundingClientRect().height).toBe(before.height);
    expect(rows()).toEqual(before.rows);
  });

  it.each(['', 'a'])('an option row takes its baseline from its label (value: "%s")', (value) => {
    renderWithProviders(group(value));
    const row = screen.getByText('Option A').closest('label')!;
    // Baseline-align a word with the row: the word lands on whatever the row reports as
    // its baseline, so the two match only if that is the label's.
    const probe = document.createElement('div');
    probe.style.display = 'flex';
    probe.style.alignItems = 'baseline';
    const word = document.createElement('span');
    word.textContent = 'Word';
    row.parentElement!.insertBefore(probe, row);
    probe.append(word, row);
    const offset = baselineIn(screen.getByText('Option A')) - baselineIn(word);
    expect(Math.abs(offset)).toBeLessThan(0.5);
  });
});
