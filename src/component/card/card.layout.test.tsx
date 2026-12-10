// Real layout (headless Chromium): a card's title stays on one line, ending in an
// ellipsis when it is too long, so the header keeps its height; and a collapsible card's
// chevron keeps its size however long the title. Before, a long title wrapped and, as a
// flex item beside it, squeezed the chevron smaller. jsdom has no layout, so this lives
// here rather than in index.test.tsx.
import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Card } from './index.js';

afterEach(cleanup);

const longTitle =
  'Updated “Hiring Manager Interview - Michael Ash - Software Engineer, Agentic Core”: details, transcript, speakers, speaker guesses, notes, summary, tags';

const narrow = (children: React.ReactNode) => <div style={{ width: 360 }}>{children}</div>;

const header = (card: HTMLElement) => card.firstElementChild as HTMLElement;

describe('Card title', () => {
  for (const kind of ['plain', 'collapsible'] as const) {
    it(`stays on one line when long (${kind})`, () => {
      const isCollapsible = kind === 'collapsible';
      renderWithProviders(
        narrow(
          <>
            <div data-testid="a">
              <Card isCollapsible={isCollapsible} title="Short" subTitle="3 items" />
            </div>
            <div data-testid="b">
              <Card isCollapsible={isCollapsible} title={longTitle} subTitle="3 items" />
            </div>
          </>
        )
      );
      const short = header(screen.getByTestId('a').firstElementChild as HTMLElement);
      const long = header(screen.getByTestId('b').firstElementChild as HTMLElement);
      expect(long.getBoundingClientRect().height).toBe(short.getBoundingClientRect().height);

      const title = screen.getByText(longTitle);
      expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
      expect(getComputedStyle(title).textOverflow).toBe('ellipsis');
      // The header does not overflow the card.
      expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth);
      // The subtitle stays whole and inside the card.
      const sub = screen.getAllByText('3 items')[1];
      expect(sub.getBoundingClientRect().right).toBeLessThanOrEqual(
        long.getBoundingClientRect().right
      );
    });
  }

  it('keeps a collapsible card’s chevron its size whatever the title', () => {
    renderWithProviders(
      narrow(
        <>
          <div data-testid="a">
            <Card isCollapsible title="Short" />
          </div>
          <div data-testid="b">
            <Card isCollapsible title={longTitle} />
          </div>
        </>
      )
    );
    const chevron = (id: string) => screen.getByTestId(id).querySelector('svg') as SVGSVGElement;
    const short = chevron('a').getBoundingClientRect();
    const long = chevron('b').getBoundingClientRect();
    expect(long.width).toBe(20);
    expect(long.height).toBe(20);
    expect(long.width).toBe(short.width);
  });

  it('with wrapTitle, shows all of a long title over several lines and keeps the chevron its size', () => {
    renderWithProviders(
      narrow(
        <>
          <div data-testid="a">
            <Card isCollapsible title="Short" />
          </div>
          <div data-testid="b">
            <Card isCollapsible wrapTitle title={longTitle} subTitle="3 items" />
          </div>
        </>
      )
    );
    const short = header(screen.getByTestId('a').firstElementChild as HTMLElement);
    const long = header(screen.getByTestId('b').firstElementChild as HTMLElement);
    // Several lines tall, nothing cut off.
    expect(long.getBoundingClientRect().height).toBeGreaterThan(
      short.getBoundingClientRect().height * 1.5
    );
    const title = screen.getByText(longTitle);
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth);
    const chevron = screen.getByTestId('b').querySelector('svg') as SVGSVGElement;
    expect(chevron.getBoundingClientRect().width).toBe(20);
    expect(chevron.getBoundingClientRect().height).toBe(20);
    // The chevron sits on the first line, not centred on the block.
    expect(chevron.getBoundingClientRect().top).toBeLessThan(
      title.getBoundingClientRect().top + 20
    );
  });

  it('keeps a subtitle and header action whole, apart and inside the card beside a long title', () => {
    renderWithProviders(
      narrow(
        <div data-testid="c">
          <Card
            title={longTitle}
            subTitle="7 fields"
            headerAction={<button type="button">Edit</button>}
          />
        </div>
      )
    );
    const action = screen.getByRole('button', { name: 'Edit' }).getBoundingClientRect();
    const title = screen.getByText(longTitle).getBoundingClientRect();
    const card = screen.getByTestId('c').firstElementChild as HTMLElement;
    const sub = screen.getByText('7 fields').getBoundingClientRect();
    expect(title.right).toBeLessThanOrEqual(sub.left);
    // A gap of space.md keeps the subtitle off the action.
    expect(action.left - sub.right).toBeGreaterThanOrEqual(parseFloat(lightTheme.space.md));
    expect(action.right).toBeLessThanOrEqual(card.getBoundingClientRect().right);
  });
});
