// client/src/control/number-input/index.test.tsx
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { NumberInput } from './index.js';

describe('NumberInput', () => {
  it('draws an invalid label in the text-grade danger colour, as every field does', async () => {
    const user = userEvent.setup();
    renderWithProviders(<NumberInput label="Index" name="idx" value={undefined} />);
    await user.type(screen.getByLabelText('Index'), '0x10');
    const rgb = (hex: string) =>
      `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
    expect(getComputedStyle(screen.getByText('Index')).color).toBe(
      rgb(lightTheme.color.text.danger)
    );
  });

  it('calls onChange with the parsed number when a valid value is typed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <NumberInput label="Series index" name="seriesIndex" value={undefined} onChange={onChange} />
    );
    const input = document.querySelector('input[name="seriesIndex"]') as HTMLElement;
    await user.type(input, '42');
    expect(onChange).toHaveBeenLastCalledWith(42);
  });

  it('calls onChange with undefined when the field is cleared', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <NumberInput label="Series index" name="seriesIndex" value={5} onChange={onChange} />
    );
    await user.clear(screen.getByDisplayValue('5'));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('calls onValidChange(name, false) when an invalid string is entered', async () => {
    const user = userEvent.setup();
    const onValidChange = vi.fn();
    renderWithProviders(
      <NumberInput label="Index" name="idx" value={undefined} onValidChange={onValidChange} />
    );
    const input = document.querySelector('input[name="idx"]') as HTMLElement;
    await user.type(input, 'abc');
    expect(onValidChange).toHaveBeenCalledWith('idx', false);
  });

  it('treats hex text as invalid instead of reporting 0', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onValidChange = vi.fn();
    renderWithProviders(
      <NumberInput
        label="Index"
        name="idx"
        value={undefined}
        onChange={onChange}
        onValidChange={onValidChange}
      />
    );
    await user.type(screen.getByLabelText('Index'), '0x10');
    expect(onValidChange).toHaveBeenLastCalledWith('idx', false);
    // Only the leading "0" is a number; "0x1" and "0x10" report nothing.
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('calls onValidChange(name, true) when the field recovers from invalid', async () => {
    const user = userEvent.setup();
    const onValidChange = vi.fn();
    renderWithProviders(
      <NumberInput label="Index" name="idx" value={undefined} onValidChange={onValidChange} />
    );
    const input = document.querySelector('input[name="idx"]') as HTMLElement;
    await user.type(input, 'abc');
    await user.clear(input);
    await user.type(input, '5');
    expect(onValidChange).toHaveBeenCalledWith('idx', true);
  });

  it('displays the updated value when the external value prop changes', () => {
    const { rerender } = renderWithProviders(<NumberInput label="Index" name="idx" value={1} />);
    expect(screen.getByDisplayValue('1')).toBeInTheDocument();
    rerender(<NumberInput label="Index" name="idx" value={99} />);
    expect(screen.getByDisplayValue('99')).toBeInTheDocument();
  });
});

describe('NumberInput accessible name', () => {
  it('names the input after its visible label', () => {
    renderWithProviders(<NumberInput name="year" label="Year" value={undefined} />);
    expect(screen.getByRole('textbox', { name: 'Year' })).toBeInTheDocument();
  });

  it('names a label-less input with ariaLabel', () => {
    renderWithProviders(
      <NumberInput name="year" label={undefined} ariaLabel="Year" value={undefined} />
    );
    expect(screen.getByRole('textbox', { name: 'Year' })).toBeInTheDocument();
  });
});
