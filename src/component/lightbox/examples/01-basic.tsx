/** Basic
 * A grid of thumbnails, each opening the same Lightbox with its own picture. `onClose` takes no arguments: it runs for Escape, a click on the backdrop and the Close button, and closes nothing by itself, so it clears the chosen picture. A click on the picture does not close it. This demo starts with the first picture open; closing it returns to the grid. Focus goes to Close on open and returns to the thumbnail on close.
 */
import { Lightbox } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyle = createUseStyles((theme: Theme) => ({
  grid: { display: 'flex', gap: theme.space.xl, flexWrap: 'wrap' },
  thumb: {
    ...theme.recipe.focusRing,
    padding: 0,
    border: 'none',
    background: 'none',
    borderRadius: theme.radius.md,
    cursor: 'zoom-in',
    overflow: 'hidden',
    '&:focus-visible': { outlineColor: theme.color.border.focus },
  },
  image: { display: 'block', width: 120, height: 90, objectFit: 'cover' },
}));

const picture = (hue: number, label: string) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><rect width="1200" height="900" fill="hsl(${hue} 55% 45%)"/><circle cx="900" cy="250" r="140" fill="hsl(${hue} 70% 80%)"/><path d="M0 900 L420 420 L700 700 L860 560 L1200 900 Z" fill="hsl(${hue} 45% 28%)"/><text x="60" y="110" font-size="64" fill="white" font-family="sans-serif">${label}</text></svg>`
  );

const PICTURES = [
  { src: picture(210, 'Harbour'), alt: 'Harbour at dusk' },
  { src: picture(140, 'Forest'), alt: 'Forest in the morning' },
  { src: picture(20, 'Desert'), alt: 'Desert at noon' },
];

export default function Basic() {
  const styles = useStyle();
  const [current, setCurrent] = useState<(typeof PICTURES)[number] | null>(PICTURES[0]!);
  return (
    <>
      <div className={styles.grid}>
        {PICTURES.map((p) => (
          <button
            key={p.alt}
            type="button"
            className={styles.thumb}
            aria-label={`Enlarge: ${p.alt}`}
            onClick={() => setCurrent(p)}
          >
            <img className={styles.image} src={p.src} alt="" />
          </button>
        ))}
      </div>
      <Lightbox
        open={current != null}
        onClose={() => setCurrent(null)}
        src={current?.src ?? ''}
        alt={current?.alt ?? ''}
      />
    </>
  );
}
