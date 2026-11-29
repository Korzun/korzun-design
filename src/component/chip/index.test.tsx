import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Chip } from './index.js';

// jsdom normalises colours (`#8a5e00` → `rgb(138, 94, 0)`, spacing in rgba());
// compare channel lists so a hex token and its computed rgb() form match.
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
  return (color.match(/[\d.]+/g) ?? []).map(Number);
};

const expectTone = (el: HTMLElement, chip: { text: string; bg: string; border: string }) => {
  const computed = getComputedStyle(el);
  expect(channels(computed.color)).toEqual(channels(chip.text));
  expect(channels(computed.backgroundColor)).toEqual(channels(chip.bg));
  expect(channels(computed.borderColor)).toEqual(channels(chip.border));
};

describe('Chip', () => {
  it('renders the compact variant only when size="sm"', () => {
    renderWithProviders(
      <>
        <Chip>Default</Chip>
        <Chip size="sm">Compact</Chip>
      </>
    );
    // react-jss embeds the rule name in the generated class, so the compact
    // `sm` rule is present on the small chip and absent on the default one.
    expect(screen.getByText('Default').className).not.toMatch(/\bsm\b|sm-/);
    expect(screen.getByText('Compact').className).toMatch(/sm/);
  });

  it('defaults to the subject tone', () => {
    renderWithProviders(<Chip>Default</Chip>);
    expectTone(screen.getByText('Default'), lightTheme.color.chip.subject);
  });

  it('colours from the given tone', () => {
    renderWithProviders(<Chip tone="author">Published</Chip>);
    expectTone(screen.getByText('Published'), lightTheme.color.chip.author);
  });

  it('renders the neutral tone grey', () => {
    renderWithProviders(<Chip tone="neutral">No change</Chip>);
    expectTone(screen.getByText('No change'), lightTheme.color.chip.neutral);
  });

  it.each(['success', 'warning', 'danger', 'info'] as const)(
    'renders the %s status tone',
    (tone) => {
      renderWithProviders(<Chip tone={tone}>{tone}</Chip>);
      expectTone(screen.getByText(tone), lightTheme.color.chip[tone]);
    }
  );

  it('keeps size and onClick working with a tone', () => {
    const onClick = vi.fn();
    renderWithProviders(
      <Chip tone="neutral" size="sm" onClick={onClick}>
        Chip
      </Chip>
    );
    const chip = screen.getByRole('button', { name: 'Chip' });
    expect(chip.className).toMatch(/sm/);
    expectTone(chip, lightTheme.color.chip.neutral);
    fireEvent.click(chip);
    fireEvent.keyDown(chip, { key: 'Enter' });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  describe('onRemove', () => {
    afterEach(() => vi.restoreAllMocks());

    it('renders a Remove button that calls onRemove once on click and on Enter', async () => {
      const user = userEvent.setup();
      const onRemove = vi.fn();
      renderWithProviders(<Chip onRemove={onRemove}>Fantasy</Chip>);
      const button = screen.getByRole('button', { name: 'Remove Fantasy' });
      await user.click(button);
      expect(onRemove).toHaveBeenCalledTimes(1);
      button.focus();
      await user.keyboard('{Enter}');
      expect(onRemove).toHaveBeenCalledTimes(2);
    });

    it('does not trigger the chip onClick', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const onRemove = vi.fn();
      renderWithProviders(
        <Chip onClick={onClick} onRemove={onRemove}>
          Fantasy
        </Chip>
      );
      const button = screen.getByRole('button', { name: 'Remove Fantasy' });
      await user.click(button);
      button.focus();
      await user.keyboard('{Enter}');
      await user.keyboard(' ');
      expect(onRemove).toHaveBeenCalledTimes(3);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('nests no interactive control inside another when clickable and removable', () => {
      const { container } = renderWithProviders(
        <Chip onClick={() => {}} onRemove={() => {}}>
          Fantasy
        </Chip>
      );
      expect(screen.getAllByRole('button')).toHaveLength(2);
      expect(
        container.querySelectorAll(
          '[role="button"] button, [role="button"] [role="button"], button button'
        )
      ).toHaveLength(0);
    });

    it('lets Escape from the remove button reach ancestors', async () => {
      const user = userEvent.setup();
      const onKeyDown = vi.fn();
      renderWithProviders(
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions
        <div onKeyDown={onKeyDown}>
          <Chip onRemove={() => {}}>Fantasy</Chip>
        </div>
      );
      screen.getByRole('button', { name: 'Remove Fantasy' }).focus();
      await user.keyboard('{Escape}');
      expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    it('has no button without onRemove', () => {
      renderWithProviders(<Chip>Fantasy</Chip>);
      expect(screen.queryByRole('button')).toBeNull();
    });

    it('removeLabel overrides the default name', () => {
      renderWithProviders(
        <Chip onRemove={() => {}} removeLabel="Drop genre">
          Fantasy
        </Chip>
      );
      expect(screen.getByRole('button', { name: 'Drop genre' })).toBeTruthy();
    });

    it('warns in development when the children are not a string and there is no removeLabel', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderWithProviders(
        <Chip onRemove={() => {}}>
          <b>Fantasy</b>
        </Chip>
      );
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0][0]).toMatch(/removeLabel/);
    });

    it('does not warn for string children or when removeLabel is set', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      renderWithProviders(
        <>
          <Chip onRemove={() => {}}>Fantasy</Chip>
          <Chip onRemove={() => {}} removeLabel="Remove it">
            <b>Fantasy</b>
          </Chip>
        </>
      );
      expect(warn).not.toHaveBeenCalled();
    });
  });
});
