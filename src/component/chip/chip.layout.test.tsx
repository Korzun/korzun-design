// Real layout (headless Chromium): a chip stays one line tall and keeps its × on the
// label's line whatever its children are, and a rich label does not change its height
// or baseline. jsdom has no layout, so these live here rather than in index.test.tsx.
import { cleanup } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import { Book2Icon } from '../../icon/outline/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { Space } from '../space/index.js';
import { Text } from '../text/index.js';
import { Chip, type ChipProps } from './index.js';

afterEach(cleanup);

type Size = NonNullable<ChipProps['size']>;
type Kind = 'plain' | 'clickable' | 'link';

// The recommended inline-icon pattern (Bookplate's library search bar) for md and sm: 14px,
// nudged onto the text, with negative block margins so it never makes the line taller.
// Icons take a className, not a style. An xs tag takes text only: its 9.6px line leaves no
// room for a nudged icon on every font (on CI's it grew the tag by 0.4px).
const iconCss = '.chip-icon { vertical-align: -2px; margin-block: -2px; }';

const contentsFor = (size: Size): Record<string, ReactNode> => {
  const icon = <Book2Icon aria-hidden width={14} height={14} className="chip-icon" />;
  const all: Record<string, ReactNode> = {
    text: 'Adventure',
    'key value (Space)': (
      <Space as="span" gap="xs">
        <Text weight="bold">Subject</Text>
        Adventure
      </Space>
    ),
    'key icon value (Space)': (
      <Space as="span" gap="xs" align="center">
        <Text weight="bold">Subject</Text>
        {icon}
        Adventure
      </Space>
    ),
    'key icon value (inline)': (
      <>
        <b>Subject</b> {icon} Adventure
      </>
    ),
    'a div': <div>Adventure</div>,
  };
  if (size === 'xs') {
    delete all['key icon value (Space)'];
    delete all['key icon value (inline)'];
  }
  return all;
};

const kindProps = (kind: Kind): Partial<ChipProps> =>
  kind === 'clickable' ? { onClick: () => {} } : kind === 'link' ? { href: '#a' } : {};

const chip = (size: Size, kind: Kind, children: ReactNode, removable: boolean, id: string) => (
  <Chip
    {...(kindProps(kind) as object)}
    size={size}
    data-testid={id}
    removeLabel="Remove filter"
    onRemove={removable ? () => {} : undefined}
  >
    {children}
  </Chip>
);

const box = (el: Element) => el.getBoundingClientRect();
const byId = (id: string) => document.querySelector(`[data-testid="${id}"]`)!;

const sizes: Size[] = ['md', 'sm', 'xs'];
const kinds: Kind[] = ['plain', 'clickable', 'link'];

describe.each(sizes)('Chip size %s', (size) => {
  const contents = contentsFor(size);
  describe.each(kinds)('%s', (kind) => {
    // Every variant in a wrapping flex row (which blockifies the chip) and inline in a
    // paragraph of text, with the plain text chip as the reference for both.
    const render = () =>
      renderWithProviders(
        <div style={{ width: 900, fontSize: 16 }}>
          <style>{iconCss}</style>
          <Space wrap>
            {Object.entries(contents).flatMap(([name, children]) => [
              chip(size, kind, children, true, `flex-removable-${name}`),
              chip(size, kind, children, false, `flex-plain-${name}`),
            ])}
          </Space>
          {Object.entries(contents).map(([name, children]) => (
            <p key={name}>
              Before {chip(size, kind, 'Adventure', false, `p-ref-${name}`)} and{' '}
              {chip(size, kind, children, true, `p-removable-${name}`)} and{' '}
              {chip(size, kind, children, false, `p-plain-${name}`)} after.
            </p>
          ))}
        </div>
      );

    it.each(Object.keys(contents))('%s: the × sits on the label line', (name) => {
      render();
      for (const where of ['flex', 'p']) {
        const root = byId(`${where}-removable-${name}`);
        const label = box(root.firstElementChild!);
        const remove = box(root.querySelector('button')!);
        const centre = remove.top + remove.height / 2;
        expect(centre, `${where}: × centre in label box`).toBeGreaterThanOrEqual(label.top);
        expect(centre, `${where}: × centre in label box`).toBeLessThanOrEqual(label.bottom);
        expect(remove.left, `${where}: × after the label`).toBeGreaterThanOrEqual(label.right);
      }
    });

    it.each(Object.keys(contents))('%s: as tall as a text chip, on its baseline', (name) => {
      render();
      const textRemovable = box(byId('flex-removable-text')).height;
      const textPlain = box(byId('flex-plain-text')).height;
      expect(textRemovable, 'removable text chip = plain text chip').toBeCloseTo(textPlain, 1);
      expect(box(byId(`flex-removable-${name}`)).height).toBeCloseTo(textRemovable, 1);
      expect(box(byId(`flex-plain-${name}`)).height).toBeCloseTo(textPlain, 1);
      // Inline in text: the same box as the text-only chip beside it, so the same
      // baseline, and a single fragment (no line break inside the chip).
      const ref = box(byId(`p-ref-${name}`));
      for (const variant of ['removable', 'plain']) {
        const el = byId(`p-${variant}-${name}`);
        expect(el.getClientRects(), `${variant}: one fragment`).toHaveLength(1);
        expect(box(el).height, `${variant}: height in text`).toBeCloseTo(ref.height, 1);
        expect(box(el).top, `${variant}: top in text`).toBeCloseTo(ref.top, 1);
      }
    });
  });
});
