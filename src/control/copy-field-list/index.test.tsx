import { screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { CopyField } from '../copy-field/index.js';
import { CopyFieldList } from './index.js';

describe('CopyFieldList', () => {
  it('lays out three columns with a medium gap: label shrinks after the value, actions never', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <CopyFieldList ref={ref}>
        <CopyField layout="inline" label="URL" value="abc" />
      </CopyFieldList>
    );
    const style = getComputedStyle(ref.current!);
    expect(style.display).toBe('grid');
    expect(style.gridTemplateColumns).toBe('minmax(0, max-content) minmax(0, 1fr) max-content');
    expect(style.columnGap).toBe(style.rowGap);
    expect(style.columnGap).not.toBe('');
  });

  it('gives every inline field a subgrid row', () => {
    renderWithProviders(
      <CopyFieldList>
        <CopyField layout="inline" label="First" value="a" />
        <CopyField layout="inline" label="Second" value="b" />
      </CopyFieldList>
    );
    for (const name of ['First', 'Second']) {
      const style = getComputedStyle(screen.getByRole('group', { name }));
      expect(style.display).toBe('grid');
      expect(style.gridTemplateColumns).toBe('subgrid');
    }
  });

  it('leaves a field outside a list alone', () => {
    renderWithProviders(<CopyField layout="inline" label="Alone" value="a" />);
    expect(getComputedStyle(screen.getByRole('group')).display).not.toBe('grid');
  });

  it('a stacked field spans every column', () => {
    renderWithProviders(
      <CopyFieldList>
        <CopyField label="Key" value="abc" />
      </CopyFieldList>
    );
    const style = getComputedStyle(screen.getByRole('group', { name: 'Key' }));
    expect(style.gridColumn).toBe('1 / -1');
    expect(style.display).not.toBe('grid');
  });

  it('an unlabelled inline field keeps an empty label cell so its value sits in column 2', () => {
    renderWithProviders(
      <CopyFieldList>
        <CopyField layout="inline" value="no-label-value" />
      </CopyFieldList>
    );
    const value = screen.getByText('no-label-value');
    const cell = value.parentElement!.firstElementChild!;
    expect(cell).not.toBe(value);
    expect(cell.tagName).toBe('SPAN');
    expect(cell.getAttribute('aria-hidden')).toBe('true');
    expect(cell.textContent).toBe('');
    expect(getComputedStyle(cell).gridColumn).toMatch(/^1\b/);
    expect(getComputedStyle(value).gridColumn).toMatch(/^2\b/);
  });

  it('a labelled field adds no empty cell, and none outside a list', () => {
    renderWithProviders(
      <>
        <CopyFieldList>
          <CopyField layout="inline" label="URL" value="listed" />
        </CopyFieldList>
        <CopyField layout="inline" value="loose" />
      </>
    );
    expect(screen.getByText('listed').parentElement!.querySelector('[aria-hidden]')).toBeNull();
    expect(screen.getByText('loose').parentElement!.querySelector('[aria-hidden]')).toBeNull();
  });

  it('on a phone the label ellipsises and the actions keep their width, so buttons never overlap it', () => {
    renderWithProviders(
      <CopyFieldList>
        <CopyField layout="inline" secret label="API token" value="tok" />
      </CopyFieldList>
    );
    const label = getComputedStyle(screen.getByText('API token'));
    expect(label.minWidth).toBe('0px');
    expect(label.overflow).toBe('hidden');
    expect(label.textOverflow).toBe('ellipsis');
    expect(label.whiteSpace).toBe('nowrap');
    const actions = screen.getByRole('button', { name: 'Show' }).parentElement!;
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Copy' }));
    expect(getComputedStyle(actions).minWidth).toBe('max-content');
    expect(getComputedStyle(actions).justifySelf).toBe('end');
  });

  it('merges className and forwards ref to the root div', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(
      <CopyFieldList ref={ref} className="mine">
        <CopyField layout="inline" label="URL" value="abc" />
      </CopyFieldList>
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current!.classList.contains('mine')).toBe(true);
  });
});
