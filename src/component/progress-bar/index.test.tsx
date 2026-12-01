import { screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Page } from '../page/index.js';
import type { ProgressCircleTone } from '../progress-circle/index.js';
import { Space } from '../space/index.js';
import { Surface } from '../surface/index.js';
import { Text } from '../text/index.js';
import { ProgressBar } from './index.js';

const bar = () => screen.getByRole('progressbar');
const fill = () => screen.getByTestId('progress-fill');

/** A colour's red, green and blue channels, from hex or rgb() alike. */
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

describe('ProgressBar', () => {
  it('is a named progressbar with the value as a percentage by default', () => {
    renderWithProviders(<ProgressBar value={0.42} ariaLabel="Uploading cover.jpg" />);
    const el = screen.getByRole('progressbar', { name: 'Uploading cover.jpg' });
    expect(el).toHaveAttribute('aria-valuemin', '0');
    expect(el).toHaveAttribute('aria-valuemax', '1');
    expect(el).toHaveAttribute('aria-valuenow', '0.42');
    expect(el).toHaveAttribute('aria-valuetext', '42%');
  });

  it('max sets the scale and aria-valuenow stays the raw clamped value', () => {
    renderWithProviders(<ProgressBar value={42} max={100} ariaLabel="Progress" />);
    expect(bar()).toHaveAttribute('aria-valuemax', '100');
    expect(bar()).toHaveAttribute('aria-valuenow', '42');
    expect(bar()).toHaveAttribute('aria-valuetext', '42%');
    expect(fill().style.width).toBe('42%');
  });

  it.each([
    [-0.5, '0%', '0', '0%'],
    [1.5, '100%', '1', '100%'],
    [Number.NaN, '0%', '0', '0%'],
    [undefined as unknown as number, '0%', '0', '0%'],
    [Infinity, '0%', '0', '0%'],
  ])('clamps %s to show %s', (value, text, now, width) => {
    renderWithProviders(<ProgressBar value={value} ariaLabel="Progress" />);
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(bar()).toHaveAttribute('aria-valuenow', now);
    expect(fill().style.width).toBe(width);
  });

  it('the fill width is the percentage', () => {
    renderWithProviders(<ProgressBar value={0.25} ariaLabel="Progress" />);
    expect(fill().style.width).toBe('25%');
  });

  it('shows the label after the bar, hidden from screen readers', () => {
    renderWithProviders(<ProgressBar value={0.42} ariaLabel="Progress" />);
    const label = screen.getByText('42%');
    expect(label).toHaveAttribute('aria-hidden', 'true');
    expect(bar().contains(label)).toBe(false);
  });

  it('any other unit shows the value itself followed by the unit', () => {
    renderWithProviders(<ProgressBar value={3} max={12} unit=" of 12" ariaLabel="Steps" />);
    expect(screen.getByText('3 of 12')).toBeInTheDocument();
    expect(bar()).toHaveAttribute('aria-valuetext', '3 of 12');
  });

  it('label="none" draws no text but keeps the value text for screen readers', () => {
    const { container } = renderWithProviders(
      <ProgressBar value={0.42} label="none" ariaLabel="Progress" />
    );
    expect(container).not.toHaveTextContent('42%');
    expect(bar()).toHaveAttribute('aria-valuetext', '42%');
  });

  it.each([
    ['brand', lightTheme.color.brand.default],
    ['success', lightTheme.color.success],
    ['warning', lightTheme.color.warning],
    ['danger', lightTheme.color.danger.default],
    ['neutral', lightTheme.color.text.muted],
  ] as [ProgressCircleTone, string][])('tone %s colours the fill', (tone, colour) => {
    renderWithProviders(<ProgressBar value={0.5} tone={tone} ariaLabel="Progress" />);
    expect(channels(getComputedStyle(fill()).backgroundColor)).toEqual(channels(colour));
  });

  it('the track is border.light', () => {
    renderWithProviders(<ProgressBar value={0.5} ariaLabel="Progress" />);
    expect(channels(getComputedStyle(bar()).backgroundColor)).toEqual(
      channels(lightTheme.color.border.light)
    );
  });

  it('animates the width, and not under prefers-reduced-motion', () => {
    renderWithProviders(<ProgressBar value={0.5} ariaLabel="Progress" />);
    expect(getComputedStyle(fill()).transition).toContain('width');
    const fillClass = [...fill().classList].find((c) => c.startsWith('fill'))!;
    const rule = [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .find(
        (r): r is CSSMediaRule =>
          r instanceof CSSMediaRule &&
          r.conditionText.includes('prefers-reduced-motion') &&
          r.cssText.includes(`.${fillClass}`)
      );
    expect(rule).toBeDefined();
    expect(rule!.cssText).toMatch(/transition:\s*none/);
  });

  it('ref is the root element', () => {
    const ref = createRef<HTMLElement>();
    const { container } = renderWithProviders(
      <ProgressBar value={0.5} ariaLabel="Progress" ref={ref} />
    );
    expect(ref.current).toBe(container.firstElementChild);
  });

  it('className lands on the root', () => {
    const { container } = renderWithProviders(
      <ProgressBar value={0.5} ariaLabel="Progress" className="mine" />
    );
    expect(container.firstElementChild).toHaveClass('mine');
  });
});

describe('radius follows surface depth', () => {
  const radiusOf = () => getComputedStyle(bar()).borderRadius;

  it('is md outside any surface', () => {
    renderWithProviders(<ProgressBar value={0.5} ariaLabel="Progress" />);
    expect(radiusOf()).toBe(lightTheme.radius.md);
  });

  it('is lg directly on a Page', () => {
    renderWithProviders(
      <Page>
        <ProgressBar value={0.5} ariaLabel="Progress" />
      </Page>
    );
    expect(radiusOf()).toBe(lightTheme.radius.lg);
  });

  it('is md inside Page > Surface', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <ProgressBar value={0.5} ariaLabel="Progress" />
        </Surface>
      </Page>
    );
    expect(radiusOf()).toBe(lightTheme.radius.md);
  });

  it('is sm two levels in, and the fill takes it', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Surface>
            <ProgressBar value={0.5} ariaLabel="Progress" />
          </Surface>
        </Surface>
      </Page>
    );
    expect(radiusOf()).toBe(lightTheme.radius.sm);
    expect(getComputedStyle(fill()).borderRadius).toBe(lightTheme.radius.sm);
  });
});

// jsdom does no layout, so these check the rules that keep the bar visible
// where nothing stretches it: a row beside a label, or a column aligned to start.
describe('sizing outside a stretching column', () => {
  it('grows to fill a row Space beside a label, with a track that cannot collapse', () => {
    renderWithProviders(
      <Space>
        <Text>Uploading</Text>
        <ProgressBar value={0.5} ariaLabel="Progress" label="none" />
      </Space>
    );
    const root = bar().parentElement!;
    expect(getComputedStyle(root).flexGrow).toBe('1');
    // A token-based floor (jsdom folds the calc), never 0.
    expect(getComputedStyle(bar()).minWidth).toMatch(/[1-9][\d.]*rem/);
  });

  it('stretches across a column aligned to start', () => {
    renderWithProviders(
      <Space direction="vertical" align="start">
        <ProgressBar value={0.5} ariaLabel="Progress" />
      </Space>
    );
    expect(getComputedStyle(bar().parentElement!).alignSelf).toBe('stretch');
  });
});
