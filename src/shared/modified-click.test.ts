import type { MouseEvent } from 'react';
import { describe, expect, it } from 'vitest';

import { isModifiedClick } from './modified-click.js';

const click = (init: Partial<MouseEvent> = {}) =>
  ({
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    button: 0,
    ...init,
  }) as MouseEvent;

describe('isModifiedClick', () => {
  it('is false for a plain primary click', () => {
    expect(isModifiedClick(click())).toBe(false);
  });

  it.each([
    ['meta', { metaKey: true }],
    ['ctrl', { ctrlKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle button', { button: 1 }],
  ] as const)('is true for a %s click', (_name, init) => {
    expect(isModifiedClick(click(init))).toBe(true);
  });
});
