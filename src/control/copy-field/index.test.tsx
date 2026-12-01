import { act, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { CopyField } from './index.js';

/** A colour's red, green and blue channels, from hex or rgb() alike. */
const channels = (color: string): number[] => {
  const hex = color.match(/#([0-9a-f]{6})\b/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16));
  return (color.match(/[\d.]+/g) ?? []).map(Number).slice(0, 3);
};

const press = async (name: string | RegExp) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
  });
};

describe('CopyField', () => {
  const writeText = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, 'clipboard');
    Reflect.deleteProperty(URL, 'createObjectURL');
    Reflect.deleteProperty(URL, 'revokeObjectURL');
  });

  it('shows the value', () => {
    renderWithProviders(<CopyField value="sk_live_123" />);
    expect(screen.getByText('sk_live_123')).toBeInTheDocument();
  });

  it('names the region with its label', () => {
    renderWithProviders(<CopyField value="v" label="API key" />);
    expect(screen.getByRole('group', { name: 'API key' })).toBeInTheDocument();
    expect(screen.getByText('API key')).toBeVisible();
  });

  it('is not a group without a label, since it would have no name', () => {
    renderWithProviders(<CopyField value="v" />);
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('Copy writes the value and the button then reads Copied for 2 seconds', async () => {
    renderWithProviders(<CopyField value="sk_live_123" />);
    await press('Copy');
    expect(writeText).toHaveBeenCalledWith('sk_live_123');
    expect(screen.getByRole('button', { name: 'Copied' })).toHaveTextContent('Copied');
    await act(async () => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveTextContent('Copy');
  });

  it('copyLabel names the idle button', () => {
    renderWithProviders(<CopyField value="v" copyLabel="Copy API key" />);
    expect(screen.getByRole('button', { name: 'Copy API key' })).toBeInTheDocument();
  });

  it('announces the result in a status region that is rendered while empty', async () => {
    renderWithProviders(<CopyField value="v" />);
    expect(screen.getByRole('status')).toHaveTextContent('');
    await press('Copy');
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
  });

  it('says Could not copy when copying fails', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    renderWithProviders(<CopyField value="v" />);
    await press('Copy');
    expect(screen.getByRole('button', { name: 'Could not copy' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Could not copy');
  });

  it('unmounting while Copied leaves no timer', async () => {
    const { unmount } = renderWithProviders(<CopyField value="v" />);
    await press('Copy');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  describe('secret', () => {
    it('shows dots, not the value, and keeps the value out of the DOM', () => {
      const { container } = renderWithProviders(<CopyField value="hunter2" secret />);
      expect(screen.queryByText('hunter2')).toBeNull();
      expect(container.innerHTML).not.toContain('hunter2');
      expect(container.textContent).not.toContain('hunter2');
      expect(screen.getByText(/^•+$/)).toBeVisible();
    });

    it('puts the value back in the DOM when shown and takes it out again when hidden', async () => {
      const { container } = renderWithProviders(<CopyField value="hunter2" secret />);
      await press('Show');
      expect(container.innerHTML).toContain('hunter2');
      await press('Hide');
      expect(container.innerHTML).not.toContain('hunter2');
    });

    it('has no Show button when not secret', () => {
      renderWithProviders(<CopyField value="v" />);
      expect(screen.queryByRole('button', { name: /Show|Hide/ })).toBeNull();
    });

    it('Show reveals the value and reads Hide, and Hide masks again', async () => {
      renderWithProviders(<CopyField value="hunter2" secret />);
      await press('Show');
      expect(screen.getByText('hunter2')).toBeVisible();
      expect(screen.queryByText(/^•+$/)).toBeNull();
      expect(screen.getByRole('button', { name: 'Hide' })).toBeInTheDocument();
      await press('Hide');
      expect(screen.queryByText('hunter2')).toBeNull();
    });

    it('the Show and Hide text carries the state, so the toggle has no aria-pressed', async () => {
      renderWithProviders(<CopyField value="hunter2" secret />);
      expect(screen.getByRole('button', { name: 'Show' })).not.toHaveAttribute('aria-pressed');
      await press('Show');
      expect(screen.getByRole('button', { name: 'Hide' })).not.toHaveAttribute('aria-pressed');
    });

    it('Copy copies the real value while it is hidden', async () => {
      renderWithProviders(<CopyField value="hunter2" secret />);
      await press('Copy');
      expect(writeText).toHaveBeenCalledWith('hunter2');
    });

    it('the mask does not reveal the length of the value', () => {
      const { unmount } = renderWithProviders(<CopyField value="ab" secret />);
      const short = screen.getByText(/^•+$/).textContent;
      unmount();
      renderWithProviders(<CopyField value={'x'.repeat(60)} secret />);
      expect(screen.getByText(/^•+$/).textContent).toBe(short);
    });
  });

  describe('download', () => {
    it('clicks an anchor with the filename and a blob URL, then revokes it', async () => {
      const createObjectURL = vi.fn(() => 'blob:fake');
      const revokeObjectURL = vi.fn();
      Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
      Object.defineProperty(URL, 'revokeObjectURL', { value: revokeObjectURL, configurable: true });
      const clicked: { download: string; href: string }[] = [];
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        clicked.push({ download: this.download, href: this.getAttribute('href') ?? '' });
      });
      renderWithProviders(<CopyField value={'a\nb'} download={{ filename: 'codes.txt' }} />);
      await press('Download');
      expect(clicked).toEqual([{ download: 'codes.txt', href: 'blob:fake' }]);
      const blob = (createObjectURL.mock.calls[0] as unknown as [Blob])[0];
      expect(blob.type).toBe('text/plain');
      expect(await blob.text()).toBe('a\nb');
      // Not revoked while the download starts; revoked once the delay passes.
      expect(revokeObjectURL).not.toHaveBeenCalled();
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:fake');
      expect(document.querySelector('a[download]')).toBeNull();
    });

    it('uses the given type', async () => {
      const createObjectURL = vi.fn(() => 'blob:fake');
      Object.defineProperty(URL, 'createObjectURL', { value: createObjectURL, configurable: true });
      Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true });
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      renderWithProviders(
        <CopyField value="{}" download={{ filename: 'a.json', type: 'application/json' }} />
      );
      await press('Download');
      expect((createObjectURL.mock.calls[0] as unknown as [Blob])[0].type).toBe('application/json');
    });

    it('has no Download button without download', () => {
      renderWithProviders(<CopyField value="v" />);
      expect(screen.queryByRole('button', { name: 'Download' })).toBeNull();
    });
  });

  describe('multiline', () => {
    it('renders the value in a pre that keeps line breaks', () => {
      renderWithProviders(<CopyField value={'one\ntwo\nthree'} multiline />);
      const pre = document.querySelector('pre')!;
      expect(pre.textContent).toBe('one\ntwo\nthree');
      expect(getComputedStyle(pre).whiteSpace).toBe('pre-wrap');
    });

    it('a single-line value has no pre', () => {
      renderWithProviders(<CopyField value="one" />);
      expect(document.querySelector('pre')).toBeNull();
    });
  });

  describe('inline layout', () => {
    it('puts the label, value and Copy in one row, with the value as its title', () => {
      renderWithProviders(<CopyField layout="inline" label="URL" value="https://a.test/x" />);
      const group = screen.getByRole('group', { name: 'URL' });
      const box = screen.getByText('https://a.test/x');
      expect(group).toContainElement(box);
      expect(getComputedStyle(group).flexDirection).toBe('row');
      expect(getComputedStyle(box).whiteSpace).toBe('nowrap');
      expect(getComputedStyle(box).textOverflow).toBe('ellipsis');
      expect(box).toHaveAttribute('title', 'https://a.test/x');
      expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    });

    it('stacked has no title and a column root', () => {
      renderWithProviders(<CopyField label="URL" value="abc" />);
      expect(screen.getByText('abc')).not.toHaveAttribute('title');
      expect(getComputedStyle(screen.getByRole('group')).flexDirection).toBe('column');
    });

    it('ignores multiline', () => {
      renderWithProviders(<CopyField layout="inline" multiline value={'a\nb'} />);
      expect(document.querySelector('pre')).toBeNull();
    });

    it('has no title while a secret is hidden, and has one once shown', async () => {
      const { container } = renderWithProviders(
        <CopyField layout="inline" secret value="hunter2" />
      );
      expect(container.querySelector('[title]')).toBeNull();
      await press('Show');
      expect(screen.getByText('hunter2')).toHaveAttribute('title', 'hunter2');
    });

    it('truncate="start" wraps the value in an ltr bdi inside an rtl box', () => {
      renderWithProviders(<CopyField layout="inline" truncate="start" value="https://a.test/x" />);
      const bdi = screen.getByText('https://a.test/x');
      expect(bdi.tagName).toBe('BDI');
      expect(bdi).toHaveAttribute('dir', 'ltr');
      const box = bdi.parentElement!;
      expect(getComputedStyle(box).direction).toBe('rtl');
      expect(getComputedStyle(box).textAlign).toBe('left');
    });

    it('truncate end has no bdi and is not rtl', () => {
      renderWithProviders(<CopyField layout="inline" value="v1" />);
      expect(document.querySelector('bdi')).toBeNull();
      expect(getComputedStyle(screen.getByText('v1')).direction).not.toBe('rtl');
    });
  });

  describe('onCopy', () => {
    it('fires once after a resolved write', async () => {
      const onCopy = vi.fn();
      renderWithProviders(<CopyField value="v" onCopy={onCopy} />);
      await press('Copy');
      expect(onCopy).toHaveBeenCalledTimes(1);
    });

    it('does not fire when the write is rejected', async () => {
      writeText.mockRejectedValue(new Error('denied'));
      Object.defineProperty(document, 'execCommand', { value: () => false, configurable: true });
      const onCopy = vi.fn();
      renderWithProviders(<CopyField value="v" onCopy={onCopy} />);
      await press('Copy');
      expect(onCopy).not.toHaveBeenCalled();
      Reflect.deleteProperty(document, 'execCommand');
    });

    it('still fires when the field unmounted while the write was pending', async () => {
      let resolve: () => void = () => {};
      writeText.mockReturnValue(new Promise<void>((r) => (resolve = r)));
      const onCopy = vi.fn();
      const { unmount } = renderWithProviders(<CopyField value="v" onCopy={onCopy} />);
      await press('Copy');
      unmount();
      await act(async () => resolve());
      expect(onCopy).toHaveBeenCalledTimes(1);
    });
  });

  describe('renderValue', () => {
    it('shows its output while Copy writes the raw value', async () => {
      renderWithProviders(
        <CopyField value="ab1" renderValue={(v) => <em data-testid="r">{v.toUpperCase()}</em>} />
      );
      expect(screen.getByTestId('r')).toHaveTextContent('AB1');
      await press('Copy');
      expect(writeText).toHaveBeenCalledWith('ab1');
    });

    it('is not called while a secret is hidden, and is once shown', async () => {
      const renderValue = vi.fn((v: string) => <em>{v}</em>);
      renderWithProviders(<CopyField secret value="hunter2" renderValue={renderValue} />);
      expect(renderValue).not.toHaveBeenCalled();
      await press('Show');
      expect(renderValue).toHaveBeenCalledWith('hunter2');
    });
  });

  it('puts className on the root', () => {
    renderWithProviders(<CopyField value="v" label="Key" className="mine" />);
    expect(screen.getByRole('group', { name: 'Key' })).toHaveClass('mine');
  });

  it('keeps a long value from widening the box', () => {
    renderWithProviders(<CopyField value={'x'.repeat(300)} />);
    const box = screen.getByText('x'.repeat(300));
    const style = getComputedStyle(box);
    expect(style.overflowWrap).toBe('anywhere');
    expect(style.minWidth).toBe('0px');
  });

  describe('page edge', () => {
    const boxOf = () => screen.getByText('v');

    it('is a visible ring in light mode directly on a Page (border.default)', () => {
      renderWithProviders(
        <Page>
          <CopyField value="v" />
        </Page>
      );
      const shadow = getComputedStyle(boxOf()).boxShadow;
      expect(shadow).toContain('inset');
      expect(channels(shadow)).toEqual(channels(lightTheme.color.border.default));
    });

    it('is the same ring in dark mode directly on a Page (border.default)', () => {
      localStorage.setItem('theme-setting:test', 'dark');
      renderWithProviders(
        <Page>
          <CopyField value="v" />
        </Page>,
        { identity: 'test' }
      );
      const shadow = getComputedStyle(boxOf()).boxShadow;
      expect(shadow).toContain('inset');
      expect(channels(shadow)).toEqual(channels(darkTheme.color.border.default));
    });

    it('is not added in light mode inside a Surface', () => {
      renderWithProviders(
        <Page>
          <Surface>
            <CopyField value="v" />
          </Surface>
        </Page>
      );
      expect(getComputedStyle(boxOf()).boxShadow).not.toContain('inset');
    });
  });

  describe('radius follows surface depth', () => {
    const radiusOf = () => getComputedStyle(screen.getByText('v')).borderRadius;

    it('is lg (16px) on a Page', () => {
      renderWithProviders(
        <Page>
          <CopyField value="v" />
        </Page>
      );
      expect(radiusOf()).toBe('16px');
    });

    it('is md (8px) in Page > Surface', () => {
      renderWithProviders(
        <Page>
          <Surface>
            <CopyField value="v" />
          </Surface>
        </Page>
      );
      expect(radiusOf()).toBe('8px');
    });

    it('is sm (4px) two levels in', () => {
      renderWithProviders(
        <Page>
          <Surface>
            <Surface>
              <CopyField value="v" />
            </Surface>
          </Surface>
        </Page>
      );
      expect(radiusOf()).toBe('4px');
    });
  });

  it('forwards ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(<CopyField ref={ref} label="Key" value="abc" className="mine" />);
    expect(ref.current).toBe(screen.getByRole('group', { name: 'Key' }));
  });
});
