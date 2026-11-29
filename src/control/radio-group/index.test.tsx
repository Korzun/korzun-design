import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../test-utils.js';
import type { ChoiceOption } from '../checkbox/index.js';
import { RadioGroup } from './index.js';

const options: ChoiceOption[] = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma', disabled: true },
  { value: 'd', label: 'Delta', description: 'Last one' },
];

const Group = ({
  initial,
  onChange = () => {},
  ...rest
}: {
  initial?: string;
  onChange?: (v: string) => void;
  name?: string;
  disabled?: boolean;
}) => {
  const [value, setValue] = useState<string | undefined>(initial);
  return (
    <RadioGroup
      label="Letters"
      options={options}
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
      {...rest}
    />
  );
};

describe('RadioGroup', () => {
  it('is a radiogroup named by its label, with radios named by option labels', () => {
    renderWithProviders(<Group />);
    expect(screen.getByRole('radiogroup', { name: 'Letters' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeInTheDocument();
  });

  it('a click calls onChange with the option value and checks it', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group onChange={onChange} />);
    await userEvent.click(screen.getByText('Beta'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('radio', { name: 'Beta' })).toBeChecked();
  });

  it('does not flip without a change to value', async () => {
    renderWithProviders(<RadioGroup label="L" options={options} value="a" onChange={() => {}} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Beta' }));
    expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Beta' })).not.toBeChecked();
  });

  it('Tab enters at the checked option', async () => {
    renderWithProviders(<Group initial="b" />);
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Beta' })).toHaveFocus();
  });

  it('ArrowDown and ArrowRight select the next enabled option, skipping disabled, wrapping', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group initial="b" onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('d');
    expect(screen.getByRole('radio', { name: 'Delta' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('a');
    expect(screen.getByRole('radio', { name: 'Alpha' })).toBeChecked();
  });

  it('ArrowUp and ArrowLeft move back, wrapping', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group initial="a" onChange={onChange} />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('d');
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('b');
  });

  it('a disabled option cannot be chosen', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group onChange={onChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Gamma' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disabled disables every option', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group disabled onChange={onChange} />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    await userEvent.click(screen.getByText('Alpha'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('submits the checked value under name, nothing when none is checked', () => {
    const { container, rerender } = renderWithProviders(
      <form>
        <RadioGroup label="L" name="letter" options={options} value="b" onChange={() => {}} />
      </form>
    );
    const form = container.querySelector('form')!;
    expect(new FormData(form).get('letter')).toBe('b');
    rerender(
      <form>
        <RadioGroup
          label="L"
          name="letter"
          options={options}
          value={undefined}
          onChange={() => {}}
        />
      </form>
    );
    expect(new FormData(form).get('letter')).toBeNull();
  });

  it('two groups without a name do not share arrow-key navigation', async () => {
    renderWithProviders(
      <>
        <Group initial="a" />
        <RadioGroup label="Other" options={options} value="a" onChange={() => {}} />
      </>
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('radio', { name: 'Alpha' })[1]).toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'Beta' })[1]).not.toBeChecked();
  });

  it('links an option description', () => {
    renderWithProviders(<Group />);
    expect(screen.getByRole('radio', { name: 'Delta' })).toHaveAccessibleDescription('Last one');
  });

  it('does not stop key events from reaching ancestors', async () => {
    const onKeyDown = vi.fn();
    renderWithProviders(
      <div onKeyDown={onKeyDown}>
        <Group initial="a" />
      </div>
    );
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));
  });

  it('lays out horizontally', () => {
    renderWithProviders(
      <RadioGroup
        label="L"
        direction="horizontal"
        options={options}
        value="a"
        onChange={() => {}}
      />
    );
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
  });
});
