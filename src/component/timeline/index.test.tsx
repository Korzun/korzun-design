import { screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { CheckIcon } from '../../icon/index.js';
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
  { key: 'c', title: 'Drafted', tone: 'warning' as const, icon: CheckIcon },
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
