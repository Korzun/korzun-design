import { screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { CheckFilledIcon } from '../../icon/filled/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { Timeline } from './index.js';

// jsdom returns computed colours as rgb(); compare channel lists.
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
  return (color.match(/[\d.]+/g) ?? []).map(Number);
};

const items = [
  { key: 'a', title: 'Published', meta: '2 hours ago', description: 'Went live on the site.' },
  { key: 'b', title: 'Reviewed', tone: 'success' as const },
  { key: 'c', title: 'Drafted', tone: 'warning' as const, icon: CheckFilledIcon },
];

describe('Timeline', () => {
  it('renders an ordered list with one item per entry holding title, meta and description', () => {
    renderWithProviders(<Timeline items={items} />);
    const list = screen.getByRole('list');
    expect(list.tagName).toBe('OL');
    const rows = within(list).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByText('Published')).toBeTruthy();
    expect(within(rows[0]).getByText('2 hours ago')).toBeTruthy();
    expect(within(rows[0]).getByText('Went live on the site.')).toBeTruthy();
    expect(within(rows[1]).getByText('Reviewed')).toBeTruthy();
  });

  it('colours each node from its tone, neutral by default', () => {
    renderWithProviders(<Timeline items={items} />);
    const nodes = screen.getAllByTestId('timeline-node');
    expect(channels(getComputedStyle(nodes[0]).color)).toEqual(
      channels(lightTheme.color.chip.neutral.text)
    );
    expect(channels(getComputedStyle(nodes[1]).color)).toEqual(
      channels(lightTheme.color.chip.success.text)
    );
    expect(channels(getComputedStyle(nodes[2]).color)).toEqual(
      channels(lightTheme.color.chip.warning.text)
    );
  });

  it('draws the dot filled with the node colour', () => {
    renderWithProviders(<Timeline items={[{ key: 'a', title: 'One', tone: 'danger' }]} />);
    const dot = screen.getByTestId('timeline-node').firstElementChild as HTMLElement;
    expect(channels(getComputedStyle(dot).backgroundColor)).toEqual(
      channels(lightTheme.color.chip.danger.text)
    );
  });

  it('draws the icon in place of the dot, hidden from assistive technology', () => {
    renderWithProviders(<Timeline items={items} />);
    const nodes = screen.getAllByTestId('timeline-node');
    expect(nodes[0].querySelector('svg')).toBeNull();
    const svg = nodes[2].querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
    expect(nodes[2].children).toHaveLength(1);
  });

  it('joins each item to the next with a connector, and the last has none', () => {
    renderWithProviders(<Timeline items={items} />);
    const rows = screen.getAllByRole('listitem');
    expect(within(rows[0]).queryAllByTestId('timeline-connector')).toHaveLength(1);
    expect(within(rows[1]).queryAllByTestId('timeline-connector')).toHaveLength(1);
    expect(within(rows[2]).queryAllByTestId('timeline-connector')).toHaveLength(0);
  });

  it('keeps links in the title, meta and description reachable', () => {
    renderWithProviders(
      <Timeline
        items={[
          {
            key: 'a',
            title: <a href="/t">Title link</a>,
            meta: <a href="/m">Meta link</a>,
            description: <a href="/d">Description link</a>,
          },
        ]}
      />
    );
    expect(screen.getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Title link',
      'Meta link',
      'Description link',
    ]);
  });

  it('puts className on the list', () => {
    renderWithProviders(<Timeline items={items} className="mine" />);
    expect(screen.getByRole('list').classList.contains('mine')).toBe(true);
  });

  it('hides the whole rail (dots, icons and connectors) from assistive technology', () => {
    renderWithProviders(<Timeline items={items} />);
    for (const node of screen.getAllByTestId('timeline-node')) {
      expect(node.closest('[aria-hidden="true"]')).not.toBeNull();
    }
    for (const line of screen.getAllByTestId('timeline-connector')) {
      expect(line.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  });

  it('sets the title in the semibold weight, one step above medium', () => {
    renderWithProviders(<Timeline items={items} />);
    const title = screen.getByText('Published');
    expect(getComputedStyle(title).fontWeight).toBe(String(lightTheme.fontWeight.semibold));
  });

  describe('branches', () => {
    const branched = [
      {
        key: 'a',
        title: 'Edited',
        branches: [{ key: 'm', title: 'Merged copy', meta: 'Monday', tone: 'success' as const }],
      },
      {
        key: 'b',
        title: 'Imported',
        branches: [
          { key: 'x', title: 'From Kobo', description: 'Progress moved.' },
          { key: 'y', title: 'From Calibre', icon: CheckFilledIcon },
        ],
      },
    ];

    it("nests each item's branches as an ordered list inside its list item", () => {
      renderWithProviders(<Timeline items={branched} />);
      const [outer] = screen.getAllByRole('list');
      const entries = Array.from(outer.children);
      expect(entries).toHaveLength(2);
      const nested = within(entries[1] as HTMLElement).getByRole('list');
      expect(nested.tagName).toBe('OL');
      const rows = within(nested).getAllByRole('listitem');
      expect(rows).toHaveLength(2);
      expect(within(rows[0]).getByText('From Kobo')).toBeTruthy();
      expect(within(rows[0]).getByText('Progress moved.')).toBeTruthy();
      expect(within(rows[1]).getByText('From Calibre')).toBeTruthy();
    });

    it('draws each branch a node in its tone and a curve to the main line, hidden from assistive technology', () => {
      renderWithProviders(<Timeline items={branched} />);
      const nodes = screen.getAllByTestId('timeline-node');
      expect(nodes).toHaveLength(5);
      expect(channels(getComputedStyle(nodes[1]).color)).toEqual(
        channels(lightTheme.color.chip.success.text)
      );
      expect(nodes[4].querySelector('svg')).not.toBeNull();
      const elbows = screen.getAllByTestId('timeline-branch-connector');
      expect(elbows).toHaveLength(3);
      for (const el of [...nodes, ...elbows]) {
        expect(el.closest('[aria-hidden="true"]')).not.toBeNull();
      }
    });

    it("runs the last item's line on to its last branch, and no further", () => {
      renderWithProviders(<Timeline items={branched} />);
      const [outer] = screen.getAllByRole('list');
      const [first, last] = Array.from(outer.children) as HTMLElement[];
      // The first item: one line on to the next item, which passes its branch.
      expect(within(first).getAllByTestId('timeline-connector')).toHaveLength(1);
      // The last item: a stem from its node, then a line past every branch but the last.
      const lines = within(last).getAllByTestId('timeline-connector');
      expect(lines).toHaveLength(2);
      const [, lastBranch] = within(within(last).getByRole('list')).getAllByRole('listitem');
      expect(within(lastBranch).queryAllByTestId('timeline-connector')).toHaveLength(0);
    });

    it('draws no line under a last item without branches', () => {
      renderWithProviders(<Timeline items={[{ key: 'a', title: 'One', branches: [] }]} />);
      expect(screen.queryAllByTestId('timeline-connector')).toHaveLength(0);
      expect(screen.getAllByRole('list')).toHaveLength(1);
    });
  });

  describe('in dark mode', () => {
    it('colours each node from the dark chip tones', () => {
      localStorage.setItem('theme-setting:test', 'dark');
      renderWithProviders(<Timeline items={items} />, { identity: 'test' });
      const nodes = screen.getAllByTestId('timeline-node');
      expect(channels(getComputedStyle(nodes[0]).color)).toEqual(
        channels(darkTheme.color.chip.neutral.text)
      );
      expect(channels(getComputedStyle(nodes[1]).color)).toEqual(
        channels(darkTheme.color.chip.success.text)
      );
      expect(channels(getComputedStyle(nodes[0]).color)).not.toEqual(
        channels(lightTheme.color.chip.neutral.text)
      );
    });

    it('draws the connector in the dark border colour', () => {
      localStorage.setItem('theme-setting:test', 'dark');
      renderWithProviders(<Timeline items={items} />, { identity: 'test' });
      const [line] = screen.getAllByTestId('timeline-connector');
      expect(channels(getComputedStyle(line).backgroundColor)).toEqual(
        channels(darkTheme.color.border.default)
      );
    });
  });
});

describe('Timeline prop parity', () => {
  it('forwards ref to the list', () => {
    const ref = createRef<HTMLOListElement>();
    renderWithProviders(<Timeline items={items} ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('list'));
    expect(ref.current?.tagName).toBe('OL');
  });
});
