import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as JssThemeProvider } from 'react-jss';

import { Context, type ThemeSetting } from './context.js';
import { GlobalStyles } from './global-styles.js';
import { darkTheme, lightTheme, type ThemeMode } from './theme.js';

const DEVICE_KEY = 'theme-setting';
const DARK_QUERY = '(prefers-color-scheme: dark)';

// The choice is saved per device (`theme-setting`) while no `identity` is
// given, and per user (`theme-setting:<identity>`) once there is one. A user
// with no saved choice starts from the device's, without it being copied into
// their key, so signing out returns to the device's choice and a sign-in
// never inherits another user's.
const storageKey = (identity: string | null): string =>
  identity === null ? DEVICE_KEY : `${DEVICE_KEY}:${identity}`;

const isSetting = (value: string | null): value is ThemeSetting =>
  value === 'light' || value === 'dark' || value === 'auto';

// Storage can throw (blocked cookies, private-mode quota); the choice then
// simply isn't remembered.
const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const readSetting = (identity: string | null): ThemeSetting => {
  const own = read(storageKey(identity));
  if (isSetting(own)) return own;
  const device = read(DEVICE_KEY);
  return isSetting(device) ? device : 'auto';
};

export type ThemeProviderProps = {
  /** The app. */
  children: ReactNode;
  /**
   * Whose light, dark or auto choice this is, for example the signed-in user's id. With `null` (the default) the choice is saved for the whole device in `localStorage` under `theme-setting`. With an identity it is saved per user under `theme-setting:<identity>` and restored when they return; a user with no saved choice starts from the device's.
   */
  identity?: string | null;
};
export const ThemeProvider = ({ children, identity = null }: ThemeProviderProps) => {
  const [scope, setScope] = useState(identity);
  const [setting, setSettingState] = useState<ThemeSetting>(() => readSetting(identity));
  const [systemDark, setSystemDark] = useState<boolean>(
    () => window.matchMedia(DARK_QUERY).matches
  );

  // Re-scope whenever the consumer's identity changes: on sign-in restore that
  // user's saved choice; on sign-out (identity becomes null) the setting falls
  // back to the device's choice. Done during render rather than in an effect so no frame is
  // ever painted with the previous identity's setting.
  if (scope !== identity) {
    setScope(identity);
    setSettingState(readSetting(identity));
  }

  useEffect(() => {
    const mql = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const setSetting = useCallback(
    (next: ThemeSetting) => {
      try {
        localStorage.setItem(storageKey(identity), next);
      } catch {
        // Not remembered, but the choice still applies for this session.
      }
      setSettingState(next);
    },
    [identity]
  );

  const resolvedMode: ThemeMode = setting === 'auto' ? (systemDark ? 'dark' : 'light') : setting;
  const theme = resolvedMode === 'dark' ? darkTheme : lightTheme;

  const value = useMemo(
    () => ({ setting, setSetting, resolvedMode }),
    [setting, setSetting, resolvedMode]
  );

  return (
    <Context.Provider value={value}>
      <JssThemeProvider theme={theme}>
        <GlobalStyles />
        {children}
      </JssThemeProvider>
    </Context.Provider>
  );
};
