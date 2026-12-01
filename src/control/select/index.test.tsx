import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import { Select } from './index.js';

const options = ['Fantasy', 'Horror', 'Science Fiction', 'Thriller'];

describe('Select', () => {
  describe('closed state', () => {
    it('shows placeholder when no value selected', () => {
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick a genre…" />
      );
      expect(screen.getByRole('button', { name: 'Pick a genre…' })).toBeInTheDocument();
    });

    it('shows selected label when value is set', () => {
      renderWithProviders(<Select name="genre" options={options} value="Science Fiction" />);
      expect(screen.getByRole('button', { name: 'Science Fiction' })).toBeInTheDocument();
    });

    it('shows clear button when a value is selected', () => {
      renderWithProviders(<Select name="genre" options={options} value="Horror" />);
      expect(screen.getByRole('button', { name: 'Clear' })).toBeInTheDocument();
    });

    it('hides clear button when no value is selected', () => {
      renderWithProviders(<Select name="genre" options={options} value={undefined} />);
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('hides clear button when clearable is false even with a value', () => {
      renderWithProviders(
        <Select name="genre" options={options} value="Horror" clearable={false} />
      );
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });

    it('calls onChange(undefined) when clear is clicked', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select name="genre" options={options} value="Horror" onChange={onChange} />
      );
      await user.click(screen.getByRole('button', { name: 'Clear' }));
      expect(onChange).toHaveBeenCalledWith(undefined);
    });

    it('shows label text for object option whose value matches', () => {
      const objOptions = [
        { label: 'Science Fiction', value: 'sci-fi' },
        { label: 'Fantasy', value: 'fantasy' },
      ];
      renderWithProviders(<Select name="genre" options={objOptions} value="sci-fi" />);
      expect(screen.getByRole('button', { name: 'Science Fiction' })).toBeInTheDocument();
    });
  });

  describe('open state', () => {
    it('opens dropdown on click', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('shows all options when opened', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getAllByRole('option')).toHaveLength(4);
    });

    it('filters options as user types', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.type(screen.getByRole('textbox', { name: 'Search' }), 'sci');
      const opts = screen.getAllByRole('option');
      expect(opts).toHaveLength(1);
      expect(opts[0]).toHaveTextContent('Science Fiction');
    });

    it('shows No results when query matches nothing', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.type(screen.getByRole('textbox', { name: 'Search' }), 'xyz');
      expect(screen.getByRole('option')).toHaveTextContent('No results');
    });

    it('calls onChange with the option value when an option is clicked', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(screen.getByRole('option', { name: 'Science Fiction' }));
      expect(onChange).toHaveBeenCalledWith('Science Fiction');
    });

    it('calls onChange with the object value field when object options used', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const objOptions = [
        { label: 'Science Fiction', value: 'sci-fi' },
        { label: 'Fantasy', value: 'fantasy' },
      ];
      renderWithProviders(
        <Select
          name="genre"
          options={objOptions}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(screen.getAllByRole('option')[0]);
      expect(onChange).toHaveBeenCalledWith('sci-fi');
    });

    it('closes after selecting an option', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={vi.fn()}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(screen.getAllByRole('option')[0]);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('closes when clicking outside', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(document.body);
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('keyboard navigation', () => {
    it('opens on ArrowDown from the trigger', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}');
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('selects the first option on Enter immediately after opening', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}'); // open; highlight=0 (Fantasy)
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('Fantasy');
    });

    it('moves highlight down with ArrowDown and selects on Enter', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}'); // open; highlight=0
      await user.keyboard('{ArrowDown}'); // highlight=1 (Horror)
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('Horror');
    });

    it('moves highlight up with ArrowUp and selects on Enter', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}'); // open; highlight=0 (Fantasy)
      await user.keyboard('{ArrowDown}'); // highlight=1 (Horror)
      await user.keyboard('{ArrowUp}'); // highlight=0 (Fantasy)
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('Fantasy');
    });

    it('closes on Escape without calling onChange', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          onChange={onChange}
        />
      );
      screen.getByRole('button', { name: 'Pick…' }).focus();
      await user.keyboard('{ArrowDown}');
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('loading state', () => {
    it('shows Loading… text when loading', () => {
      renderWithProviders(<Select name="genre" options={[]} value={undefined} loading />);
      expect(screen.getByText('Loading…')).toBeInTheDocument();
    });

    it('does not open when loading', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={[]} value={undefined} loading placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('disabled state', () => {
    it('announces a disabled or loading trigger as aria-disabled and keeps it off the tab order', () => {
      renderWithProviders(
        <>
          <Select name="a" options={options} value={undefined} disabled placeholder="Off" />
          <Select name="b" options={options} value={undefined} loading placeholder="Busy" />
          <Select name="c" options={options} value={undefined} placeholder="On" />
        </>
      );
      for (const name of ['Off', 'Busy']) {
        const trigger = screen.getByRole('button', { name });
        expect(trigger).toHaveAttribute('aria-disabled', 'true');
        expect(trigger).toHaveAttribute('tabindex', '-1');
      }
      expect(screen.getByRole('button', { name: 'On' })).not.toHaveAttribute('aria-disabled');
    });

    it('does not open when disabled', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} disabled placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('hides clear button when disabled even with a value', () => {
      renderWithProviders(<Select name="genre" options={options} value="Fantasy" disabled />);
      expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
    });
  });

  describe('searchable={false}', () => {
    it('opens dropdown without showing a search input', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      expect(screen.queryByRole('textbox', { name: 'Search' })).not.toBeInTheDocument();
    });

    it('calls onChange when an option is clicked', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
          onChange={onChange}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(screen.getByRole('option', { name: 'Horror' }));
      expect(onChange).toHaveBeenCalledWith('Horror');
    });

    it('navigates with ArrowDown and selects with Enter', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
          onChange={onChange}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowDown}'); // highlight=1 (Horror)
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('Horror');
    });

    it('closes on Escape', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
  });

  describe('second click closes the dropdown', () => {
    it('closes when the trigger is clicked again (searchable={false})', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
        />
      );
      const trigger = screen.getByRole('button', { name: 'Pick…' });
      await user.click(trigger);
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('closes when the chevron is clicked again (searchable)', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('reopens on a subsequent click after closing (searchable={false})', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="genre"
          options={options}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });
  });

  describe('option descriptions', () => {
    const describedOptions = [
      { label: 'Contain', value: 'contain', description: 'Fit inside the size.' },
      { label: 'Cover', value: 'cover', description: 'Fill and crop.' },
    ];

    it('renders each option description when the dropdown is open', async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <Select
          name="fit"
          options={describedOptions}
          value={undefined}
          placeholder="Pick…"
          searchable={false}
        />
      );
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      expect(screen.getByText('Fit inside the size.')).toBeInTheDocument();
      expect(screen.getByText('Fill and crop.')).toBeInTheDocument();
    });

    it('does not show any description in the closed trigger', () => {
      renderWithProviders(
        <Select name="fit" options={describedOptions} value="contain" searchable={false} />
      );
      expect(screen.getByRole('button', { name: 'Contain' })).toBeInTheDocument();
      expect(screen.queryByText('Fit inside the size.')).not.toBeInTheDocument();
    });
  });
});

describe('Select in a form', () => {
  const renderInForm = (props: Partial<Parameters<typeof Select>[0]> = {}) => {
    const { container } = renderWithProviders(
      <form>
        <Select name="genre" options={options} value="Horror" {...props} />
      </form>
    );
    return () => new FormData(container.querySelector('form')!);
  };

  it('submits the selected value under name', () => {
    const data = renderInForm();
    expect(data().getAll('genre')).toEqual(['Horror']);
  });

  it('submits an object option by its value, not its label', () => {
    const data = renderInForm({
      options: [{ label: 'Science Fiction', value: 'sci-fi' }],
      value: 'sci-fi',
    });
    expect(data().getAll('genre')).toEqual(['sci-fi']);
  });

  it('submits an empty string when nothing is selected', () => {
    const data = renderInForm({ value: undefined });
    expect(data().getAll('genre')).toEqual(['']);
  });

  it('while the search box is open, submits the value, not the typed query', async () => {
    const data = renderInForm();
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Horror' }));
    await user.keyboard('Thr');
    expect(data().getAll('genre')).toEqual(['Horror']);
  });

  it('a disabled select does not submit, like a disabled native field', () => {
    const data = renderInForm({ disabled: true });
    expect(data().getAll('genre')).toEqual([]);
  });
});

describe('Select surface follows depth', () => {
  const triggerStyle = () => getComputedStyle(screen.getByRole('button', { name: 'Apple' }));
  const select = (surface?: 'card' | 'page' | 'inset') => (
    <Select name="fruit" options={['Apple']} value="Apple" surface={surface} />
  );

  it('is the card look outside any surface (8px, no shadow)', () => {
    renderWithProviders(select());
    expect(triggerStyle().borderRadius).toBe('8px');
    expect(triggerStyle().boxShadow).toBe('');
  });

  it('takes the page look directly on a Page (16px)', () => {
    renderWithProviders(<Page>{select()}</Page>);
    expect(triggerStyle().borderRadius).toBe('16px');
    expect(triggerStyle().boxShadow).not.toBe('');
  });

  it('is 8px inside Page > Surface', () => {
    renderWithProviders(
      <Page>
        <Surface>{select()}</Surface>
      </Page>
    );
    expect(triggerStyle().borderRadius).toBe('8px');
  });

  it('is 4px two levels in (inset), on the root panel too', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Surface>{select()}</Surface>
        </Surface>
      </Page>
    );
    expect(triggerStyle().borderRadius).toBe('4px');
    const root = screen.getByRole('button', { name: 'Apple' }).parentElement!.parentElement!;
    expect(getComputedStyle(root).borderRadius).toBe('4px');
  });

  it('explicit surface="card" wins directly on a Page', () => {
    renderWithProviders(<Page>{select('card')}</Page>);
    expect(triggerStyle().borderRadius).toBe('8px');
  });
});

describe('option list matches Menu', () => {
  const css = () =>
    Array.from(document.querySelectorAll('style'))
      .map((el) => el.textContent ?? '')
      .join('\n');
  const ruleBody = (selector: string) =>
    [...css().matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(([, s]) => s.trim() === selector)?.[2] ?? '';

  const open = async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Select
        name="genre"
        options={options}
        value="Horror"
        placeholder="Pick…"
        searchable={false}
      />
    );
    await user.click(screen.getByRole('button', { name: 'Horror' }));
    return user;
  };

  it('insets the list 4px and gives items sm corners and 14px text', async () => {
    await open();
    expect(getComputedStyle(screen.getByRole('listbox')).padding).toBe(lightTheme.space.xs);
    const option = screen.getByRole('option', { name: 'Fantasy' });
    expect(getComputedStyle(option).borderRadius).toBe(lightTheme.radius.sm);
    expect(getComputedStyle(option).fontSize).toBe(lightTheme.fontSize.md);
  });

  it('uses the cardStack shadow, like Menu', async () => {
    await open();
    const dropdown = screen.getByRole('listbox').parentElement as HTMLElement;
    expect(getComputedStyle(dropdown).boxShadow).toBe(lightTheme.shadow.cardStack);
  });

  it('hovers with bg.hover, and keeps the keyboard highlight on top', async () => {
    const user = await open();
    const option = screen.getByRole('option', { name: 'Fantasy' });
    const [hover] = [...option.classList].map((cls) => ruleBody(`.${cls}:hover`)).filter(Boolean);
    expect(hover).toContain(`background-color: ${lightTheme.color.bg.hover}`);

    await user.keyboard('{ArrowDown}');
    const highlighted = screen
      .getAllByRole('option')
      .find((el) => el.className.includes('highlighted'));
    expect(highlighted).toBeDefined();
    expect(getComputedStyle(highlighted as HTMLElement).backgroundColor).not.toBe(
      'rgba(0, 0, 0, 0)'
    );
  });

  it('keeps brand.light on the keyboard-highlighted option (Combobox alone moved to bg.hover)', async () => {
    const user = await open();
    await user.keyboard('{ArrowDown}');
    const highlighted = screen
      .getAllByRole('option')
      .find((el) => el.className.includes('highlighted')) as HTMLElement;
    expect(channels(getComputedStyle(highlighted).backgroundColor)).toEqual(
      channels(lightTheme.color.brand.light)
    );
  });

  it('marks the search match in bold, with no background', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Select name="genre" options={options} value={undefined} placeholder="Pick…" />
    );
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.type(screen.getByRole('textbox', { name: 'Search' }), 'sci');
    const mark = screen.getByText('Sci');
    expect(mark.className).toMatch(/matchHighlight/);
    expect(getComputedStyle(mark).fontWeight).toBe(String(lightTheme.fontWeight.bold));
    expect(['', 'rgba(0, 0, 0, 0)', 'transparent']).toContain(
      getComputedStyle(mark).backgroundColor
    );
  });
});

/** A colour's red, green and blue channels, from hex or rgb() alike. */
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

describe('Select disabled options', () => {
  const withDisabled = [
    { label: 'Alpha', value: 'a', disabled: true },
    { label: 'Beta', value: 'b' },
    { label: 'Gamma', value: 'c', disabled: true },
    { label: 'Delta', value: 'd' },
    { label: 'Epsilon', value: 'e' },
    { label: 'Zeta', value: 'z', disabled: true },
  ];
  const allDisabled = [
    { label: 'One', value: '1', disabled: true },
    { label: 'Two', value: '2', disabled: true },
  ];

  const setup = (props: Partial<React.ComponentProps<typeof Select>> = {}) => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <Select
        name="x"
        options={withDisabled}
        value={undefined}
        placeholder="Pick…"
        onChange={onChange}
        {...props}
      />
    );
    return { onChange, user };
  };

  describe.each([
    ['searchable', true],
    ['plain list', false],
  ])('%s', (_name, searchable) => {
    it('marks a disabled option aria-disabled, and a click selects nothing and keeps the list open', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      const alpha = screen.getByRole('option', { name: 'Alpha' });
      expect(alpha).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('option', { name: 'Beta' })).not.toHaveAttribute('aria-disabled');
      await user.click(alpha);
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });

    it('highlights the first enabled option on open, and Enter selects it', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('b');
    });

    it('ArrowDown skips a disabled option', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowDown}'); // Beta -> Delta, over Gamma
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('d');
    });

    it('ArrowUp mid-list skips a disabled option: Epsilon -> Delta -> Beta, over Gamma', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowDown}{ArrowDown}'); // Beta -> Delta -> Epsilon
      await user.keyboard('{ArrowUp}'); // Delta
      await user.keyboard('{ArrowUp}'); // Beta, over disabled Gamma
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('b');
    });

    it('ArrowDown wraps past a disabled last option to the first enabled one', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}'); // Delta, Epsilon, wrap to Beta
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('b');
    });

    it('ArrowUp from the first enabled option wraps to the last enabled one', async () => {
      const { onChange, user } = setup({ searchable });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowUp}');
      await user.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('e');
    });

    it('all options disabled: ArrowDown and ArrowUp terminate and Enter calls nothing', async () => {
      const { onChange, user } = setup({ searchable, options: allDisabled });
      await user.click(screen.getByRole('button', { name: 'Pick…' }));
      await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{Enter}');
      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
    });
  });

  it('skips disabled options in the filtered list too (searchable)', async () => {
    const { onChange, user } = setup({ searchable: true });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('p'); // Alpha (disabled) and Epsilon match
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('e');
  });

  it('Home and End land on the first and last enabled options (plain list)', async () => {
    const { onChange, user } = setup({ searchable: false });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('{End}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('e'); // Zeta, the last option, is disabled
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('{ArrowDown}{ArrowDown}{Home}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('b'); // Alpha, the first option, is disabled
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('{Home}{End}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('e');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('Home lands on the first enabled option (plain list)', async () => {
    const { onChange, user } = setup({ searchable: false });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('{ArrowDown}{ArrowDown}{Home}{Enter}');
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('the Add: entry stays enabled when every match is disabled', async () => {
    const { onChange, user } = setup({ allowCreate: true, options: allDisabled });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    await user.keyboard('Thr');
    expect(screen.getByRole('option', { name: /Add:/ })).not.toHaveAttribute('aria-disabled');
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('Thr');
  });

  it('a disabled option is faint with no hover scrim', async () => {
    const { user } = setup({ searchable: false });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    const alpha = screen.getByRole('option', { name: 'Alpha' });
    const beta = screen.getByRole('option', { name: 'Beta' });
    const faint = channels(lightTheme.color.text.faint);
    expect(channels(getComputedStyle(alpha).color)).toEqual(faint);
    expect(channels(getComputedStyle(beta).color)).not.toEqual(faint);
    const css = Array.from(document.querySelectorAll('style'))
      .map((el) => el.textContent ?? '')
      .join('\n');
    // The exact rule: option + optionDisabled, hovered, and nothing else in it.
    const [optionClass, disabledClass] = [...alpha.classList];
    const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
      ([, selector]) => selector.trim() === `.${optionClass}.${disabledClass}:hover`
    );
    expect(rules).toHaveLength(1);
    expect(rules[0][2].trim()).toBe('background-color: transparent;');
  });

  it("draws a description in text.secondary, and a disabled option's in text.faint, with no opacity dimming", async () => {
    const { user } = setup({
      searchable: false,
      options: [
        { label: 'Off', value: 'off', description: 'Switched off here.', disabled: true },
        { label: 'On', value: 'on', description: 'Available.' },
      ],
    });
    await user.click(screen.getByRole('button', { name: 'Pick…' }));
    const off = getComputedStyle(screen.getByText('Switched off here.'));
    const on = getComputedStyle(screen.getByText('Available.'));
    expect(channels(on.color)).toEqual(channels(lightTheme.color.text.secondary));
    expect(channels(off.color)).toEqual(channels(lightTheme.color.text.faint));
    // Dimming by opacity would fade the text below its token's contrast.
    for (const li of [screen.getByRole('option', { name: /Off/ })]) {
      expect(['', '1']).toContain(getComputedStyle(li).opacity);
      expect(['', '1']).toContain(getComputedStyle(li.firstElementChild!).opacity);
    }
    expect(['', '1']).toContain(off.opacity);
  });
});
