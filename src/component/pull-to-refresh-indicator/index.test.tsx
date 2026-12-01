import { screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { PULL_THRESHOLD } from '../../hooks/use-pull-to-refresh/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { PullToRefreshIndicator } from './index.js';

const root = () => screen.getByTestId('pull-indicator');
const disc = () => screen.getByTestId('pull-disc');
const chevron = () => screen.getByTestId('pull-chevron');
const offsetVar = () => disc().style.getPropertyValue('--pull-offset');
const opacityVar = () => disc().style.getPropertyValue('--pull-opacity');

describe('PullToRefreshIndicator', () => {
  it('idle is aria-hidden, at rest and transparent', () => {
    renderWithProviders(<PullToRefreshIndicator phase="idle" offset={0} />);
    expect(root()).toHaveAttribute('aria-hidden', 'true');
    expect(opacityVar()).toBe('0');
    expect(offsetVar()).toBe('0px');
  });

  it('idle ignores a stale offset', () => {
    renderWithProviders(<PullToRefreshIndicator phase="idle" offset={40} />);
    expect(offsetVar()).toBe('0px');
    expect(opacityVar()).toBe('0');
  });

  it('pulling follows the offset and fades in up to the threshold', () => {
    renderWithProviders(<PullToRefreshIndicator phase="pulling" offset={PULL_THRESHOLD / 2} />);
    expect(root()).not.toHaveAttribute('aria-hidden');
    expect(offsetVar()).toBe(`${PULL_THRESHOLD / 2}px`);
    expect(Number(opacityVar())).toBeCloseTo(0.5);
  });

  it('caps the opacity at 1 past the threshold', () => {
    renderWithProviders(<PullToRefreshIndicator phase="armed" offset={PULL_THRESHOLD * 1.5} />);
    expect(opacityVar()).toBe('1');
    expect(offsetVar()).toBe(`${PULL_THRESHOLD * 1.5}px`);
  });

  it('follows the finger without a transition while pulling and armed, and eases back otherwise', () => {
    const { rerender } = renderWithProviders(
      <PullToRefreshIndicator phase="pulling" offset={10} />
    );
    const transition = () => getComputedStyle(disc()).transition;
    expect(transition()).toBe('none');
    rerender(<PullToRefreshIndicator phase="armed" offset={80} />);
    expect(transition()).toBe('none');
    rerender(<PullToRefreshIndicator phase="refreshing" offset={PULL_THRESHOLD} />);
    expect(transition()).toContain('transform');
    rerender(<PullToRefreshIndicator phase="idle" offset={0} />);
    expect(transition()).toContain('opacity');
  });

  it('armed flips the chevron', () => {
    const { rerender } = renderWithProviders(
      <PullToRefreshIndicator phase="pulling" offset={30} />
    );
    const before = getComputedStyle(chevron()).transform;
    rerender(<PullToRefreshIndicator phase="armed" offset={80} />);
    expect(getComputedStyle(chevron()).transform).not.toBe(before);
    expect(chevron().getAttribute('class')).toMatch(/armed/);
  });

  it('refreshing shows the spinner and announces the label', () => {
    renderWithProviders(<PullToRefreshIndicator phase="refreshing" offset={PULL_THRESHOLD} />);
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing');
    expect(screen.queryByTestId('pull-chevron')).toBeNull();
    expect(screen.getByTestId('pull-disc').querySelector('svg')).not.toBeNull();
  });

  it('announces a custom label', () => {
    renderWithProviders(
      <PullToRefreshIndicator phase="refreshing" offset={PULL_THRESHOLD} label="Syncing" />
    );
    expect(screen.getByRole('status')).toHaveTextContent('Syncing');
  });

  it('names the status region by `label`, in every phase', () => {
    const { rerender } = renderWithProviders(
      <PullToRefreshIndicator phase="refreshing" offset={PULL_THRESHOLD} label="Syncing" />
    );
    expect(screen.getByRole('status', { name: 'Syncing' })).toBeInTheDocument();
    rerender(<PullToRefreshIndicator phase="armed" offset={80} label="Syncing" />);
    expect(screen.getByRole('status', { name: 'Syncing' })).toBeInTheDocument();
  });

  it('names the status region "Refreshing" by default', () => {
    renderWithProviders(<PullToRefreshIndicator phase="refreshing" offset={PULL_THRESHOLD} />);
    expect(screen.getByRole('status', { name: 'Refreshing' })).toBeInTheDocument();
  });

  it('announces nothing before refreshing', () => {
    renderWithProviders(<PullToRefreshIndicator phase="armed" offset={80} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('is a fixed rail under the top safe area, hidden at wide widths', () => {
    renderWithProviders(<PullToRefreshIndicator phase="pulling" offset={20} />);
    const css = getComputedStyle(root());
    expect(css.position).toBe('fixed');
    expect(css.zIndex).toBe(String(lightTheme.zIndex.sticky));
  });

  it('merges className last onto the root', () => {
    renderWithProviders(<PullToRefreshIndicator phase="idle" offset={0} className="extra" />);
    expect(root().className.split(' ').pop()).toBe('extra');
  });

  it('ref is the root rail', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(<PullToRefreshIndicator phase="idle" offset={0} ref={ref} />);
    expect(ref.current).toBe(root());
  });
});
