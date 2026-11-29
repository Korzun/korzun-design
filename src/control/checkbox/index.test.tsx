import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Checkbox, CheckboxGroup, type ChoiceOption } from './index.js';

const Controlled = ({ onChange = () => {} }: { onChange?: (c: boolean) => void }) => {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox
      label="Remember me"
      checked={checked}
      onChange={(c) => {
        setChecked(c);
        onChange(c);
      }}
    />
  );
};

describe('Checkbox', () => {
  it('is a checkbox named by its label', () => {
    renderWithProviders(<Checkbox label="Remember me" checked={false} onChange={() => {}} />);
    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeInTheDocument();
  });

  it('a click calls onChange with the new state', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Controlled onChange={onChange} />);
    await userEvent.click(screen.getByText('Remember me'));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox')).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it('Tab focuses it and Space toggles', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Controlled onChange={onChange} />);
    await userEvent.tab();
    expect(screen.getByRole('checkbox')).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('does not flip without a change to checked', async () => {
    renderWithProviders(<Checkbox label="A" checked={false} onChange={() => {}} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('indeterminate sets the DOM property and clears again', () => {
    const { rerender } = renderWithProviders(
      <Checkbox label="All" checked={false} indeterminate onChange={() => {}} />
    );
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    rerender(<Checkbox label="All" checked={false} onChange={() => {}} />);
    expect(box.indeterminate).toBe(false);
  });

  it('leaves the mixed state to the native indeterminate property, with no aria-checked', () => {
    renderWithProviders(<Checkbox label="All" checked={false} indeterminate onChange={() => {}} />);
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box).not.toHaveAttribute('aria-checked');
    expect(box.indeterminate).toBe(true);
    expect(box).toBePartiallyChecked();
  });

  it('lets a parent clear indeterminate on change', async () => {
    const Parent = () => {
      const [state, setState] = useState({ checked: false, indeterminate: true });
      return (
        <Checkbox
          label="All"
          checked={state.checked}
          indeterminate={state.indeterminate}
          onChange={(checked) => setState({ checked, indeterminate: false })}
        />
      );
    };
    renderWithProviders(<Parent />);
    const box = screen.getByRole('checkbox') as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
    await userEvent.click(box);
    expect(box.checked).toBe(true);
    expect(box.indeterminate).toBe(false);
    expect(box).not.toBePartiallyChecked();
    await userEvent.click(box);
    expect(box.checked).toBe(false);
    expect(box.indeterminate).toBe(false);
  });

  it('submits nothing while disabled, even when checked', () => {
    const { container } = renderWithProviders(
      <form>
        <Checkbox name="remember" label="A" checked disabled onChange={() => {}} />
      </form>
    );
    expect([...new FormData(container.querySelector('form')!).keys()]).toEqual([]);
  });

  it.each([
    ['empty string', ''],
    ['false', false],
    ['null', null],
  ])('renders no description for %s', (_name, description) => {
    renderWithProviders(
      <Checkbox label="A" description={description} checked={false} onChange={() => {}} />
    );
    const box = screen.getByRole('checkbox');
    expect(box).not.toHaveAttribute('aria-describedby');
    expect(box.closest('label')).toHaveTextContent(/^A$/);
  });

  it('keeps a numeric 0 as content, linked as the description rather than left stray', () => {
    renderWithProviders(<Checkbox label="A" description={0} checked={false} onChange={() => {}} />);
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('0');
  });

  it('keeps the control exactly one body line tall, so the box centres on the first line', () => {
    renderWithProviders(<Checkbox label="A" checked={false} onChange={() => {}} />);
    const control = screen.getByRole('checkbox').parentElement!;
    // `theme.lineHeight.body` is the line height the app sets on its text, so a control
    // of that many ems is one line tall.
    expect(getComputedStyle(control).height).toBe(`${lightTheme.lineHeight.body}em`);
  });

  it('indeterminate click asks for the opposite of checked', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Checkbox label="All" checked={false} indeterminate onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('disabled blocks clicks and keys and leaves the tab order', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Checkbox label="A" checked={false} disabled onChange={onChange} />);
    await userEvent.click(screen.getByText('A'));
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).toBeDisabled();
    expect(screen.getByRole('checkbox')).not.toHaveFocus();
  });

  it('submits name=on when checked and nothing when not', () => {
    const { container, rerender } = renderWithProviders(
      <form>
        <Checkbox name="remember" label="A" checked onChange={() => {}} />
      </form>
    );
    const form = container.querySelector('form')!;
    expect(new FormData(form).get('remember')).toBe('on');
    rerender(
      <form>
        <Checkbox name="remember" label="A" checked={false} onChange={() => {}} />
      </form>
    );
    expect(new FormData(form).get('remember')).toBeNull();
  });

  it('submits `value` when given', () => {
    const { container } = renderWithProviders(
      <form>
        <Checkbox name="plan" value="pro" label="A" checked onChange={() => {}} />
      </form>
    );
    expect(new FormData(container.querySelector('form')!).get('plan')).toBe('pro');
  });

  it('links the description with aria-describedby, outside the name', () => {
    renderWithProviders(
      <Checkbox label="Remember me" description="Keeps you signed in" checked onChange={() => {}} />
    );
    const box = screen.getByRole('checkbox', { name: 'Remember me' });
    expect(box).toHaveAccessibleDescription('Keeps you signed in');
  });

  it('clicking the description toggles', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <Checkbox label="A" description="More" checked={false} onChange={onChange} />
    );
    await userEvent.click(screen.getByText('More'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('puts className on the root, last', () => {
    renderWithProviders(<Checkbox label="A" className="mine" checked onChange={() => {}} />);
    const root = screen.getByRole('checkbox').closest('label')!;
    expect(root).toHaveClass('mine');
    expect([...root.classList].pop()).toBe('mine');
  });

  it('ref is the input', () => {
    const ref = createRef<HTMLInputElement>();
    renderWithProviders(<Checkbox ref={ref} label="A" checked onChange={() => {}} />);
    expect(ref.current).toBe(screen.getByRole('checkbox'));
  });

  it('does not stop key events from reaching ancestors', async () => {
    const onKeyDown = vi.fn();
    renderWithProviders(
      <div onKeyDown={onKeyDown}>
        <Checkbox label="A" checked={false} onChange={() => {}} />
      </div>
    );
    await userEvent.tab();
    await userEvent.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'Escape' }));
  });

  it('draws the box with a fixed small corner at any depth', () => {
    const box = () => screen.getByRole('checkbox').nextElementSibling!;
    renderWithProviders(
      <Page>
        <Checkbox label="A" checked onChange={() => {}} />
      </Page>
    );
    expect(getComputedStyle(box()).borderRadius).toBe(lightTheme.radius.sm);
  });

  it('the box corner is the same two surfaces deep', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Surface>
            <Checkbox label="A" checked onChange={() => {}} />
          </Surface>
        </Surface>
      </Page>
    );
    expect(getComputedStyle(screen.getByRole('checkbox').nextElementSibling!).borderRadius).toBe(
      lightTheme.radius.sm
    );
  });
});

const options: ChoiceOption[] = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Gamma', description: 'Third' },
];

const Group = ({
  initial = [],
  onChange = () => {},
  ...rest
}: {
  initial?: string[];
  onChange?: (v: string[]) => void;
  name?: string;
  disabled?: boolean;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <CheckboxGroup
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

describe('CheckboxGroup', () => {
  it('is a group named by its label', () => {
    renderWithProviders(<Group />);
    expect(screen.getByRole('group', { name: 'Letters' })).toBeInTheDocument();
  });

  it('yields values in option order, not click order', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Gamma' }));
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'c']);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Gamma' }));
    expect(onChange).toHaveBeenLastCalledWith(['a']);
  });

  it('a disabled option cannot toggle', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Beta' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disabled disables every option', () => {
    renderWithProviders(<Group disabled />);
    for (const box of screen.getAllByRole('checkbox')) expect(box).toBeDisabled();
  });

  it('keeps a value that is not an option', async () => {
    const onChange = vi.fn();
    renderWithProviders(<Group initial={['zzz']} onChange={onChange} />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Alpha' }));
    expect(onChange).toHaveBeenCalledWith(['a', 'zzz']);
  });

  it('submits one entry per checked option under name', () => {
    const { container } = renderWithProviders(
      <form>
        <CheckboxGroup
          label="L"
          name="letters"
          options={options}
          value={['a', 'c']}
          onChange={() => {}}
        />
      </form>
    );
    expect(new FormData(container.querySelector('form')!).getAll('letters')).toEqual(['a', 'c']);
  });

  it('links an option description', () => {
    renderWithProviders(<Group />);
    expect(screen.getByRole('checkbox', { name: 'Gamma' })).toHaveAccessibleDescription('Third');
  });

  it('forwards ref to the fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>();
    renderWithProviders(
      <CheckboxGroup label="L" options={options} value={[]} onChange={() => {}} ref={ref} />
    );
    expect(ref.current).toBe(screen.getByRole('group', { name: 'L' }));
    expect(ref.current?.tagName).toBe('FIELDSET');
  });

  it('merges className last on the fieldset', () => {
    renderWithProviders(
      <CheckboxGroup label="L" options={options} value={[]} onChange={() => {}} className="mine" />
    );
    expect(screen.getByRole('group', { name: 'L' }).className).toMatch(/mine$/);
  });
});

describe('Checkbox drawn state', () => {
  const box = () => screen.getByRole('checkbox').nextElementSibling as HTMLElement;
  const path = () => box().querySelector('path')?.getAttribute('d') ?? null;
  const filled = () => {
    const css = getComputedStyle(box());
    return css.backgroundColor === css.borderColor;
  };

  it('unchecked: no glyph, box not filled', () => {
    renderWithProviders(<Checkbox label="A" checked={false} onChange={() => {}} />);
    expect(path()).toBeNull();
    expect(filled()).toBe(false);
  });

  it('checked: filled with the tick', () => {
    renderWithProviders(<Checkbox label="A" checked onChange={() => {}} />);
    expect(filled()).toBe(true);
    expect(path()).toContain('l3.5 3.5');
  });

  it('indeterminate: filled with a dash, not the tick', () => {
    renderWithProviders(<Checkbox label="A" checked={false} indeterminate onChange={() => {}} />);
    expect(filled()).toBe(true);
    expect(path()).toBe('M5 10h10');
  });

  it('keeps the native indeterminate state after a click while the prop stays true', async () => {
    renderWithProviders(<Checkbox label="A" checked={false} indeterminate onChange={() => {}} />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect((screen.getByRole('checkbox') as HTMLInputElement).indeterminate).toBe(true);
  });

  it('aligns the box to the first line of the label, not the whole block', () => {
    renderWithProviders(
      <Checkbox label="A" description="More" checked={false} onChange={() => {}} />
    );
    const row = screen.getByRole('checkbox').closest('label')!.firstElementChild!;
    expect(getComputedStyle(row).alignItems).toBe('flex-start');
  });
});
