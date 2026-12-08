import { act, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Page } from '../../component/page/index.js';
import { Surface } from '../../component/surface/index.js';
import { KeyIcon } from '../../icon/outline/index.js';
import { contrast, renderWithProviders } from '../../test-utils.js';
import { darkTheme, lightTheme } from '../../theme/theme.js';
import { CopyField } from './index.js';
import { CopyFieldListContext } from './list-context.js';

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
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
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

    describe('revealed (set by the app)', () => {
      it('draws no Show button, and false keeps the value out of the DOM and the title', () => {
        const { container } = renderWithProviders(
          <CopyField value="hunter2" secret revealed={false} layout="inline" />
        );
        expect(screen.queryByRole('button', { name: /Show|Hide/ })).not.toBeInTheDocument();
        expect(container.innerHTML).not.toContain('hunter2');
      });

      it('true shows the value, with its inline title, and still no Show button', () => {
        renderWithProviders(<CopyField value="hunter2" secret revealed layout="inline" />);
        expect(screen.getByTitle('hunter2')).toHaveTextContent('hunter2');
        expect(screen.queryByRole('button', { name: /Show|Hide/ })).not.toBeInTheDocument();
      });

      it('follows the prop as the app changes it', () => {
        const { rerender, container } = renderWithProviders(
          <CopyField value="hunter2" secret revealed={false} />
        );
        rerender(<CopyField value="hunter2" secret revealed />);
        expect(screen.getByText('hunter2')).toBeInTheDocument();
        rerender(<CopyField value="hunter2" secret revealed={false} />);
        expect(container.innerHTML).not.toContain('hunter2');
      });

      it('Copy copies the real value while it is hidden', async () => {
        renderWithProviders(<CopyField value="hunter2" secret revealed={false} />);
        await press('Copy');
        expect(writeText).toHaveBeenCalledWith('hunter2');
      });

      it('is ignored without secret', () => {
        renderWithProviders(<CopyField value="hunter2" revealed={false} />);
        expect(screen.getByText('hunter2')).toBeInTheDocument();
      });
    });
  });

  describe('download', () => {
    it('clicks an anchor with the filename and a blob URL, then revokes it', async () => {
      const createObjectURL = vi.fn(() => 'blob:fake');
      const revokeObjectURL = vi.fn();
      Object.defineProperty(URL, 'createObjectURL', {
        value: createObjectURL,
        configurable: true,
      });
      Object.defineProperty(URL, 'revokeObjectURL', {
        value: revokeObjectURL,
        configurable: true,
      });
      const clicked: { download: string; href: string }[] = [];
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        clicked.push({
          download: this.download,
          href: this.getAttribute('href') ?? '',
        });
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
      Object.defineProperty(URL, 'createObjectURL', {
        value: createObjectURL,
        configurable: true,
      });
      Object.defineProperty(URL, 'revokeObjectURL', {
        value: vi.fn(),
        configurable: true,
      });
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
      Object.defineProperty(document, 'execCommand', {
        value: () => false,
        configurable: true,
      });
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

  describe('quiet inline row', () => {
    const inline = (extra = {}) =>
      renderWithProviders(
        <CopyField layout="inline" label="URL" value="https://a.test/x" {...extra} />
      );
    const valueOf = () => screen.getByText('https://a.test/x');
    const idleCopy = () => screen.getByRole('button', { name: 'Copy' });
    const css = () =>
      Array.from(document.querySelectorAll('style'))
        .map((style) => style.textContent ?? '')
        .join('\n');

    it('shows the inline value as plain mono text: no background, no padding', () => {
      inline();
      const style = getComputedStyle(valueOf());
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.padding).toBe('0px');
      expect(style.fontFamily.replace(/"/g, "'")).toBe(lightTheme.fontFamily.mono);
    });

    it('sets the inline label small, secondary and medium', () => {
      inline();
      const style = getComputedStyle(screen.getByText('URL'));
      expect(style.fontSize).toBe(lightTheme.fontSize.sm);
      expect(channels(style.color)).toEqual(channels(lightTheme.color.text.secondary));
      expect(style.fontWeight).toBe(String(lightTheme.fontWeight.medium));
    });

    it('keeps the stacked label and box as they were', () => {
      renderWithProviders(<CopyField label="Key" value="abc" />);
      expect(getComputedStyle(screen.getByText('abc')).backgroundColor).not.toBe(
        'rgba(0, 0, 0, 0)'
      );
      expect(getComputedStyle(screen.getByText('Key')).fontWeight).toBe(
        String(lightTheme.fontWeight.semibold)
      );
    });

    it('inline variant="box" gets the box back', () => {
      inline({ variant: 'box' });
      expect(getComputedStyle(valueOf()).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(getComputedStyle(valueOf()).padding).not.toBe('');
    });

    it('stacked variant="plain" loses the box', () => {
      renderWithProviders(<CopyField variant="plain" value="abc" />);
      const style = getComputedStyle(screen.getByText('abc'));
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.padding).toBe('0px');
      expect(style.fontFamily.replace(/"/g, "'")).toBe(lightTheme.fontFamily.mono);
    });

    describe('copy button type', () => {
      const bordered = (name: string | RegExp) =>
        screen.getByRole('button', { name }).className.includes('default');
      const hasIcon = (name: string | RegExp) =>
        screen.getByRole('button', { name }).querySelector('svg') !== null;

      it('inline Copy is the default Button with no icon while idle', () => {
        inline();
        expect(bordered('Copy')).toBe(true);
        expect(hasIcon('Copy')).toBe(false);
      });

      it('inline Copy shows a check once copied', async () => {
        inline();
        await press('Copy');
        expect(screen.getByRole('button', { name: 'Copied' }).querySelector('svg')).not.toBeNull();
      });

      it('stacked Copy keeps the text type and its icon', () => {
        renderWithProviders(<CopyField value="abc" />);
        expect(bordered('Copy')).toBe(false);
        expect(hasIcon('Copy')).toBe(true);
      });

      it('copyButtonType="text" inline restores the icon and the text type', () => {
        inline({ copyButtonType: 'text' });
        expect(bordered('Copy')).toBe(false);
        expect(hasIcon('Copy')).toBe(true);
      });

      it('copyButtonType="default" stacked gives the bordered button', () => {
        renderWithProviders(<CopyField value="abc" copyButtonType="default" />);
        expect(bordered('Copy')).toBe(true);
        expect(hasIcon('Copy')).toBe(false);
      });

      it('Show and Download follow copyButtonType', () => {
        const { unmount } = inline({
          secret: true,
          download: { filename: 'a.txt' },
        });
        expect(bordered('Show')).toBe(true);
        expect(bordered('Download')).toBe(true);
        unmount();
        inline({
          secret: true,
          download: { filename: 'a.txt' },
          copyButtonType: 'text',
        });
        expect(bordered('Show')).toBe(false);
        expect(bordered('Download')).toBe(false);
      });
    });

    describe('on a phone', () => {
      it('the inline root never wraps', () => {
        inline();
        expect(getComputedStyle(screen.getByRole('group')).flexWrap).toBe('nowrap');
      });

      it('the value shrinks (min-width 0) and has no full-width phone rule', () => {
        inline();
        expect(getComputedStyle(valueOf()).minWidth).toBe('0px');
        expect(css().replace(/\s/g, '')).not.toContain('flex-basis:100%');
      });

      it('secret and download keep all three buttons in one non-wrapping row', () => {
        inline({ secret: true, download: { filename: 'a.txt' } });
        const root = screen.getByRole('group');
        expect(getComputedStyle(root).flexWrap).toBe('nowrap');
        const actions = idleCopy().parentElement!;
        expect(actions).toContainElement(screen.getByRole('button', { name: 'Show' }));
        expect(actions).toContainElement(screen.getByRole('button', { name: 'Download' }));
        expect(getComputedStyle(actions).flexWrap).toBe('nowrap');
        expect(getComputedStyle(actions).flexShrink).toBe('0');
      });

      it('stacked actions still wrap', () => {
        renderWithProviders(<CopyField secret value="abc" />);
        const actions = screen.getByRole('button', {
          name: 'Copy',
        }).parentElement!;
        expect(getComputedStyle(actions).flexWrap).toBe('wrap');
      });
    });

    describe('prefix', () => {
      it.each(['inline', 'stacked'] as const)('draws a faint decorative icon (%s)', (layout) => {
        renderWithProviders(<CopyField layout={layout} prefix={KeyIcon} value="abc" />);
        const value = screen.getByText('abc');
        const wrap = document.querySelector('[aria-hidden="true"]')!;
        expect(wrap.querySelector('svg')).not.toBeNull();
        expect(channels(getComputedStyle(wrap).color)).toEqual(
          channels(lightTheme.color.text.faint)
        );
        expect(wrap.compareDocumentPosition(value) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      });

      it('has no icon without it', () => {
        renderWithProviders(<CopyField layout="inline" value="abc" />);
        expect(document.querySelector('[aria-hidden="true"]')).toBeNull();
      });

      it('a stacked box grows to fill its row, not the width of its text', () => {
        renderWithProviders(<CopyField prefix={KeyIcon} value="abc" />);
        const style = getComputedStyle(screen.getByText('abc'));
        expect(style.flexGrow).toBe('1');
        expect(style.flexShrink).toBe('1');
        expect(style.flexBasis).toBe('auto');
        expect(style.minWidth).toBe('0px');
      });

      it('a stacked box without a prefix is not a flex item that grows', () => {
        renderWithProviders(<CopyField value="abc" />);
        expect(getComputedStyle(screen.getByText('abc')).flexGrow).not.toBe('1');
      });
    });

    describe('tight row', () => {
      it('the label shrinks after the value, to an ellipsis', () => {
        inline();
        const label = getComputedStyle(screen.getByText('URL'));
        expect(label.flexGrow).toBe('0');
        expect(label.flexShrink).toBe('1');
        expect(label.flexBasis).toBe('auto');
        expect(label.minWidth).toBe('0px');
        expect(label.overflow).toBe('hidden');
        expect(label.textOverflow).toBe('ellipsis');
        expect(label.whiteSpace).toBe('nowrap');
        // The value's basis is 0, so it gives up its width before the label does.
        // jsdom drops a unitless `0` basis, so read the value's own rule.
        const rules = [...css().matchAll(/([^{}]+)\{([^{}]*)\}/g)];
        const valueRule = rules
          .filter(([, selector]) =>
            [...valueOf().classList].some((name) => selector!.trim() === `.${name}`)
          )
          .map(([, , body]) => body)
          .join('');
        expect(valueRule).toContain('flex: 1 1 0;');
      });

      it('the label carries its full text as a title and still names the group', () => {
        inline();
        expect(screen.getByText('URL')).toHaveAttribute('title', 'URL');
        expect(screen.getByRole('group', { name: 'URL' })).toBeInTheDocument();
      });

      it('the stacked label has no title', () => {
        renderWithProviders(<CopyField label="Key" value="abc" />);
        expect(screen.getByText('Key')).not.toHaveAttribute('title');
      });
    });

    it.each([
      ['light', lightTheme],
      ['dark', darkTheme],
    ])('the label holds 4.5:1 on bg.card in %s mode', (_name, theme) => {
      expect(contrast(theme.color.text.secondary, theme.color.bg.card)).toBeGreaterThanOrEqual(4.5);
    });

    describe('inside a list', () => {
      it('an inline field takes a subgrid row', () => {
        renderWithProviders(
          <CopyFieldListContext value={{ inList: true }}>
            <CopyField layout="inline" label="URL" value="abc" />
          </CopyFieldListContext>
        );
        const style = getComputedStyle(screen.getByRole('group'));
        expect(style.display).toBe('grid');
        expect(style.gridTemplateColumns).toBe('subgrid');
        expect(style.gridColumn).toBe('1 / -1');
      });

      it('the actions sit at the end of their column, so Copy buttons line up', () => {
        renderWithProviders(
          <CopyFieldListContext value={{ inList: true }}>
            <CopyField layout="inline" label="URL" value="abc" />
          </CopyFieldListContext>
        );
        const actions = screen.getByRole('button', { name: /copy/i }).parentElement!;
        expect(getComputedStyle(actions).justifySelf).toBe('end');
      });

      it('a stacked field only spans the columns', () => {
        renderWithProviders(
          <CopyFieldListContext value={{ inList: true }}>
            <CopyField label="Key" value="abc" />
          </CopyFieldListContext>
        );
        const style = getComputedStyle(screen.getByRole('group'));
        expect(style.gridColumn).toBe('1 / -1');
        expect(style.display).not.toBe('grid');
      });

      it('outside a list there is no grid', () => {
        inline();
        expect(getComputedStyle(screen.getByRole('group')).display).not.toBe('grid');
      });
    });
  });

  it('forwards ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    renderWithProviders(<CopyField ref={ref} label="Key" value="abc" className="mine" />);
    expect(ref.current).toBe(screen.getByRole('group', { name: 'Key' }));
  });
});
