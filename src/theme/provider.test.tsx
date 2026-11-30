import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Context } from './context.js';
import { ThemeProvider } from './provider.js';
import { darkTheme, lightTheme, type ThemeExtension } from './theme.js';
import { useTheme } from './use-theme.js';

// Controllable matchMedia: tests set `current.matches` and fire change listeners.
const current = { matches: false, listeners: new Set<(e: { matches: boolean }) => void>() };
function installMatchMedia() {
  current.matches = false;
  current.listeners.clear();
  window.matchMedia = ((query: string) => ({
    get matches() {
      return current.matches;
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, cb: (e: { matches: boolean }) => void) =>
      current.listeners.add(cb),
    removeEventListener: (_: string, cb: (e: { matches: boolean }) => void) =>
      current.listeners.delete(cb),
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
function setSystemDark(matches: boolean) {
  current.matches = matches;
  act(() => current.listeners.forEach((cb) => cb({ matches })));
}

// Probe renders the resolved mode from context so assertions are simple.
const Probe = () => {
  return (
    <Context.Consumer>
      {({ resolvedMode, setting, setSetting }) => (
        <div>
          <span data-testid="mode">{resolvedMode}</span>
          <span data-testid="setting">{setting}</span>
          <button onClick={() => setSetting('dark')}>go dark</button>
        </div>
      )}
    </Context.Consumer>
  );
};

// The consumer supplies the identity; signing in/out is re-rendering with a
// different `identity` prop.
const tree = (identity?: string | null) => (
  <ThemeProvider identity={identity}>
    <Probe />
  </ThemeProvider>
);

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    installMatchMedia();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('defaults to auto and follows the OS (light)', () => {
    render(tree());
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');
    expect(screen.getByTestId('mode')).toHaveTextContent('light');
  });

  it('auto resolves to dark when the OS is dark', () => {
    current.matches = true;
    render(tree());
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
  });

  it('auto updates live when the OS theme changes', () => {
    render(tree());
    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    setSystemDark(true);
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
  });

  it('persists a signed-in user’s explicit choice under a per-user key', async () => {
    const user = userEvent.setup();
    const { unmount } = render(tree('alice'));
    await user.click(screen.getByText('go dark'));
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
    expect(localStorage.getItem('theme-setting:alice')).toBe('dark');
    // A signed-in choice never writes the device key, so it cannot leak to other users or survive sign-out.
    expect(localStorage.getItem('theme-setting')).toBeNull();

    unmount();
    installMatchMedia(); // OS = light
    render(tree('alice'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
  });

  it('saves a signed-out choice for the device', async () => {
    const user = userEvent.setup();
    const { unmount } = render(tree(null));
    await user.click(screen.getByText('go dark'));
    expect(localStorage.getItem('theme-setting')).toBe('dark');

    unmount();
    render(tree());
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
  });

  it('a signed-in change writes only the user’s key', async () => {
    const user = userEvent.setup();
    localStorage.setItem('theme-setting', 'light');
    render(tree('u1'));
    await user.click(screen.getByText('go dark'));
    expect(localStorage.getItem('theme-setting:u1')).toBe('dark');
    expect(localStorage.getItem('theme-setting')).toBe('light');
  });

  it('an invalid stored user value falls through to the device value', () => {
    localStorage.setItem('theme-setting', 'dark');
    localStorage.setItem('theme-setting:u1', 'sepia');
    render(tree('u1'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
  });

  it('round-trips null, u1, null, u1 with a device choice, never writing the device key while signed in', async () => {
    const user = userEvent.setup();
    localStorage.setItem('theme-setting', 'light');
    const { rerender } = render(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('light');
    rerender(tree('u1'));
    // No saved choice for u1: starts from the device's.
    expect(screen.getByTestId('setting')).toHaveTextContent('light');
    await user.click(screen.getByText('go dark'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    rerender(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('light');
    rerender(tree('u1'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    expect(localStorage.getItem('theme-setting')).toBe('light');
    expect(localStorage.getItem('theme-setting:u1')).toBe('dark');
  });

  it('a user with no saved choice starts from the device choice, without copying it', () => {
    localStorage.setItem('theme-setting', 'dark');
    render(tree('u2'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    expect(localStorage.getItem('theme-setting:u2')).toBeNull();
  });

  it('signing out falls back to the device choice', () => {
    localStorage.setItem('theme-setting', 'light');
    localStorage.setItem('theme-setting:u1', 'dark');
    const { rerender } = render(tree('u1'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    rerender(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('light');
  });

  it('restores the user’s saved choice when they log back in', async () => {
    const user = userEvent.setup();
    const { rerender } = render(tree('alice'));
    await user.click(screen.getByText('go dark'));
    rerender(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');

    rerender(tree('alice'));
    expect(screen.getByTestId('setting')).toHaveTextContent('dark');
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
  });

  it('does not leak one user’s choice to another', async () => {
    const user = userEvent.setup();
    const { rerender } = render(tree('alice'));
    await user.click(screen.getByText('go dark'));
    rerender(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');
    expect(localStorage.getItem('theme-setting:alice')).toBe('dark');
    expect(localStorage.length).toBe(1);

    rerender(tree('bob'));
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');
    expect(screen.getByTestId('mode')).toHaveTextContent('light');
  });

  it('switches straight from one user to another without carrying the choice over', async () => {
    const user = userEvent.setup();
    const { rerender } = render(tree('alice'));
    await user.click(screen.getByText('go dark'));
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');

    rerender(tree('bob'));
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');
    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    expect(localStorage.getItem('theme-setting:alice')).toBe('dark');
    expect(localStorage.length).toBe(1);
  });

  it('still works when storage throws', async () => {
    const user = userEvent.setup();
    vi.spyOn(localStorage, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    render(tree(null));
    expect(screen.getByTestId('setting')).toHaveTextContent('auto');
    await user.click(screen.getByText('go dark'));
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
  });
});

describe('ThemeProvider extend', () => {
  beforeEach(() => {
    localStorage.clear();
    installMatchMedia();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  const brandExtend = {
    light: { color: { brand: { default: '#ff0000' } } },
    dark: { color: { brand: { default: '#00ff00' } } },
  };
  const seen: unknown[] = [];
  beforeEach(() => {
    seen.length = 0;
  });
  const ThemeProbe = () => {
    const theme = useTheme();
    seen.push(theme);
    return (
      <div>
        <span data-testid="brand">{theme.color.brand.default}</span>
        <span data-testid="brand-light">{theme.color.brand.light}</span>
        <span data-testid="accent">{(theme as { app?: { accent?: string } }).app?.accent}</span>
      </div>
    );
  };

  it('extend overrides a library token in each mode', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider extend={brandExtend}>
        <ThemeProbe />
        <Probe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
    expect(screen.getByTestId('brand-light')).toHaveTextContent(lightTheme.color.brand.light);
    await user.click(screen.getByText('go dark'));
    expect(screen.getByTestId('brand')).toHaveTextContent('#00ff00');
  });

  it('an extension on one mode leaves the other mode on the library theme', () => {
    render(
      <ThemeProvider extend={{ light: { color: { brand: { default: '#ff0000' } } } }}>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
    setSystemDark(true);
    expect(screen.getByTestId('brand')).toHaveTextContent(darkTheme.color.brand.default);
    setSystemDark(false);
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
  });

  it('merging leaves the library themes untouched and copies only changed paths', () => {
    const before = lightTheme.color.brand.default;
    render(
      <ThemeProvider extend={{ light: { color: { brand: { default: '#ff0000' } } } }}>
        <ThemeProbe />
      </ThemeProvider>
    );
    const merged = seen[seen.length - 1] as typeof lightTheme;
    expect(lightTheme.color.brand.default).toBe(before);
    expect(merged.color.brand.default).toBe('#ff0000');
    expect(Object.is(merged.color.brand, lightTheme.color.brand)).toBe(false);
    expect(Object.is(merged.color, lightTheme.color)).toBe(false);
    expect(Object.is(merged.color.gray, lightTheme.color.gray)).toBe(true);
    expect(Object.is(merged.space, lightTheme.space)).toBe(true);
  });

  it('merging with both modes extended leaves both library themes unchanged', () => {
    const lightBefore = JSON.stringify(lightTheme);
    const darkBefore = JSON.stringify(darkTheme);
    render(
      <ThemeProvider extend={brandExtend}>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
    setSystemDark(true);
    expect(screen.getByTestId('brand')).toHaveTextContent('#00ff00');
    setSystemDark(false);
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
    expect(JSON.stringify(lightTheme)).toBe(lightBefore);
    expect(JSON.stringify(darkTheme)).toBe(darkBefore);
  });

  it('deepMerge never copies __proto__, constructor or prototype keys', () => {
    const polluted = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"constructor":{"prototype":{"polluted":"yes"}},"prototype":{"x":1},"color":{"brand":{"default":"#ff0000"}}}'
    ) as ThemeExtension;
    render(
      <ThemeProvider extend={{ light: polluted }}>
        <ThemeProbe />
      </ThemeProvider>
    );
    const merged = seen[seen.length - 1] as Record<string, unknown>;
    expect(screen.getByTestId('brand')).toHaveTextContent('#ff0000');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
    expect(Object.hasOwn(merged, 'prototype')).toBe(false);
    expect(merged.constructor).toBe(Object);
  });

  it('extend adds app tokens', () => {
    // `app` is not a key of Theme (a consumer would augment Theme), so the cast
    // tells the compiler about a key it cannot know in this test.
    render(
      <ThemeProvider extend={{ light: { app: { accent: 'x' } } as ThemeExtension }}>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(screen.getByTestId('accent')).toHaveTextContent('x');
  });

  it('the same extend object does not rebuild the theme', () => {
    const el = (
      <ThemeProvider extend={brandExtend}>
        <ThemeProbe />
      </ThemeProvider>
    );
    const { rerender } = render(el);
    rerender(
      <ThemeProvider extend={brandExtend}>
        <ThemeProbe />
      </ThemeProvider>
    );
    expect(seen.length).toBeGreaterThan(1);
    expect(Object.is(seen[0], seen[seen.length - 1])).toBe(true);
  });

  it('types the extension as a deep partial of Theme', () => {
    const ok: ThemeExtension = { color: { brand: { default: '#000' } } };
    // @ts-expect-error a colour is a string
    const bad: ThemeExtension = { color: { brand: { default: 1 } } };
    expect([ok, bad]).toHaveLength(2);
  });
});
