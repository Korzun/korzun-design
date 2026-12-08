import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';

import { Chip } from '../../component/chip/index.js';
import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { SearchIcon } from '../../icon/outline/index.js';
import { contrast, renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { Modal } from '../modal/index.js';
import { Combobox, type ComboboxProps } from './index.js';

const FRUITS = ['Apple', 'Banana', 'Cherry'];

/** A colour's red, green and blue channels, from hex or rgb() alike. */
const channels = (color: string): number[] => {
  const hex = color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1];
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  }
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

type HarnessProps = Partial<ComboboxProps> & { initial?: string };

/** A Combobox wired to state, as an app wires it. */
function Harness({ initial = '', onChange, ...props }: HarnessProps) {
  const [text, setText] = useState(initial);
  return (
    <Combobox
      label="Fruit"
      options={FRUITS}
      onSelect={() => {}}
      {...props}
      value={text}
      onChange={(next) => {
        setText(next);
        onChange?.(next);
      }}
    />
  );
}

const box = () => screen.getByRole('combobox');
/** The visible copy of a status text in the open list (the live region holds the other). */
const popupRow = (text: string) =>
  screen.getAllByText(text).find((el) => !el.closest('[role="status"]')) as HTMLElement;
/** The field row: input, its control box, the input container, the root. */
const root = () => box().parentElement!.parentElement!.parentElement!;
const activeOption = () => {
  const id = box().getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
};

describe('Combobox ARIA wiring', () => {
  it('is a combobox named by its label, with list autocomplete', () => {
    renderWithProviders(<Harness />);
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveAttribute('aria-autocomplete', 'list');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('takes ariaLabel as its name without a label', () => {
    renderWithProviders(<Harness label={undefined} ariaLabel="Search books" />);
    expect(screen.getByRole('combobox', { name: 'Search books' })).toBeInTheDocument();
  });

  it('calls onChange with the text on every key and opens the list when there are options', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(<Harness onChange={onChange} />);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.type(box(), 'ap');
    expect(onChange.mock.calls).toEqual([['a'], ['ap']]);
    const listbox = screen.getByRole('listbox', { name: 'Fruit' });
    expect(box()).toHaveAttribute('aria-expanded', 'true');
    expect(box()).toHaveAttribute('aria-controls', listbox.id);
  });

  it('does not open while typing when there are no options and no emptyText', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={[]} />);
    await user.type(box(), 'ap');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box()).toHaveAttribute('aria-expanded', 'false');
  });

  it('does not open on focus alone', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.click(box());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('leaves no option active until an arrow key moves to one', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });
});

describe('Combobox keys and selection', () => {
  const withDisabled = [
    { label: 'Apple', value: 'apple' },
    { label: 'Banana', value: 'banana', disabled: true },
    { label: 'Cherry', value: 'cherry' },
  ];

  it('moves aria-activedescendant through the enabled options with ArrowDown and ArrowUp', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={withDisabled} />);
    await user.type(box(), 'a');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Apple');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Cherry');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Apple');
    await user.keyboard('{ArrowUp}');
    expect(activeOption()).toHaveTextContent('Cherry');
    expect(activeOption()).toHaveAttribute('role', 'option');
    expect(activeOption()).toHaveAttribute('aria-selected', 'true');
  });

  it('draws the active option with bg.hover, not the selected tint, and no other', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    const [apple, banana] = screen.getAllByRole('option');
    expect(channels(getComputedStyle(banana).backgroundColor)).toEqual(
      channels(lightTheme.color.bg.hover)
    );
    expect(channels(getComputedStyle(banana).backgroundColor)).not.toEqual(
      channels(lightTheme.color.brand.light)
    );
    expect(getComputedStyle(apple).backgroundColor).not.toBe(
      getComputedStyle(banana).backgroundColor
    );
  });

  it('marks a disabled option aria-disabled and does not select it on click', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<Harness options={withDisabled} onSelect={onSelect} />);
    await user.type(box(), 'a');
    const banana = screen.getByRole('option', { name: 'Banana' });
    expect(banana).toHaveAttribute('aria-disabled', 'true');
    await user.click(banana);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('opens with ArrowDown on the first enabled option when closed', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={withDisabled} initial="a" />);
    await user.click(box());
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(activeOption()).toHaveTextContent('Apple');
  });

  it('selects the active option with Enter, passing { value, label }, and closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<Harness options={withDisabled} onSelect={onSelect} />);
    await user.type(box(), 'a');
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith({ value: 'cherry', label: 'Cherry' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box()).toHaveAttribute('aria-expanded', 'false');
  });

  it('lets Enter through to the form when no option is active', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <Harness onSelect={onSelect} />
      </form>
    );
    await user.type(box(), 'a{Enter}');
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('selects an option on click without the input losing focus', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onBlur = vi.fn();
    renderWithProviders(
      <Harness onSelect={onSelect} options={[{ label: 'Banana', value: 'b' }]} />
    );
    box().addEventListener('blur', onBlur);
    await user.type(box(), 'b');
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onSelect).toHaveBeenCalledExactlyOnceWith({ value: 'b', label: 'Banana' });
    expect(onBlur).not.toHaveBeenCalled();
    expect(box()).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keeps the list open and focus in the field on a press inside the list but not on an option', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    // The list's padding, the gaps between options and its scrollbar are the listbox itself.
    await user.click(screen.getByRole('listbox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(box()).toHaveFocus();
  });

  it('closes with Escape and keeps the text', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'ch{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box()).toHaveValue('ch');
  });

  it('closes with Tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'ch');
    await user.tab();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('keeps Home and End in the text box: they move the caret and clear the active option', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'ch');
    await user.keyboard('{ArrowDown}{Home}');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    expect((box() as HTMLInputElement).selectionStart).toBe(0);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  describe('in a dialog', () => {
    const original = HTMLDialogElement.prototype.showModal;
    afterEach(() => {
      // Put back what jsdom had (nothing, in current versions), so the stub does not leak.
      if (original) HTMLDialogElement.prototype.showModal = original;
      else Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
    });

    it('the first Escape closes the list and the second is left to the dialog', async () => {
      // jsdom has no showModal: open the dialog as a browser would.
      HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
        this.setAttribute('open', '');
      };
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderWithProviders(
        <Modal open onClose={onClose} title="Find">
          <Harness />
        </Modal>
      );
      await user.type(box(), 'a');
      const prevented: boolean[] = [];
      const record = (e: KeyboardEvent) => prevented.push(e.defaultPrevented);
      window.addEventListener('keydown', record);
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      await user.keyboard('{Escape}');
      window.removeEventListener('keydown', record);
      // jsdom never turns keydown into a native cancel: a prevented keydown is
      // what stops a real browser's dialog cancel, so the second one must not be.
      expect(prevented).toEqual([true, false]);
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  it('lets Enter through to the form when the active option has turned disabled', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const ui = (options: ComboboxProps['options']) => (
      <form onSubmit={onSubmit}>
        <Harness onSelect={onSelect} options={options} />
      </form>
    );
    const { rerender } = renderWithProviders(ui(withDisabled));
    await user.type(box(), 'a');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Apple');
    rerender(ui(withDisabled.map((o) => ({ ...o, disabled: true }))));
    await user.keyboard('{Enter}');
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('forgets the active option when loading starts, so it does not return with new options', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Apple');
    rerender(<Harness loading />);
    rerender(<Harness />);
    expect(screen.getAllByRole('option')).toHaveLength(FRUITS.length);
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });

  it('ignores the arrow keys while loading, so a stale option is not made active', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    rerender(<Harness loading />);
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    // Nothing was remembered: when the options arrive none is active.
    rerender(<Harness />);
    expect(screen.getAllByRole('option')).toHaveLength(FRUITS.length);
    expect(box()).not.toHaveAttribute('aria-activedescendant');
  });
});

describe('Combobox options', () => {
  it('does not filter: every option shows whatever the text', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={['Apple', 'Banana']} />);
    await user.type(box(), 'zzz');
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Apple', 'Banana']);
  });

  it('highlights the match in the label in bold, with no background', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={['Apple', 'Banana']} />);
    await user.type(box(), 'an');
    const banana = screen.getByRole('option', { name: 'Banana' });
    const mark = within(banana).getByText('an');
    expect(mark.tagName).toBe('SPAN');
    expect(mark.className).toMatch(/matchHighlight/);
    expect(getComputedStyle(mark).fontWeight).toBe(String(lightTheme.fontWeight.bold));
    expect(['', 'rgba(0, 0, 0, 0)', 'transparent']).toContain(
      getComputedStyle(mark).backgroundColor
    );
    expect(within(screen.getByRole('option', { name: 'Apple' })).queryByText('an')).toBeNull();
  });

  it('shows an option description under its label', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Harness options={[{ label: 'Dune', value: 'dune', description: 'Frank Herbert' }]} />
    );
    await user.type(box(), 'd');
    expect(screen.getByRole('option')).toHaveTextContent('DuneFrank Herbert');
  });
});

describe('Combobox loading and empty text', () => {
  const status = () => screen.getByRole('status');
  /** aria-controls is either absent or names an element in the document. */
  const controlsResolves = () => {
    const id = box().getAttribute('aria-controls');
    return id === null || document.getElementById(id) !== null;
  };

  it('never points aria-controls at a missing element, while loading or showing emptyText', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness options={[]} emptyText="None" />);
    expect(controlsResolves()).toBe(true);
    await user.type(box(), 'zz');
    expect(box()).toHaveAttribute('aria-expanded', 'true');
    expect(controlsResolves()).toBe(true);
    rerender(<Harness options={[]} emptyText="None" loading initial="zz" />);
    expect(controlsResolves()).toBe(true);
    rerender(<Harness options={FRUITS} initial="zz" />);
    expect(box()).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  });

  it('keeps an empty live region rendered', () => {
    renderWithProviders(<Harness />);
    expect(status()).toHaveAttribute('aria-live', 'polite');
    expect(status()).toBeEmptyDOMElement();
  });

  it('shows a spinner row while loading and announces it', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness options={[]} />);
    await user.type(box(), 'du');
    rerender(<Harness options={[]} loading initial="du" />);
    expect(popupRow('Loading…')).toBeVisible();
    expect(popupRow('Loading…').parentElement!.querySelector('svg')).not.toBeNull();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(status()).toHaveTextContent('Loading…');
    expect(box()).toHaveAttribute('aria-expanded', 'true');
    expect(box()).toHaveAttribute('aria-busy', 'true');
  });

  it('says what loadingText says, in the row and the live region', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness options={[]} loadingText="Searching…" />);
    await user.type(box(), 'du');
    rerender(<Harness options={[]} loading loadingText="Searching…" />);
    expect(popupRow('Searching…')).toBeVisible();
    expect(status()).toHaveTextContent('Searching…');
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('goes from loading to the options when they arrive', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness options={[]} />);
    await user.type(box(), 'a');
    rerender(<Harness options={[]} loading />);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    rerender(<Harness options={FRUITS} />);
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(FRUITS);
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    expect(status()).toBeEmptyDOMElement();
    expect(box()).not.toHaveAttribute('aria-busy');
  });

  it('goes from loading to the empty text when nothing came back', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithProviders(<Harness options={[]} emptyText="None" />);
    await user.type(box(), 'zz');
    rerender(<Harness options={[]} emptyText="None" loading />);
    expect(status()).toHaveTextContent('Loading…');
    rerender(<Harness options={[]} emptyText="None" />);
    expect(popupRow('None')).toBeVisible();
    expect(status()).toHaveTextContent('None');
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
  });

  it('shows emptyText when there are no options and the text is not empty, and announces it', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={[]} emptyText="No books found" />);
    await user.click(box());
    expect(screen.queryByText('No books found')).not.toBeInTheDocument();
    await user.type(box(), 'zz');
    expect(popupRow('No books found')).toBeVisible();
    expect(status()).toHaveTextContent('No books found');
  });

  it('shows no emptyText for empty text', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={[]} emptyText="No books found" />);
    await user.type(box(), 'z{Backspace}');
    expect(screen.queryByText('No books found')).not.toBeInTheDocument();
    expect(status()).toBeEmptyDOMElement();
  });
});

describe('Combobox field', () => {
  afterEach(() => vi.restoreAllMocks());

  it('submits the text under name', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <form data-testid="form">
        <Harness name="q" />
      </form>
    );
    await user.type(box(), 'Che');
    expect(new FormData(screen.getByTestId('form') as HTMLFormElement).get('q')).toBe('Che');
  });

  it('is controlled: the text shown is value, not what was typed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <Combobox label="Fruit" value="" onChange={onChange} options={FRUITS} onSelect={() => {}} />
    );
    await user.type(box(), 'x');
    expect(onChange).toHaveBeenCalledWith('x');
    expect(box()).toHaveValue('');
  });

  it('shows the placeholder', () => {
    renderWithProviders(<Harness placeholder="Search fruit…" />);
    expect(box()).toHaveAttribute('placeholder', 'Search fruit…');
  });

  it('draws the prefix icon, hidden from screen readers', () => {
    const { container } = renderWithProviders(<Harness prefix={SearchIcon} />);
    const icon = container.querySelector('svg')!;
    expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('disabled: no typing, no list, out of the tab order and not submitted', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    renderWithProviders(
      <form data-testid="form">
        <Harness name="q" disabled onChange={onChange} initial="a" />
      </form>
    );
    await user.type(box(), 'b');
    await user.keyboard('{ArrowDown}');
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(box()).toBeDisabled();
    await user.tab();
    expect(box()).not.toHaveFocus();
    expect(new FormData(screen.getByTestId('form') as HTMLFormElement).get('q')).toBeNull();
  });

  it('puts className on the root', () => {
    renderWithProviders(<Harness className="mine" />);
    expect(root()).toHaveClass('mine');
  });

  it('is focusable with Tab', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.tab();
    expect(box()).toHaveFocus();
  });

  it('matches the list width to the field', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    // The popover is as wide as its anchor, the field's control box; jsdom
    // measures everything as 0, so give that one a width.
    const anchor = box().parentElement!;
    const rect = anchor.getBoundingClientRect.bind(anchor);
    vi.spyOn(anchor, 'getBoundingClientRect').mockImplementation(
      () => ({ ...rect(), width: 321, right: 321 }) as DOMRect
    );
    await user.type(box(), 'a');
    const wrapper = screen.getByRole('listbox').parentElement!.parentElement!;
    expect(wrapper.style.width).toBe('321px');
  });
});

describe('Combobox corners follow surface depth', () => {
  const radius = (el: Element) => getComputedStyle(el).borderRadius;

  it('is 16px on a Page, row and field', () => {
    renderWithProviders(
      <Page>
        <Harness />
      </Page>
    );
    expect(radius(box())).toBe('16px');
    expect(radius(root())).toBe('16px');
  });

  it('is 8px in Page > Surface', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Harness />
        </Surface>
      </Page>
    );
    expect(radius(box())).toBe('8px');
  });

  it('is 4px two surfaces deep', () => {
    renderWithProviders(
      <Page>
        <Surface>
          <Surface>
            <Harness />
          </Surface>
        </Surface>
      </Page>
    );
    expect(radius(box())).toBe('4px');
    expect(radius(root())).toBe('4px');
  });
});

describe('Combobox prop parity', () => {
  it('forwards ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    renderWithProviders(<Harness ref={ref} />);
    expect(ref.current).toBe(box());
  });

  it('calls onBlur with the focus event when the input loses focus', async () => {
    const onBlur = vi.fn();
    renderWithProviders(<Harness onBlur={onBlur} />);
    await userEvent.click(box());
    await userEvent.tab();
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onBlur.mock.calls[0][0].type).toBe('blur');
  });

  it('does not call onBlur when an option is clicked: the list never takes focus', async () => {
    const onBlur = vi.fn();
    renderWithProviders(<Harness onBlur={onBlur} />);
    await userEvent.type(box(), 'a');
    await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onBlur).not.toHaveBeenCalled();
    expect(box()).toHaveFocus();
  });

  it('still closes the list on blur when onBlur is given', async () => {
    renderWithProviders(<Harness onBlur={() => {}} />);
    await userEvent.type(box(), 'a');
    expect(box()).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    expect(box()).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Combobox openOnFocus', () => {
  it('opens on focus with non-empty options, with no typing', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness openOnFocus />);
    await user.tab();
    expect(box()).toHaveFocus();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(box()).toHaveAttribute('aria-expanded', 'true');
  });

  it('stays closed on focus with no options', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness openOnFocus options={[]} emptyText="Nothing" />);
    await user.tab();
    expect(box()).toHaveAttribute('aria-expanded', 'false');
  });

  it('reopens on a click while focused and closed', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness openOnFocus />);
    await user.click(box());
    await user.keyboard('{Escape}');
    expect(box()).toHaveAttribute('aria-expanded', 'false');
    await user.click(box());
    expect(box()).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Combobox groups, icon and meta', () => {
  const Mark = () => <svg data-testid="mark" />;
  const grouped = [
    { value: 'open', label: 'Open', group: 'Status' },
    { value: 'done', label: 'Done', group: 'Status' },
    { value: 'good', label: 'Good', group: 'Rating', icon: Mark, meta: '+' },
    { value: 'any', label: 'Anything' },
  ];

  it('renders each run of a group as one role="group" named by its header', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={grouped} />);
    await user.type(box(), 'o');
    const listbox = screen.getByRole('listbox');
    const status = within(listbox).getByRole('group', { name: 'Status' });
    expect(
      within(status)
        .getAllByRole('option')
        .map((o) => o.textContent)
    ).toEqual(['Open', 'Done']);
    const rating = within(listbox).getByRole('group', { name: 'Rating' });
    expect(within(rating).getAllByRole('option')).toHaveLength(1);
    expect(within(listbox).getAllByRole('group')).toHaveLength(2);
    // The header is not an option.
    expect(within(listbox).getAllByRole('option')).toHaveLength(4);
  });

  it('moves the arrows over options only, skipping the headers', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={grouped} />);
    await user.type(box(), 'o');
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    expect(activeOption()).toHaveAttribute('role', 'option');
    expect(activeOption()).toHaveTextContent('Good');
    await user.keyboard('{ArrowDown}');
    expect(activeOption()).toHaveTextContent('Anything');
  });

  it('hides the icon from screen readers and puts the meta inside the option', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={grouped} />);
    await user.type(box(), 'o');
    const good = screen.getByRole('option', { name: 'Good +' });
    expect(within(good).getByTestId('mark').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(good).toHaveTextContent('+');
  });

  it('passes the whole option, group included, to onSelect', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<Harness options={grouped} onSelect={onSelect} />);
    await user.type(box(), 'o');
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith({
      value: 'done',
      label: 'Done',
      group: 'Status',
    });
  });

  it('keeps the active option apart from one with the same value in another group', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const twins = [
      { value: 'x', label: 'X one', group: 'A' },
      { value: 'x', label: 'X two', group: 'B' },
    ];
    renderWithProviders(<Harness options={twins} onSelect={onSelect} />);
    await user.type(box(), 'x');
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(activeOption()).toHaveTextContent('X two');
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(twins[1]);
  });
});

describe('Combobox autoActivate', () => {
  const withDisabledFirst = [
    { label: 'Apple', value: 'apple', disabled: true },
    { label: 'Banana', value: 'banana' },
  ];

  it('makes the first enabled option active, so Enter after typing picks it', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<Harness autoActivate options={withDisabledFirst} onSelect={onSelect} />);
    await user.type(box(), 'a');
    expect(activeOption()).toHaveTextContent('Banana');
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledExactlyOnceWith({ label: 'Banana', value: 'banana' });
  });

  it('lets Enter through to the form after Escape', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <Harness autoActivate onSelect={onSelect} />
      </form>
    );
    await user.type(box(), 'a');
    await user.keyboard('{Escape}');
    expect(box()).toHaveAttribute('aria-expanded', 'false');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{Enter}');
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('activates nothing while loading, and Enter does nothing', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    renderWithProviders(<Harness autoActivate loading onSelect={onSelect} />);
    await user.type(box(), 'a');
    expect(box()).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{Enter}');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('activates the first option when the list opens on focus', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness autoActivate openOnFocus />);
    await user.tab();
    expect(activeOption()).toHaveTextContent('Apple');
  });
});

describe('Combobox action and fullWidth', () => {
  it('renders the action as a button named by its ariaLabel that calls it', async () => {
    const user = userEvent.setup();
    const action = vi.fn();
    renderWithProviders(
      <Harness action={{ icon: () => <svg />, action, ariaLabel: 'Clear search' }} />
    );
    await user.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('adds the full-width class to the root', () => {
    const { rerender } = renderWithProviders(<Harness />);
    const narrow = root().className;
    rerender(<Harness fullWidth />);
    expect(root().className.split(' ').length).toBe(narrow.split(' ').length + 1);
    expect(root().className).toMatch(/fullWidth/);
  });
});

describe('Combobox list look', () => {
  const grouped = [
    { value: 'active', label: 'Active', group: 'Status' },
    { value: 'paused', label: 'Paused', group: 'Status' },
    { value: 'lisbon', label: 'Lisbon', group: 'City' },
  ];
  const header = (name: string) => {
    const group = screen.getByRole('group', { name });
    return document.getElementById(group.getAttribute('aria-labelledby')!)!;
  };

  it('draws group headers small, bold, uppercase and tracked, with the text left as written', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={grouped} />);
    await user.type(box(), 'a');
    const el = header('Status');
    const css = getComputedStyle(el);
    expect(css.textTransform).toBe('uppercase');
    expect(css.fontSize).toBe(lightTheme.fontSize.xxs);
    expect(css.fontWeight).toBe(String(lightTheme.fontWeight.bold));
    expect(css.letterSpacing).toBe(lightTheme.letterSpacing.caps);
    // jsdom drops a padding shorthand holding calc(), so read the rule itself.
    const sheets = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('\n');
    const rule = [...sheets.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
      ([, selector]) => selector.trim() === `.${el.classList[0]}`
    )?.[2];
    expect(rule).toContain(
      `padding: ${lightTheme.space.xs} calc(${lightTheme.space.lg} + 1px) ${lightTheme.space.xxxs};`
    );
    // text.faint fails 4.5:1 on bg.card (see the contrast test below), so the
    // header takes text.muted.
    expect(channels(css.color)).toEqual(channels(lightTheme.color.text.muted));
    expect(el.textContent).toBe('Status');
  });

  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ] as const)('header text holds 4.5:1 on bg.card in %s mode', (_mode, theme) => {
    expect(contrast(theme.color.text.muted, theme.color.bg.card)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps text.faint off the header only while it is under 4.5:1 (switch to faint once it passes)', () => {
    const passes = [lightTheme, darkTheme].every(
      (theme) => contrast(theme.color.text.faint, theme.color.bg.card) >= 4.5
    );
    expect(passes).toBe(false);
  });

  it('draws a border.strong hairline above every group but the first', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={grouped} />);
    await user.type(box(), 'a');
    const first = getComputedStyle(header('Status').parentElement!);
    const second = getComputedStyle(header('City').parentElement!);
    expect(['', 'none']).toContain(first.borderTopStyle);
    expect(second.borderTopWidth).toBe('1px');
    expect(second.borderTopStyle).toBe('solid');
    expect(channels(second.borderTopColor)).toEqual(channels(lightTheme.color.border.strong));
  });
});

describe('Combobox match ranges', () => {
  const bold = (option: HTMLElement) =>
    [...option.querySelectorAll('[class*="matchHighlight"]')].map((el) => el.textContent);
  const show = async (label: string, match: { start: number; length: number }[], text = 'x') => {
    const user = userEvent.setup();
    renderWithProviders(<Harness options={[{ value: 'v', label, match }]} />);
    await user.type(box(), text);
    return screen.getByRole('option');
  };

  it('bolds each range of the label', async () => {
    const option = await show('Time travel', [
      { start: 0, length: 4 },
      { start: 8, length: 3 },
    ]);
    expect(bold(option)).toEqual(['Time', 'vel']);
    expect(option.textContent).toBe('Time travel');
  });

  it('bolds nothing for an empty array, even where the text matches', async () => {
    const option = await show('Time travel', [], 'time');
    expect(bold(option)).toEqual([]);
    expect(option.textContent).toBe('Time travel');
  });

  it('clips a range that runs past the end, keeping the label whole', async () => {
    const option = await show('Report.pdf', [{ start: 8, length: 99 }]);
    expect(bold(option)).toEqual(['df']);
    expect(option.textContent).toBe('Report.pdf');
  });

  it('clips a range that starts before the label and drops one wholly outside it', async () => {
    const option = await show('Report.pdf', [
      { start: -2, length: 4 },
      { start: 40, length: 3 },
      { start: 5, length: 0 },
    ]);
    expect(bold(option)).toEqual(['Re']);
    expect(option.textContent).toBe('Report.pdf');
  });

  it('merges overlapping and unordered ranges, so each character is bold once', async () => {
    const option = await show('Report.pdf', [
      { start: 7, length: 3 },
      { start: 2, length: 4 },
      { start: 0, length: 4 },
      { start: 6, length: 1 },
    ]);
    expect(bold(option)).toEqual(['Report.pdf']);
    expect(option.textContent).toBe('Report.pdf');
  });
});

describe('Combobox lead, size, maxHeight and data', () => {
  it('draws lead before the icon and the label, as part of the accessible name', async () => {
    const user = userEvent.setup();
    const Mark = () => <svg data-testid="mark" />;
    renderWithProviders(
      <Harness
        options={[
          {
            value: 'ns',
            label: 'Not Started',
            icon: Mark,
            lead: <Chip size="xs">Status</Chip>,
          },
        ]}
      />
    );
    await user.type(box(), 'z');
    const option = screen.getByRole('option', { name: 'Status Not Started' });
    const lead = within(option).getByText('Status');
    const icon = within(option).getByTestId('mark');
    const label = within(option).getByText('Not Started');
    expect(lead.compareDocumentPosition(icon) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(icon.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('size="sm": sm text, production\'s lg by xxl padding (no optical 1px), full-bleed square rows', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Harness
        size="sm"
        options={[
          { value: 'a', label: 'Alpha', description: 'First', group: 'G' },
          { value: 'b', label: 'Beta' },
        ]}
      />
    );
    await user.type(box(), 'a');
    const [alpha] = screen.getAllByRole('option');
    const css = getComputedStyle(alpha);
    expect(css.fontSize).toBe(lightTheme.fontSize.sm);
    expect(css.padding).toBe(`${lightTheme.space.lg} ${lightTheme.space.xxl}`);
    // The header's side padding is the option's, so their text lines up.
    const header = getComputedStyle(screen.getByText('G'));
    expect(header.paddingLeft).toBe(lightTheme.space.xxl);
    expect(header.paddingRight).toBe(lightTheme.space.xxl);
    expect(header.fontSize).toBe(lightTheme.fontSize.xxs);
    expect(['0', '0px']).toContain(css.borderRadius);
    expect(getComputedStyle(within(alpha).getByText('First')).fontSize).toBe(
      lightTheme.fontSize.xs
    );
    expect(['0', '0px']).toContain(getComputedStyle(screen.getByRole('listbox')).padding);
  });

  it.each([
    ['md', '16'],
    ['sm', '14'],
  ] as const)(
    'size="%s" draws an option icon at %spx, so an icon row is no taller',
    async (size, px) => {
      const user = userEvent.setup();
      renderWithProviders(
        <Harness size={size} options={[{ value: 'a', label: 'Alpha', icon: SearchIcon }]} />
      );
      await user.type(box(), 'a');
      const icon = screen.getByRole('option').querySelector('svg')!;
      expect(icon.getAttribute('width')).toBe(px);
      expect(icon.getAttribute('height')).toBe(px);
    }
  );

  it('size="md" (the default) keeps the inset list and rounded rows', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Harness />);
    await user.type(box(), 'a');
    expect(getComputedStyle(screen.getByRole('listbox')).padding).toBe(lightTheme.space.xs);
    const [apple] = screen.getAllByRole('option');
    expect(getComputedStyle(apple).fontSize).toBe(lightTheme.fontSize.md);
    expect(getComputedStyle(apple).borderRadius).toBe(lightTheme.radius.sm);
  });

  it.each([
    ['none', 'none'],
    ['20rem', '20rem'],
    [undefined, '12.5rem'],
  ])('maxHeight=%s caps the list at %s', async (maxHeight, expected) => {
    const user = userEvent.setup();
    renderWithProviders(<Harness maxHeight={maxHeight} />);
    await user.type(box(), 'a');
    expect(getComputedStyle(screen.getByRole('listbox')).maxHeight).toBe(expected);
  });

  it('passes data to onSelect, typed from the options', async () => {
    const user = userEvent.setup();
    const seen: number[] = [];
    function Typed() {
      const [text, setText] = useState('');
      return (
        <Combobox
          ariaLabel="Pick"
          value={text}
          onChange={setText}
          options={[{ value: 'a', label: 'A', data: { id: 7 } }]}
          onSelect={(option) => {
            expectTypeOf(option.data).toEqualTypeOf<{ id: number } | undefined>();
            // @ts-expect-error: T is inferred as { id: number }, which has no name.
            void option.data?.name;
            if (option.data) seen.push(option.data.id);
          }}
        />
      );
    }
    renderWithProviders(<Typed />);
    await user.type(box(), 'a');
    await user.click(screen.getByRole('option', { name: 'A' }));
    expect(seen).toEqual([7]);
  });
});
