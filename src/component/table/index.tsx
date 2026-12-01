import cx from 'classnames';
import type { CSSProperties, ReactNode } from 'react';

import { depthClass, SurfaceDepthProvider, useSurfaceDepth } from '../surface/index.js';
import { useStyle } from './style.js';

export type TableColumn<Row> = {
  /** The field of the row this column shows by default, and the column's identity. */
  key: string;
  /** The column heading. On a phone it also labels each value, unless `label` says otherwise. */
  title: string;
  /** Keeps the heading for screen readers but draws none, for a column whose cells name themselves, such as a `rowHeader` column in a settings matrix. The column keeps its place. */
  hideTitle?: boolean;
  /** What names a value on a phone, where the headings are hidden. Defaults to `title`; `false` shows the value bare. */
  label?: string | false;
  /** Draws the cell instead of the row's `key` field. Receives the row and its index. */
  render?: (row: Row, index: number) => ReactNode;
  /** A CSS width for the heading cell (`'35%'`, `'8rem'`), on a wide screen. */
  width?: string;
  /** Takes a stacked row's full width on a phone, for a long description. */
  wide?: boolean;
  /** Keeps the cell's text on one line. */
  nowrap?: boolean;
  /** Renders this column's cells as `<th scope="row">`, so a control in another column is announced with its row. Use on one column, the one naming the row. */
  rowHeader?: boolean;
  /** Where the cell's content sits; `'end'` right-aligns numbers. Defaults to `'start'`. */
  align?: 'start' | 'end';
};

export type TableProps<Row> = {
  /** The columns, in order. */
  columns: TableColumn<Row>[];
  /** The data, one row each. */
  rows: readonly Row[];
  /** What identifies a row: one of its fields, or a function returning a unique string. */
  rowKey: keyof Row | ((row: Row, index: number) => string);
  /** The table's accessible name, announced by screen readers. */
  ariaLabel?: string;
  /** Shown in one full-width row when `rows` is empty. Without it the table shows its header only. */
  empty?: ReactNode;
  /** A CSS minimum width for the table; feed it from tokens, as ``minWidth={`calc(${theme.layout.controlHeight} * 12)`}`` with `useTheme()`. It scrolls inside its box when narrower. A phone ignores it unless `stack={false}`. */
  minWidth?: string;
  /** Stack each row on a phone (the default). `false` keeps the grid and the visible header row on a phone and scrolls sideways when it must, for a matrix of toggles. @default true */
  stack?: boolean;
  /** Draws the box: a `border.default` hairline, `bg.card` and corners that follow depth. Defaults to on the page and off inside a Card, Modal or Surface, where the table sits on the surface around it; `framed` brings the frame back there. Ignored by `variant="tiles"`, which is never framed. */
  framed?: boolean;
  /** `'grid'` is a ruled table. `'tiles'` draws each row as a shaded tile with a gap between, for a settings matrix of toggles: tile corners that follow depth (`md` on the page or in a card, `sm` deeper), quiet column headings close over the first tile, no frame, and it never stacks, so `stack` is ignored and the header row stays on a phone (the table scrolls sideways when it must). @default 'grid' */
  variant?: 'grid' | 'tiles';
  /** Extra class on the scrolling box, merged after the component's own. */
  className?: string;
};

const cellValue = (value: unknown): ReactNode =>
  value === null || value === undefined ? '–' : String(value);

/**
 * A data table that scrolls inside its own box on a wide screen and stacks each
 * row on a phone (unless `stack={false}`). On the page it is framed, with corners that follow
 * where it sits; inside a Card it is bare (`framed` restores the frame). `variant="tiles"`
 * draws shaded row tiles for a settings matrix. A control in a cell sits one level deeper.
 */
export const Table = <Row,>({
  columns,
  rows,
  rowKey,
  ariaLabel,
  empty,
  minWidth,
  stack = true,
  framed,
  variant = 'grid',
  className,
}: TableProps<Row>) => {
  const styles = useStyle();
  const depth = useSurfaceDepth() ?? 0;
  const tiles = variant === 'tiles';
  const isFramed = !tiles && (framed ?? depth === 0);
  const keyOf = (row: Row, index: number): string =>
    typeof rowKey === 'function' ? rowKey(row, index) : String(row[rowKey]);
  const tableStyle = minWidth ? ({ '--table-min-width': minWidth } as CSSProperties) : undefined;

  return (
    <div
      className={cx(
        styles.root,
        isFramed && [styles.framed, styles[`depth${depthClass(depth)}`]],
        className
      )}
    >
      <table
        className={cx(
          styles.table,
          tiles && styles.tiles,
          tiles && depth >= 2 && styles.tilesDeep,
          stack && !tiles ? styles.stack : styles.fixed
        )}
        style={tableStyle}
      >
        {ariaLabel && <caption className={styles.caption}>{ariaLabel}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={col.width ? { width: col.width } : undefined}
                className={cx(col.align === 'end' && styles.end)}
              >
                {col.hideTitle ? (
                  <span className={styles.hiddenTitle}>{col.title}</span>
                ) : (
                  col.title
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <SurfaceDepthProvider depth={depth + 1}>
            {rows.length === 0 && empty !== undefined && empty !== null && empty !== false ? (
              <tr>
                <td colSpan={columns.length} className={styles.empty}>
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={keyOf(row, index)}>
                  {columns.map((col) => {
                    const label = col.label === undefined ? col.title : col.label;
                    const Cell = col.rowHeader ? 'th' : 'td';
                    return (
                      <Cell
                        key={col.key}
                        scope={col.rowHeader ? 'row' : undefined}
                        data-label={label === false ? undefined : label}
                        className={cx(
                          col.wide && styles.wide,
                          col.nowrap && styles.nowrap,
                          col.align === 'end' && styles.end
                        )}
                      >
                        {col.render
                          ? col.render(row, index)
                          : cellValue((row as Record<string, unknown>)[col.key])}
                      </Cell>
                    );
                  })}
                </tr>
              ))
            )}
          </SurfaceDepthProvider>
        </tbody>
      </table>
    </div>
  );
};
