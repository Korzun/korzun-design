import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { TextInput } from './index.js';

/** A colour's red, green and blue channels, from hex or rgb() alike. */
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

const counter = /^\d+\/\d+$/;

it('shows a character counter as the field approaches its limit', () => {
  renderWithProviders(<TextInput name="name" value={'a'.repeat(95)} maxLength={100} />);
  expect(screen.getByText('95/100')).toBeInTheDocument();
});

it('hides the counter while the field is far from its limit', () => {
  renderWithProviders(<TextInput name="name" value={'a'.repeat(50)} maxLength={100} />);
  expect(screen.queryByText('50/100')).not.toBeInTheDocument();
});

it('shows the counter for a short field only near the limit', () => {
  // Threshold floor is 10 chars, so a 50-char field stays clean until 40.
  const { rerender } = renderWithProviders(
    <TextInput name="name" value={'a'.repeat(39)} maxLength={50} />
  );
  expect(screen.queryByText(counter)).not.toBeInTheDocument();

  rerender(<TextInput name="name" value={'a'.repeat(41)} maxLength={50} />);
  expect(screen.getByText('41/50')).toBeInTheDocument();
});

it('renders no counter when maxLength is not set', () => {
  renderWithProviders(<TextInput name="name" value={'a'.repeat(95)} />);
  expect(screen.queryByText(counter)).not.toBeInTheDocument();
});

it('names the input after its visible label', () => {
  renderWithProviders(<TextInput name="title" label="Title" value={undefined} />);
  expect(screen.getByRole('textbox', { name: 'Title' })).toBeInTheDocument();
});

it('names a label-less input with ariaLabel', () => {
  renderWithProviders(<TextInput name="q" ariaLabel="Search books" value={undefined} />);
  expect(screen.getByRole('textbox', { name: 'Search books' })).toBeInTheDocument();
});

it('gives two inputs with the same label distinct names', () => {
  renderWithProviders(
    <>
      <TextInput name="a" label="Title" value={undefined} />
      <TextInput name="b" label="Title" value={undefined} />
    </>
  );
  const [first, second] = screen.getAllByRole('textbox', { name: 'Title' });
  expect(first).not.toBe(second);
  expect(first!.id).not.toBe(second!.id);
});

it('calls the action when its icon button is clicked', async () => {
  const action = vi.fn();
  const Icon = () => <svg />;
  renderWithProviders(
    <TextInput name="q" value={undefined} action={{ icon: Icon, action, ariaLabel: 'Clear' }} />
  );
  await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
  expect(action).toHaveBeenCalledTimes(1);
});

describe('prefix', () => {
  const Icon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg data-testid="prefix-icon" {...props} />
  );

  it('draws the icon inside the field, hidden from screen readers and clicks', () => {
    renderWithProviders(<TextInput name="q" ariaLabel="Search" value={undefined} prefix={Icon} />);
    const icon = screen.getByTestId('prefix-icon');
    const holder = icon.parentElement!;
    expect(holder).toHaveAttribute('aria-hidden', 'true');
    expect(getComputedStyle(holder).pointerEvents).toBe('none');
    expect(screen.getByRole('textbox', { name: 'Search' })).toBeInTheDocument();
  });

  it('moves the text clear of the icon', () => {
    const { rerender } = renderWithProviders(
      <TextInput name="q" ariaLabel="Search" value={undefined} />
    );
    const plain = getComputedStyle(screen.getByRole('textbox')).paddingLeft;
    rerender(<TextInput name="q" ariaLabel="Search" value={undefined} prefix={Icon} />);
    const padded = getComputedStyle(screen.getByRole('textbox')).paddingLeft;
    expect(padded).not.toBe(plain);
    expect(padded).toContain('20px');
  });

  it('renders no icon holder without a prefix', () => {
    const { container } = renderWithProviders(<TextInput name="q" value={undefined} />);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it('works alongside an action', async () => {
    const action = vi.fn();
    renderWithProviders(
      <TextInput
        name="q"
        ariaLabel="Search"
        value="dune"
        prefix={Icon}
        action={{ icon: Icon, action, ariaLabel: 'Clear search' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(action).toHaveBeenCalledTimes(1);
    expect(screen.getAllByTestId('prefix-icon')).toHaveLength(2);
  });
});

describe('disabled', () => {
  it('disables the input and the action, and typing changes nothing', async () => {
    const onChange = vi.fn();
    const action = vi.fn();
    const Icon = () => <svg />;
    renderWithProviders(
      <TextInput
        name="q"
        label="Title"
        value="Dune"
        disabled
        onChange={onChange}
        action={{ icon: Icon, action, ariaLabel: 'Clear' }}
      />
    );
    const input = screen.getByRole('textbox', { name: 'Title' });
    expect(input).toBeDisabled();
    await userEvent.type(input, 'xyz');
    expect(input).toHaveValue('Dune');
    expect(onChange).not.toHaveBeenCalled();
    const button = screen.getByRole('button', { name: 'Clear' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button);
    expect(action).not.toHaveBeenCalled();
  });
});

describe('disabled with a message', () => {
  const opacityOf = (el: Element) => getComputedStyle(el).opacity;

  it.each([
    ['error', { error: 'Required' }],
    ['help', { help: 'Six digits' }],
  ] as const)('keeps the %s message at full strength while the field fades', (_n, msg) => {
    const { container } = renderWithProviders(
      <TextInput name="n" label="Code" value="" disabled {...msg} />
    );
    const message = document.querySelector('[aria-live="polite"]')!;
    expect(message.textContent).not.toBe('');
    // No ancestor of the message, up to the root, may carry a fade.
    for (let el: Element | null = message; el; el = el.parentElement) {
      expect(['', '1'], el.className).toContain(opacityOf(el));
    }
    expect(opacityOf(screen.getByText('Code'))).toBe('0.5');
    expect(opacityOf(screen.getByRole('textbox').parentElement!)).toBe('0.5');
    expect(container.firstElementChild).toBeTruthy();
  });
});

describe('readOnly', () => {
  it('blocks typing, stays focusable and keeps focus', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <TextInput name="n" label="Name" value="Ada" readOnly onChange={onChange} />
    );
    const input = screen.getByRole('textbox', { name: 'Name' });
    expect(input).toHaveAttribute('readonly');
    expect(input).not.toBeDisabled();
    await userEvent.click(input);
    await userEvent.keyboard('xyz');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('Ada');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('leaves the action button usable', async () => {
    const action = vi.fn();
    renderWithProviders(
      <TextInput
        name="n"
        label="Name"
        value="Ada"
        readOnly
        action={{ icon: () => <svg />, action, ariaLabel: 'Copy' }}
      />
    );
    const button = screen.getByRole('button', { name: 'Copy' });
    expect(button).not.toHaveAttribute('aria-disabled');
    await userEvent.click(button);
    expect(action).toHaveBeenCalledOnce();
  });

  it('is off by default', () => {
    renderWithProviders(<TextInput name="n" label="Name" value="Ada" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('readonly');
  });
});

describe('onBlur', () => {
  it('is called once, with the event, on tab-out', async () => {
    const onBlur = vi.fn();
    renderWithProviders(<TextInput name="q" ariaLabel="Search" value="" onBlur={onBlur} />);
    await userEvent.click(screen.getByRole('textbox'));
    expect(onBlur).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onBlur.mock.calls[0]![0].target).toBe(screen.getByRole('textbox'));
  });
});

describe('error and help', () => {
  const input = () => screen.getByRole('textbox');
  const described = () => document.getElementById(input().getAttribute('aria-describedby')!);

  it('error marks the input invalid, describes it and turns the border red', () => {
    renderWithProviders(<TextInput name="n" label="Name" value="" error="Required" />);
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(described()).toHaveTextContent('Required');
    expect(channels(getComputedStyle(input()).borderColor)).toEqual(
      channels(lightTheme.color.danger.default)
    );
    expect(channels(getComputedStyle(described()!).color)).toEqual(
      channels(lightTheme.color.text.danger)
    );
    // Text-grade red, not the lower-contrast `danger.default`.
    expect(channels(getComputedStyle(screen.getByText('Name')).color)).toEqual(
      channels(lightTheme.color.text.danger)
    );
  });

  it('help describes the input in muted text and does not mark it invalid', () => {
    renderWithProviders(<TextInput name="n" label="Email" value="" help="We never share it" />);
    expect(described()).toHaveTextContent('We never share it');
    expect(channels(getComputedStyle(described()!).color)).toEqual(
      channels(lightTheme.color.text.secondary)
    );
    expect(input()).not.toHaveAttribute('aria-invalid');
  });

  it('with both, shows and describes only the error', () => {
    renderWithProviders(
      <TextInput name="n" label="Email" value="" help="We never share it" error="Required" />
    );
    expect(screen.queryByText('We never share it')).not.toBeInTheDocument();
    expect(described()).toHaveTextContent('Required');
  });

  it('describes nothing without a message', () => {
    renderWithProviders(<TextInput name="n" label="Email" value="" />);
    expect(input()).not.toHaveAttribute('aria-describedby');
    expect(input()).not.toHaveAttribute('aria-invalid');
  });

  it('a failing validate also sets aria-invalid, with no message of its own', async () => {
    renderWithProviders(
      <TextInput name="n" label="Email" value="" validate={(t) => t.length < 3} />
    );
    await userEvent.type(input(), 'abcd');
    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).not.toHaveAttribute('aria-describedby');
  });

  it('keeps a live region that announces an error set later', () => {
    const { rerender } = renderWithProviders(<TextInput name="n" label="Name" value="" />);
    const region = document.querySelector('[aria-live="polite"]')!;
    expect(region).toBeInTheDocument();
    expect(region).toBeEmptyDOMElement();
    // Not display:none, or screen readers would miss content that appears with it.
    expect(getComputedStyle(region).display).not.toBe('none');
    expect(getComputedStyle(region).height).toBe('0px');
    expect(input()).not.toHaveAttribute('aria-describedby');
    rerender(<TextInput name="n" label="Name" value="" error="Required" />);
    expect(document.querySelector('[aria-live="polite"]')).toBe(region);
    expect(region).toHaveTextContent('Required');
    expect(input()).toHaveAttribute('aria-describedby', region.id);
  });

  it('shows the message in every layout', () => {
    renderWithProviders(
      <>
        <TextInput name="a" layout="horizontal" ariaLabel="A" value="" error="Bad A" />
        <TextInput name="b" layout="vertical" ariaLabel="B" value="" error="Bad B" />
        <TextInput name="c" layout="inline" ariaLabel="C" value="" error="Bad C" />
      </>
    );
    expect(screen.getByRole('textbox', { name: 'A' })).toHaveAccessibleDescription('Bad A');
    expect(screen.getByRole('textbox', { name: 'B' })).toHaveAccessibleDescription('Bad B');
    expect(screen.getByRole('textbox', { name: 'C' })).toHaveAccessibleDescription('Bad C');
  });
});

describe('fullWidth', () => {
  it.each(['horizontal', 'vertical', 'inline'] as const)('fills its row in %s', (layout) => {
    const { container } = renderWithProviders(
      <TextInput name="n" layout={layout} label="Name" value="" fullWidth />
    );
    const root = container.firstElementChild!;
    expect(getComputedStyle(root).width).toBe('100%');
    expect(getComputedStyle(root).display).toBe('flex');
    expect(
      getComputedStyle(root.querySelector('input')!.parentElement!.parentElement!).flexGrow
    ).toBe('1');
    expect(getComputedStyle(root.querySelector('input')!).flexGrow).toBe('1');
  });

  it('leaves the inline layout shrink-to-fit by default', () => {
    const { container } = renderWithProviders(
      <TextInput name="n" layout="inline" label="Name" value="" />
    );
    expect(getComputedStyle(container.firstElementChild!).display).toBe('inline-flex');
  });
});

describe('narrow rows', () => {
  // A native input is as wide as its `size` (about 20 characters, wider at the
  // 16px phone font) unless allowed to shrink, so it overflowed a phone-width row.
  it('lets the field shrink below its intrinsic width', () => {
    const { container } = renderWithProviders(<TextInput name="n" label="Name" value="" />);
    expect(getComputedStyle(container.querySelector('input')!).minWidth).toBe('0px');
  });
});
