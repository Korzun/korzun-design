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
});
