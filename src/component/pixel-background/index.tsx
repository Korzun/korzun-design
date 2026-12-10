import cx from 'classnames';
import { type ReactNode, type Ref, useEffect, useRef } from 'react';

import { type Theme, useTheme } from '../../theme/index.js';
import {
  buildRamp,
  createField,
  type Glow,
  type PixelNoise,
  gridSize,
  RAMP,
  type Rgb,
  shadeSizes,
} from './field.js';
import { pixelPalette } from './palette.js';
import { useStyle } from './style.js';

export { type PixelNoise } from './field.js';
export { pixelPalette, type PixelPaletteOptions } from './palette.js';

export type PixelBackgroundProps = {
  /** The content drawn over the field. It lays out as it would in a plain `<div>`. */
  children?: ReactNode;
  /** Extra class on the root; win specificity with `'&&'` in your sheet, never `!important`. */
  className?: string;
  /**
   * The palette, from the low end of the noise to the high end; the cursor lifts
   * cells toward the last colour. Any colour a canvas understands (hex, `rgb()`,
   * `hsl()`, `oklch()`, a name), not `var()`; one it cannot read draws as black,
   * and a translucent one is blended over `bg.page`. Unset or empty, it is
   * greys from `bg.page` away from `bg.card`, set by the theme's mode. Build
   * your own with `pixelPalette` to keep cards distinct; see [Colours](#colours).
   */
  colors?: readonly string[];
  /**
   * With `sizeByShade`, colours each square by its shade. `false` draws every
   * square in the colour furthest from the first, so only its size shows the shade.
   * Without `sizeByShade` it has no effect.
   */
  colorByShade?: boolean;
  /**
   * Each cell's side, in CSS pixels. Cells and the pattern keep their size
   * whatever the box, so a larger box shows more of the pattern, not a larger
   * copy, and a phone matches a desktop. Both are anchored at the box's centre,
   * so whatever is centred on it stays fixed against the pattern. The pattern's features keep their size
   * too: smaller cells draw the same pattern at a finer grain.
   */
  cellSize?: number;
  /**
   * Pins the field to the viewport instead of the root's box, so it stays put
   * while the content scrolls. For a whole-screen background.
   */
  fixed?: boolean;
  /** Lights and parts the field around the cursor (or a finger while it is down). */
  interactive?: boolean;
  /**
   * Cuts the noise into this many even bands, so its gradients step like
   * terraces instead of blending; fewer is coarser. The cursor glow and the
   * shimmer stay smooth on top. `0` leaves the noise smooth.
   */
  levels?: number;
  /**
   * The pattern under the field: `perlin`, soft drifting clouds; `cells`,
   * Voronoi cells, a mosaic of flat polygons whose edges slide as it moves;
   * `slice`, a plane moving through a scene of wandering, turning solids (cubes,
   * octahedra, spheres, tori) that overlap, so their cross-sections grow, turn
   * and shrink; `shimmer`, no pattern at all, only each cell twinkling slowly
   * on its own, rising from the palette's first colour; or your own function of
   * `(x, y, time)` returning −1 (the first colour) to 1 (the last), with `x`
   * and `y` in pattern units of about 460px from the box's centre; see
   * [Noise](#noise).
   */
  noise?: 'perlin' | 'cells' | 'slice' | 'shimmer' | PixelNoise;
  /**
   * Draws each cell as a square centred in its place in the grid, sized by its
   * shade: the further its colour from the palette's first (the floor), the more
   * of the cell it fills; floor-coloured cells vanish into the background, which
   * takes the floor's colour. The
   * grid itself does not change. `false` fills each cell edge to edge instead.
   */
  sizeByShade?: boolean;
  /** Ref to the root `<div>`, e.g. to measure it. A plain prop; no `forwardRef`. */
  ref?: Ref<HTMLDivElement>;
  /**
   * How fast the pattern drifts and changes, as a multiple of the slow
   * default. `0` holds it still; the cursor still lights it.
   */
  speed?: number;
};

/**
 * The default palette: greys from the page colour away from the card's, so a
 * card on the field stands out at least as much as on the plain page.
 */
const defaultColors = (theme: Theme): string[] =>
  pixelPalette({ page: theme.color.bg.page, surface: theme.color.bg.card });

/** Each colour as opaque RGB over `backdrop`, read back from a one-pixel canvas. */
const resolveColors = (colors: readonly string[], backdrop: string): Rgb[] | null => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.canvas.width = 1;
  ctx.canvas.height = 1;
  return colors.map((color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, 1, 1);
    // An unparsable colour leaves fillStyle as it was: black, not the backdrop again.
    ctx.fillStyle = '#000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b] as const;
  });
};

// Noise units per second at `speed` 1: a feature takes about half a minute to
// change, slow enough to sit behind a form unnoticed.
const TIME_SCALE = 0.035;
// Redraws per second. The field moves slowly, so 30 looks as smooth as 60 at half the work.
const FPS = 30;
// How quickly the glow follows the pointer, and fades in and out (per second).
const FOLLOW = 5;
const FADE = 2.5;

/**
 * An animated field of square cells, shimmering or coloured by drifting noise, lit
 * around the cursor, drawn behind its children. For a sign-in or other sparse
 * screen; decorative, so it is hidden from assistive technology.
 */
export const PixelBackground = ({
  children,
  className,
  colorByShade = true,
  colors,
  cellSize = 24,
  fixed = false,
  interactive = true,
  levels = 0,
  noise = 'shimmer',
  ref,
  sizeByShade = true,
  speed = 1,
}: PixelBackgroundProps) => {
  const styles = useStyle();
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The field's clock outlives the effect, so changing a prop does not restart the pattern.
  const clock = useRef(0);
  // The latest custom noise function; the field reads it through this.
  const noiseRef = useRef<PixelNoise>(() => 0);
  const kind = typeof noise === 'function' ? 'custom' : noise;
  const palette = colors && colors.length > 0 ? colors : defaultColors(theme);
  // Effects re-run on the palette's value, not on a new array from each render.
  const paletteKey = palette.join('\n');
  const backdrop = theme.color.bg.page;

  // Declared before the drawing effect, so the field sees the latest function first.
  useEffect(() => {
    if (typeof noise === 'function') noiseRef.current = noise;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const stops = resolveColors(paletteKey.split('\n'), backdrop);
    if (!stops) return;

    const ramp = buildRamp(stops);
    // One pixel per cell, scaled up onto the canvas by `cellSize` with smoothing off.
    const cells = document.createElement('canvas');
    const cellsCtx = cells.getContext('2d');
    if (!cellsCtx) return;
    // Your own function is read through a ref, so a new one each render does not
    // restart the field.
    const draw = createField(0, kind === 'custom' ? (x, y, t) => noiseRef.current(x, y, t) : kind);
    const still =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const live = !still;
    const lit = live && interactive;

    let cols = 0;
    let rows = 0;
    // Where the grid starts, in CSS pixels from the box's corner (it is centred).
    let left = 0;
    let top = 0;
    let image: ImageData | null = null;
    // Canvas pixels per CSS pixel, set on resize.
    let scale = 1;
    // Sized by shade, the canvas is drawn at the screen's resolution, cell by cell.
    let steps = new Uint8Array(0);
    const sizes = shadeSizes(ramp);
    // The gap is the floor's colour: the first step, which is drawn at no size.
    const gap = 0;
    // The step drawn largest; its colour and size stand in when one of them is held.
    const ink = sizes.indexOf(Math.max(...sizes));
    const fills = Array.from(
      { length: RAMP },
      (_, i) => `rgb(${ramp[i * 4]}, ${ramp[i * 4 + 1]}, ${ramp[i * 4 + 2]})`
    );
    let time = clock.current;
    // The pointer in CSS pixels from the box's corner, and whether it is over it.
    const pointer = { x: 0.5, y: 0.5, over: false };
    const glow: Glow = { x: 0, y: 0, strength: 0 };
    let placed = false;

    const paint = () => {
      if (!image) return;
      draw(
        image.data,
        cols,
        rows,
        time,
        ramp,
        lit ? glow : null,
        sizeByShade ? steps : undefined,
        levels,
        cellSize
      );
      // A cell's side in canvas pixels; the last row and column run past the edge.
      const side = scale * cellSize;
      if (!sizeByShade) {
        cellsCtx.putImageData(image, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cells, left * scale, top * scale, cols * side, rows * side);
        return;
      }
      const cw = side;
      const ch = side;
      ctx.fillStyle = fills[gap];
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const step = steps[y * cols + x];
          const s = Math.round(side * sizes[step]);
          if (step === gap || s <= 0) continue;
          ctx.fillStyle = fills[colorByShade ? step : ink];
          ctx.fillRect(
            Math.round(left * scale + x * cw + (cw - s) / 2),
            Math.round(top * scale + y * ch + (ch - s) / 2),
            s,
            s
          );
        }
      }
    };

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const next = gridSize(width, height, cellSize);
      // Capped at 2: a sharper square on a 3x screen is not worth nine times the pixels.
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(1, Math.round(width * ratio));
      const ph = Math.max(1, Math.round(height * ratio));
      if (
        next.cols === cols &&
        next.rows === rows &&
        canvas.width === pw &&
        canvas.height === ph &&
        image
      )
        return;
      ({ cols, rows, left, top } = next);
      canvas.width = pw;
      canvas.height = ph;
      scale = width > 0 ? pw / width : 1;
      cells.width = cols;
      cells.height = rows;
      image = new ImageData(cols, rows);
      steps = new Uint8Array(cols * rows);
      paint();
    };
    resize();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    observer?.observe(canvas);
    if (!live) return () => observer?.disconnect();

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.over =
        pointer.x >= 0 && pointer.x <= box.width && pointer.y >= 0 && pointer.y <= box.height;
      if (!placed) {
        // The first move places the glow, so it fades in where the pointer is
        // rather than sliding in from the middle.
        glow.x = (pointer.x - left) / cellSize;
        glow.y = (pointer.y - top) / cellSize;
        placed = true;
      }
    };
    // A finger lights the field only while it is down; a mouse until it leaves.
    const onUp = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') pointer.over = false;
    };
    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) pointer.over = false;
    };
    const onBlur = () => {
      pointer.over = false;
    };
    if (lit) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onMove, { passive: true });
      window.addEventListener('pointerup', onUp, { passive: true });
      window.addEventListener('pointercancel', onUp, { passive: true });
      document.addEventListener('pointerout', onOut, { passive: true });
      window.addEventListener('blur', onBlur);
    }

    // Draw only while the box is on screen; requestAnimationFrame already
    // stops in a hidden tab.
    let visible = true;
    const seen =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
          })
        : null;
    seen?.observe(canvas);

    let frame = 0;
    let last = performance.now();
    let drawn = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      // Clamped, so a tab coming back after a minute does not jump the pattern.
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt * TIME_SCALE * speed;
      clock.current = time;
      if (lit) {
        glow.x += ((pointer.x - left) / cellSize - glow.x) * (1 - Math.exp(-dt * FOLLOW));
        glow.y += ((pointer.y - top) / cellSize - glow.y) * (1 - Math.exp(-dt * FOLLOW));
        glow.strength += ((pointer.over ? 1 : 0) - glow.strength) * (1 - Math.exp(-dt * FADE));
      }
      if (!visible || now - drawn < 1000 / FPS - 1) return;
      drawn = now;
      paint();
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      seen?.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerout', onOut);
      window.removeEventListener('blur', onBlur);
    };
  }, [paletteKey, backdrop, cellSize, interactive, levels, kind, sizeByShade, colorByShade, speed]);

  return (
    <div ref={ref} className={cx(styles.root, className)}>
      <canvas
        ref={canvasRef}
        className={cx(styles.canvas, fixed && styles.fixed)}
        aria-hidden="true"
        data-testid="pixel-background-canvas"
      />
      {children}
    </div>
  );
};
