import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { writeClipboard } from './clipboard.js';

describe('writeClipboard', () => {
  const writeText = vi.fn();

  beforeEach(() => {
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
    Reflect.deleteProperty(document, 'execCommand');
  });

  /** Stands in for the legacy copy command, recording what was selected when it ran. */
  const legacyCopy = (works: boolean) => {
    const copied: string[] = [];
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: vi.fn((command: string) => {
        const el = document.activeElement as HTMLTextAreaElement | null;
        if (command === 'copy' && el?.tagName === 'TEXTAREA')
          copied.push(el.value.slice(el.selectionStart, el.selectionEnd));
        return works;
      }),
    });
    return copied;
  };

  it('writes through the clipboard API', async () => {
    await writeClipboard('hello');
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('copies through the legacy command when the API is missing (plain HTTP)', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    const copied = legacyCopy(true);
    await writeClipboard('npm i @korzun/design');
    expect(copied).toEqual(['npm i @korzun/design']);
  });

  it('falls back to the legacy command when writeText rejects', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    const copied = legacyCopy(true);
    await writeClipboard('x');
    expect(copied).toEqual(['x']);
  });

  it('leaves no textarea behind and gives focus back', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    legacyCopy(true);
    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();
    await writeClipboard('x');
    expect(document.querySelector('textarea')).toBeNull();
    expect(button).toHaveFocus();
    button.remove();
  });

  it('rejects when the API and the legacy command both fail', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    legacyCopy(false);
    await expect(writeClipboard('x')).rejects.toThrow();
  });
});
