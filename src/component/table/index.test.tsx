import { screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Button } from '../../control/button/index.js';
import { Switch } from '../../control/switch/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/index.js';
import { Card } from '../card/index.js';
import { Page } from '../page/index.js';
import { Surface } from '../surface/index.js';
import { Table, type TableColumn } from './index.js';

type Book = { id: string; title: string; author: string };

const books: Book[] = [
  { id: 'a', title: 'Middlemarch', author: 'Eliot' },
  { id: 'b', title: 'Persuasion', author: 'Austen' },
];
const columns: TableColumn<Book>[] = [
  { key: 'title', title: 'Title' },
  { key: 'author', title: 'Author' },
];

const hex2rgb = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
};

describe('Table', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders a header cell per column and a row per item', () => {
    renderWithProviders(<Table columns={columns} rows={books} rowKey="id" ariaLabel="Books" />);
    expect(screen.getByRole('table', { name: 'Books' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Title',
      'Author',
    ]);
    expect(screen.getAllByRole('row')).toHaveLength(books.length + 1);
  });

  it('default cell renders falsy values, dash only for null and undefined', () => {
    type Row = { n?: unknown };
    const rows: Row[] = [{ n: 0 }, { n: false }, { n: '' }, { n: null }, {}];
    renderWithProviders(
      <Table
        columns={[{ key: 'n', title: 'N' }]}
        rows={rows}
        rowKey={(_row, index) => String(index)}
      />
    );
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual([
      '0',
      'false',
      '',
      '–',
      '–',
    ]);
  });

  it('render receives the row and its index', () => {
    const render_ = vi.fn((row: Book, index: number) => `${index}:${row.title}`);
    renderWithProviders(
      <Table
        columns={[{ key: 'title', title: 'Title', render: render_ }]}
        rows={books}
        rowKey="id"
      />
    );
    expect(render_).toHaveBeenCalledWith(books[1], 1);
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual([
      '0:Middlemarch',
      '1:Persuasion',
    ]);
  });

  it('labels each value for the phone layout, except label: false', () => {
    renderWithProviders(
      <Table
        columns={[
          { key: 'title', title: 'Title' },
          { key: 'author', title: 'Author', label: 'Shelf' },
          { key: 'id', title: 'Id', label: false },
        ]}
        rows={[books[0]!]}
        rowKey="id"
      />
    );
    const cells = screen.getAllByRole('cell');
    expect(cells[0]).toHaveAttribute('data-label', 'Title');
    expect(cells[1]).toHaveAttribute('data-label', 'Shelf');
    expect(cells[2]).not.toHaveAttribute('data-label');
  });

  it('empty rows show the empty message across all columns', () => {
    const { unmount } = renderWithProviders(
      <Table columns={columns} rows={[]} rowKey="id" empty="No books yet" />
    );
    const body = screen.getAllByRole('rowgroup')[1]!;
    expect(within(body).getAllByRole('row')).toHaveLength(1);
    const cell = within(body).getByRole('cell');
    expect((cell as HTMLTableCellElement).colSpan).toBe(columns.length);
    expect(cell).toHaveTextContent('No books yet');
    unmount();

    const { container } = renderWithProviders(<Table columns={columns} rows={[]} rowKey="id" />);
    expect(container.querySelector('tbody')!.querySelectorAll('tr')).toHaveLength(0);
    expect(container.querySelectorAll('thead th')).toHaveLength(2);
  });

  it('rowKey accepts a field name or a function', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { unmount } = renderWithProviders(<Table columns={columns} rows={books} rowKey="id" />);
    unmount();
    renderWithProviders(<Table columns={columns} rows={books} rowKey={(row) => row.id} />);
    expect(error).not.toHaveBeenCalled();
  });

  it('wide and nowrap and align land on the cells', () => {
    renderWithProviders(
      <Table
        columns={[
          { key: 'title', title: 'Title', wide: true },
          { key: 'author', title: 'Author', nowrap: true },
          { key: 'id', title: 'Id', align: 'end' },
        ]}
        rows={[books[0]!]}
        rowKey="id"
      />
    );
    const cells = screen.getAllByRole('cell');
    expect(cells[0]!.className).toMatch(/wide/);
    expect(cells[1]!.className).toMatch(/nowrap/);
    expect(getComputedStyle(cells[1]!).whiteSpace).toBe('nowrap');
    expect(getComputedStyle(cells[2]!).textAlign).toBe('right');
    expect(getComputedStyle(cells[0]!).textAlign).not.toBe('right');
  });

  it('width sets the header cell width', () => {
    renderWithProviders(
      <Table
        columns={[
          { key: 'title', title: 'Title', width: '35%' },
          { key: 'author', title: 'Author' },
        ]}
        rows={books}
        rowKey="id"
      />
    );
    expect(screen.getByRole('columnheader', { name: 'Title' })).toHaveStyle({ width: '35%' });
  });

  it("minWidth sets the table's minimum width on a wide screen", () => {
    renderWithProviders(
      <Table columns={columns} rows={books} rowKey="id" minWidth="40rem" ariaLabel="Books" />
    );
    const table = screen.getByRole('table');
    expect(table.style.getPropertyValue('--table-min-width')).toBe('40rem');
    // The rule that reads it sits under the wide-screen breakpoint only.
    const css = Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent ?? '')
      .join('\n');
    const media = lightTheme.breakpoint.normal;
    const at = css.indexOf('var(--table-min-width');
    expect(at).toBeGreaterThan(-1);
    expect(css.lastIndexOf(media, at)).toBeGreaterThan(-1);
    expect(css.slice(css.lastIndexOf(media, at), at)).not.toContain(lightTheme.breakpoint.mobile);
    // The only other rule is `fixed` (stack={false}), which sits outside any media query.
    const other = css.indexOf('var(--table-min-width', at + 1);
    expect(other).toBeGreaterThan(at);
    expect(css.indexOf('var(--table-min-width', other + 1)).toBe(-1);
    expect(css.lastIndexOf('@media', other)).toBeLessThan(css.lastIndexOf('}', other));
  });

  it('merges className on the root', () => {
    const { container } = renderWithProviders(
      <Table columns={columns} rows={books} rowKey="id" className="mine" />
    );
    expect(container.firstElementChild).toHaveClass('mine');
  });

  describe('radius follows surface depth', () => {
    const ui = <Table columns={columns} rows={books} rowKey="id" framed />;
    const rootRadius = () =>
      getComputedStyle(screen.getByRole('table').parentElement!).borderRadius;

    it('is lg (16px) on a Page', () => {
      renderWithProviders(<Page>{ui}</Page>);
      expect(rootRadius()).toBe('16px');
    });

    it('is md (8px) in Page > Surface', () => {
      renderWithProviders(
        <Page>
          <Surface>{ui}</Surface>
        </Page>
      );
      expect(rootRadius()).toBe('8px');
    });

    it('is sm (4px) two levels in', () => {
      renderWithProviders(
        <Page>
          <Surface>
            <Surface>{ui}</Surface>
          </Surface>
        </Page>
      );
      expect(rootRadius()).toBe('4px');
    });

    it('puts a Button in a cell one level deeper', () => {
      const withButton: TableColumn<Book>[] = [
        { key: 'title', title: 'Title', render: () => <Button>Go</Button> },
      ];
      renderWithProviders(
        <Page>
          <Table columns={withButton} rows={[books[0]!]} rowKey="id" />
        </Page>
      );
      expect(getComputedStyle(screen.getByRole('button', { name: 'Go' })).borderRadius).toBe('8px');
    });
  });

  it('stacks on phones by default, with the phone styles on the table', () => {
    renderWithProviders(<Table columns={columns} rows={books} rowKey="id" />);
    expect(screen.getByRole('table').className).toMatch(/stack/);
  });

  it('stack={false} omits the stacking class and keeps the visible thead', () => {
    renderWithProviders(<Table columns={columns} rows={books} rowKey="id" stack={false} />);
    const table = screen.getByRole('table');
    expect(table.className).not.toMatch(/stack/);
    expect(table.className).toMatch(/fixed/);
    expect(getComputedStyle(table.parentElement!).overflowX).toBe('auto');
  });

  it('stacked row headers get the phone label and wide rules, whatever the tag', () => {
    renderWithProviders(<Table columns={columns} rows={books} rowKey="id" />);
    const css = Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent ?? '')
      .join('\n');
    expect(css).toMatch(/\[data-label\]::before/);
    expect(css).not.toMatch(/td\[data-label\]/);
    expect(css).toMatch(/th\[scope=row\]/);
  });

  it('rowHeader cells carry the data-label too', () => {
    renderWithProviders(
      <Table
        columns={[{ key: 'title', title: 'Title', rowHeader: true }]}
        rows={books}
        rowKey="id"
      />
    );
    expect(screen.getAllByRole('rowheader')[0]).toHaveAttribute('data-label', 'Title');
  });

  it('rowHeader renders that column as th scope=row, others as td', () => {
    renderWithProviders(
      <Table
        columns={[{ key: 'title', title: 'Title', rowHeader: true }, columns[1]!]}
        rows={books}
        rowKey="id"
      />
    );
    const headers = screen.getAllByRole('rowheader');
    expect(headers.map((h) => h.textContent)).toEqual(['Middlemarch', 'Persuasion']);
    headers.forEach((h) => {
      expect(h.tagName).toBe('TH');
      expect(h).toHaveAttribute('scope', 'row');
    });
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual(['Eliot', 'Austen']);
  });

  it('a settings matrix names each switch with its row and column', () => {
    renderWithProviders(
      <Table
        stack={false}
        rowKey="id"
        rows={[{ id: 'c', event: 'New comment' }]}
        columns={[
          { key: 'event', title: 'Event', rowHeader: true },
          {
            key: 'email',
            title: 'Email',
            render: (row) => (
              <Switch name="e" ariaLabel={`${row.event} (Email)`} checked onChange={() => {}} />
            ),
          },
        ]}
      />
    );
    expect(screen.getByRole('rowheader', { name: 'New comment' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'New comment (Email)' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Email' })).toBeInTheDocument();
  });

  describe('frame follows depth', () => {
    const root = () => screen.getByRole('table').parentElement!;
    const ui = (props = {}) => <Table columns={columns} rows={books} rowKey="id" {...props} />;

    it('is framed on the page, with the card background', () => {
      renderWithProviders(<Page>{ui()}</Page>);
      const style = getComputedStyle(root());
      expect(style.borderTopWidth).toBe('1px');
      expect(style.backgroundColor).toBe(hex2rgb(lightTheme.color.bg.card));
    });

    it('is framed with no surface at all', () => {
      renderWithProviders(ui());
      expect(getComputedStyle(root()).borderTopWidth).toBe('1px');
    });

    it('is bare inside a Card: no border, no background, square corners', () => {
      renderWithProviders(
        <Page>
          <Card title="T">{ui()}</Card>
        </Page>
      );
      const style = getComputedStyle(root());
      expect(style.borderTopWidth).not.toBe('1px');
      expect(style.backgroundColor).not.toBe(hex2rgb(lightTheme.color.bg.card));
      expect(style.borderRadius).toBe('0px');
    });

    it('framed restores the frame inside a Card', () => {
      renderWithProviders(
        <Page>
          <Card title="T">{ui({ framed: true })}</Card>
        </Page>
      );
      const style = getComputedStyle(root());
      expect(style.borderTopWidth).toBe('1px');
      expect(style.borderRadius).toBe('8px');
    });

    it('framed={false} removes it on the page', () => {
      renderWithProviders(<Page>{ui({ framed: false })}</Page>);
      const style = getComputedStyle(root());
      expect(style.borderTopWidth).not.toBe('1px');
      expect(style.borderRadius).toBe('0px');
    });
  });

  describe('hideTitle', () => {
    it('keeps the heading for screen readers, draws none, and keeps the column', () => {
      renderWithProviders(
        <Table
          columns={[{ ...columns[0]!, hideTitle: true }, columns[1]!]}
          rows={books}
          rowKey="id"
        />
      );
      const head = screen.getByRole('columnheader', { name: 'Title' });
      const text = within(head).getByText('Title');
      expect(text).not.toBe(head);
      expect(getComputedStyle(text).position).toBe('absolute');
      expect(getComputedStyle(text).clipPath).toBe('inset(50%)');
      expect(screen.getAllByRole('columnheader')).toHaveLength(2);
      expect(
        within(screen.getByRole('columnheader', { name: 'Author' })).queryByText('Author')
      ).toBe(screen.getByRole('columnheader', { name: 'Author' }));
    });
  });

  describe('variant="tiles"', () => {
    const tiles = (props = {}) => (
      <Table columns={columns} rows={books} rowKey="id" variant="tiles" {...props} />
    );
    const css = () => getComputedStyle(screen.getByRole('table'));

    it('separates rows with a gap', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      expect(css().borderCollapse).toBe('separate');
      expect(css().borderSpacing).toBe(`0px ${lightTheme.space.sm}`);
    });

    it('shades body cells and rounds the first and last', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      const cells = screen.getAllByRole('cell');
      const [first, last] = [cells[0]!, cells[1]!];
      expect(getComputedStyle(first).backgroundColor).toBe(hex2rgb(lightTheme.color.bg.cardHeader));
      const r = lightTheme.radius.md;
      expect(getComputedStyle(first).borderTopLeftRadius).toBe(r);
      expect(getComputedStyle(first).borderBottomLeftRadius).toBe(r);
      expect(getComputedStyle(first).borderTopRightRadius).not.toBe(r);
      expect(getComputedStyle(last).borderTopRightRadius).toBe(r);
      expect(getComputedStyle(last).borderBottomRightRadius).toBe(r);
      expect(getComputedStyle(last).borderTopLeftRadius).not.toBe(r);
    });

    it('uses the row recipe padding, split over first and last cell', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      const [first, last] = screen.getAllByRole('cell').map((c) => getComputedStyle(c));
      expect(first!.paddingLeft).toBe(lightTheme.space.sm);
      expect(first!.paddingTop).toBe(lightTheme.space.md);
      expect(last!.paddingRight).toBe(lightTheme.space.lg);
      expect(last!.paddingBottom).toBe(lightTheme.space.md);
      const heads = screen.getAllByRole('columnheader').map((c) => getComputedStyle(c));
      expect(heads[0]!.paddingLeft).toBe(first!.paddingLeft);
      expect(heads[1]!.paddingRight).toBe(last!.paddingRight);
    });

    it('sits the headings close over the first tile: no bottom padding, only the tile gap', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      const head = getComputedStyle(screen.getAllByRole('columnheader')[0]!);
      expect(head.paddingBottom).toBe('0px');
      expect(head.paddingTop).toBe(lightTheme.space.md);
      expect(css().borderSpacing).toBe(`0px ${lightTheme.space.sm}`);
    });

    it('centres the cells, and a control in one sits mid-line, not on the baseline', () => {
      renderWithProviders(
        <Page>
          <Table<Book>
            columns={[
              { key: 'title', title: 'Event', rowHeader: true },
              {
                key: 'author',
                title: 'Email',
                render: (b) => (
                  <Switch name={b.id} ariaLabel={b.id} checked={false} onChange={() => {}} />
                ),
              },
            ]}
            rows={books}
            rowKey="id"
            variant="tiles"
          />
        </Page>
      );
      const cell = screen.getAllByRole('cell')[0]!;
      expect(getComputedStyle(cell).verticalAlign).toBe('middle');
      expect(getComputedStyle(screen.getAllByRole('rowheader')[0]!).verticalAlign).toBe('middle');
      expect(getComputedStyle(cell.firstElementChild!).verticalAlign).toBe('middle');
    });

    it('keeps the hidden caption static and of no height, so Chromium adds no second gap', () => {
      renderWithProviders(<Page>{tiles({ ariaLabel: 'Notification settings' })}</Page>);
      const caption = getComputedStyle(screen.getByText('Notification settings'));
      expect(caption.position).toBe('static');
      expect(caption.height).toBe('0px');
      expect(caption.overflow).toBe('hidden');
      expect(screen.getByRole('table', { name: 'Notification settings' })).toBeInTheDocument();
    });

    it('a grid table keeps its absolutely positioned caption', () => {
      renderWithProviders(
        <Page>
          <Table columns={columns} rows={books} rowKey="id" ariaLabel="Books" />
        </Page>
      );
      expect(getComputedStyle(screen.getByText('Books')).position).toBe('absolute');
    });

    describe('tile corners follow depth', () => {
      const firstCellRadius = () =>
        getComputedStyle(screen.getAllByRole('cell')[0]!).borderTopLeftRadius;
      const lastCellRadius = () =>
        getComputedStyle(screen.getAllByRole('cell')[1]!).borderBottomRightRadius;

      it('are md on the page (depth 0)', () => {
        renderWithProviders(<Page>{tiles()}</Page>);
        expect(firstCellRadius()).toBe(lightTheme.radius.md);
        expect(lastCellRadius()).toBe(lightTheme.radius.md);
      });

      it('are md in a card (depth 1)', () => {
        renderWithProviders(
          <Page>
            <Surface>{tiles()}</Surface>
          </Page>
        );
        expect(firstCellRadius()).toBe(lightTheme.radius.md);
        expect(lastCellRadius()).toBe(lightTheme.radius.md);
      });

      it.each([2, 3])('are sm at depth %i', (levels) => {
        let ui = tiles();
        for (let i = 0; i < levels; i += 1) ui = <Surface>{ui}</Surface>;
        renderWithProviders(<Page>{ui}</Page>);
        expect(firstCellRadius()).toBe(lightTheme.radius.sm);
        expect(lastCellRadius()).toBe(lightTheme.radius.sm);
      });

      it('a single-column tile is rounded all round at depth 2', () => {
        renderWithProviders(
          <Page>
            <Surface>
              <Surface>
                <Table columns={[columns[0]!]} rows={books} rowKey="id" variant="tiles" />
              </Surface>
            </Surface>
          </Page>
        );
        expect(firstCellRadius()).toBe(lightTheme.radius.sm);
      });
    });

    it('draws the column headings quiet, with no background', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      const head = getComputedStyle(screen.getAllByRole('columnheader')[0]!);
      expect(head.backgroundColor).not.toBe(hex2rgb(lightTheme.color.bg.cardHeader));
      expect(head.fontSize).toBe(lightTheme.fontSize.sm);
      expect(head.color).toBe(hex2rgb(lightTheme.color.text.secondary));
      expect(head.fontWeight).toBe(String(lightTheme.fontWeight.medium));
    });

    it("a rowHeader cell takes the label recipe's size and colour, and the tile shade", () => {
      renderWithProviders(
        <Page>
          <Table
            variant="tiles"
            rowKey="id"
            rows={books}
            columns={[{ key: 'title', title: 'Title', rowHeader: true }, columns[1]!]}
          />
        </Page>
      );
      const cell = getComputedStyle(screen.getAllByRole('rowheader')[0]!);
      expect(cell.fontSize).toBe(lightTheme.fontSize.md);
      expect(cell.color).toBe(hex2rgb(lightTheme.color.text.muted));
      expect(cell.backgroundColor).toBe(hex2rgb(lightTheme.color.bg.cardHeader));
    });

    it('has no frame even on the page', () => {
      renderWithProviders(<Page>{tiles()}</Page>);
      const style = getComputedStyle(screen.getByRole('table').parentElement!);
      expect(style.borderTopWidth).not.toBe('1px');
      expect(style.backgroundColor).not.toBe(hex2rgb(lightTheme.color.bg.card));
    });

    it('never stacks, even with stack explicitly true', () => {
      renderWithProviders(<Page>{tiles({ stack: true })}</Page>);
      expect(screen.getByRole('table').className).not.toMatch(/stack/);
    });

    it('still names a Switch by its row and column header', () => {
      renderWithProviders(
        <Page>
          <Table
            variant="tiles"
            rowKey="id"
            rows={[{ id: 'c', event: 'New comment' }]}
            columns={[
              { key: 'event', title: 'Event', rowHeader: true },
              {
                key: 'email',
                title: 'Email',
                align: 'end',
                render: (row) => (
                  <Switch name="e" ariaLabel={`${row.event} (Email)`} checked onChange={() => {}} />
                ),
              },
            ]}
          />
        </Page>
      );
      expect(screen.getByRole('switch', { name: 'New comment (Email)' })).toBeInTheDocument();
      expect(screen.getByRole('rowheader', { name: 'New comment' })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: 'Email' })).toBeInTheDocument();
    });
  });
});
