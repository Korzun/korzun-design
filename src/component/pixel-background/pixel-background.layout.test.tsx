// Real drawing (headless Chromium): cells keep their size in CSS pixels, a larger
// box shows more of the pattern, and the cursor lights the cells under it.
// jsdom has no canvas, so these live here rather than in index.test.tsx.
import { cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { PixelBackground } from './index.js';

afterEach(cleanup);

const BLACK = '#000000';
const WHITE = '#FFFFFF';

const frames = (n: number) =>
  new Promise<void>((resolve) => {
    const step = (left: number) =>
      left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
    step(n);
  });

const sized = (width: number, height: number) => {
  const style = document.createElement('style');
  style.textContent = `.box { width: ${width}px; height: ${height}px; }`;
  document.head.append(style);
  return style;
};

const canvasIn = (container: HTMLElement) => container.querySelector('canvas')!;

/** The red channel of the cell under a point of the page. */
const redAt = (canvas: HTMLCanvasElement, clientX: number, clientY: number) => {
  const box = canvas.getBoundingClientRect();
  const x = Math.floor(((clientX - box.left) / box.width) * canvas.width);
  const y = Math.floor(((clientY - box.top) / box.height) * canvas.height);
  return canvas.getContext('2d')!.getImageData(x, y, 1, 1).data[0];
};

describe('PixelBackground in a browser', () => {
  it("draws cellSize-pixel cells at the screen's resolution", async () => {
    // 600 × 320 holds whole cells, so the centred grid starts at the corner.
    const style = sized(600, 320);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={20}
        colors={[BLACK, WHITE]}
        noise="perlin"
        speed={0}
        sizeByShade={false}
      />
    );
    await frames(3);
    const canvas = canvasIn(container);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    expect([canvas.width, canvas.height]).toEqual([600 * ratio, 320 * ratio]);
    // Within a cell every pixel matches; across the field the cells differ.
    const cell = 20 * ratio;
    const ctx = canvas.getContext('2d')!;
    for (let i = 0; i < 10; i++) {
      const x0 = i * 3 * cell;
      const corner = ctx.getImageData(x0, 0, 1, 1).data[0];
      expect(ctx.getImageData(x0 + cell - 1, cell - 1, 1, 1).data[0]).toBe(corner);
    }
    const reds = ctx
      .getImageData(0, 0, canvas.width, canvas.height)
      .data.filter((_, i) => i % 4 === 0);
    // A reduce, not spread: the canvas holds too many pixels for an argument list.
    const [lo, hi] = reds.reduce(([l, h], r) => [Math.min(l, r), Math.max(h, r)], [255, 0]);
    expect(hi - lo).toBeGreaterThan(40);
    style.remove();
  });

  it('a larger box shows more of the pattern around the same centre, not a larger copy', async () => {
    const style = sized(400, 200);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={20}
        colors={[BLACK, WHITE]}
        noise="perlin"
        speed={0}
        sizeByShade={false}
      />
    );
    await frames(3);
    const canvas = canvasIn(container);
    // Offsets from the box's centre, which the pattern is anchored to.
    const points = [
      [-190, -90],
      [-70, -50],
      [50, 70],
      [190, 10],
    ] as const;
    const read = () => {
      const box = canvas.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      return points.map(([x, y]) => redAt(canvas, cx + x, cy + y));
    };
    const before = read();
    style.textContent = '.box { width: 800px; height: 400px; }';
    await frames(5);
    expect(read()).toEqual(before);
    style.remove();
  });

  it('lights the cells under the cursor, and not when interactive is off', async () => {
    const style = sized(600, 400);
    const { container } = renderWithProviders(
      <>
        <PixelBackground
          className="box"
          cellSize={20}
          colors={[BLACK, WHITE]}
          noise="perlin"
          speed={0}
          sizeByShade={false}
        />
        <PixelBackground
          className="box"
          cellSize={20}
          colors={[BLACK, WHITE]}
          speed={0}
          interactive={false}
          sizeByShade={false}
        />
      </>
    );
    await frames(3);
    const [lit, unlit] = [...container.querySelectorAll('canvas')];
    const at = (canvas: HTMLCanvasElement) => {
      const box = canvas.getBoundingClientRect();
      return [box.left + box.width / 2, box.top + box.height / 2] as const;
    };
    const point = at(lit);
    const before = redAt(lit, ...point);
    window.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: point[0],
        clientY: point[1],
        pointerType: 'mouse',
      })
    );
    // The glow fades in over about a second.
    await new Promise((r) => setTimeout(r, 1200));
    expect(redAt(lit, ...point)).toBeGreaterThan(before + 60);

    const other = at(unlit);
    const still = redAt(unlit, ...other);
    window.dispatchEvent(
      new PointerEvent('pointermove', {
        clientX: other[0],
        clientY: other[1],
        pointerType: 'mouse',
      })
    );
    await new Promise((r) => setTimeout(r, 600));
    expect(redAt(unlit, ...other)).toBe(still);
    style.remove();
  });

  it('sizeByShade draws at screen resolution, dark squares larger than light ones', async () => {
    const style = sized(400, 200);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={50}
        colors={[WHITE, BLACK]}
        noise="perlin"
        speed={0}
        sizeByShade
      />
    );
    await frames(3);
    const canvas = canvasIn(container);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    expect([canvas.width, canvas.height]).toEqual([400 * ratio, 200 * ratio]);
    // Count the ink (non-white) pixels in each cell; the darkest cell's square covers more.
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    const cell = canvas.width / 8;
    const cells: { ink: number; darkest: number }[] = [];
    for (let cy = 0; cy < 4; cy++) {
      for (let cx = 0; cx < 8; cx++) {
        let ink = 0;
        let darkest = 255;
        for (let y = cy * cell; y < (cy + 1) * cell; y++) {
          for (let x = cx * cell; x < (cx + 1) * cell; x++) {
            const r = data[(y * canvas.width + x) * 4];
            if (r < 255) ink++;
            darkest = Math.min(darkest, r);
          }
        }
        cells.push({ ink, darkest });
      }
    }
    const inked = cells.filter((c) => c.ink > 0).sort((a, b) => a.darkest - b.darkest);
    expect(inked.length).toBeGreaterThan(1);
    expect(inked[0].ink).toBeGreaterThan(inked[inked.length - 1].ink);
    // No square fills its whole cell.
    for (const c of cells) expect(c.ink).toBeLessThan(cell * cell);
    style.remove();
  });

  it('colorByShade={false} draws every square in one colour', async () => {
    const style = sized(400, 200);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={50}
        colors={[WHITE, BLACK]}
        noise="perlin"
        speed={0}
        sizeByShade
        colorByShade={false}
      />
    );
    await frames(3);
    const canvas = canvasIn(container);
    const data = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data;
    const inks = new Set<number>();
    for (let i = 0; i < data.length; i += 4) if (data[i] < 255) inks.add(data[i]);
    expect([...inks]).toEqual([0]);
    style.remove();
  });

  it('takes a noise function: −1 draws the first colour, 1 the last, from the centre', async () => {
    const style = sized(400, 200);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={20}
        colors={[BLACK, WHITE]}
        noise={(x) => (x < 0 ? -1 : 1)}
        speed={0}
        interactive={false}
        sizeByShade={false}
      />
    );
    await frames(3);
    const canvas = canvasIn(container);
    const box = canvas.getBoundingClientRect();
    const mid = box.top + box.height / 2;
    // The shimmer moves a cell a little either way of its colour.
    expect(redAt(canvas, box.left + 30, mid)).toBeLessThan(20);
    expect(redAt(canvas, box.right - 30, mid)).toBeGreaterThan(235);
    style.remove();
  });

  it('a palette colour it cannot parse draws as black, not the page colour', async () => {
    const style = sized(100, 100);
    const { container } = renderWithProviders(
      <PixelBackground
        className="box"
        cellSize={25}
        colors={['not a colour']}
        speed={0}
        sizeByShade={false}
      />
    );
    await frames(3);
    const [r, g, b] = canvasIn(container).getContext('2d')!.getImageData(0, 0, 1, 1).data;
    expect([r, g, b]).toEqual([0, 0, 0]);
    style.remove();
  });
});
