import {
  NAV_DESKTOP_MOBILE_HEIGHT,
  NavDesktop,
  Space,
  Text,
  type NavItem,
} from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { createUseStyles, useThemeSetting, type Theme } from '@korzun/design/theme';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';

import { siteData } from '../data.js';
import { postToWindow } from '../messages.js';
import { TAP_TARGET } from './tap-target.js';

/**
 * The header's height on a phone, where it sticks: a 44px row for the name and
 * theme, a 44px row for the links, and the rule under them. Anchor targets
 * stop this far down so the header does not cover them.
 */
export const MOBILE_HEADER_HEIGHT = NAV_DESKTOP_MOBILE_HEIGHT;

const useStyle = createUseStyles((theme: Theme) => ({
  // The brand link keeps a 44px tap target on a phone.
  brand: {
    color: theme.color.text.primary,
    textDecoration: 'none',
    [theme.breakpoint.mobile]: {
      display: 'flex',
      alignItems: 'center',
      minHeight: TAP_TARGET,
    },
  },
  // The control keeps the library's `controlHeight`; on a phone each segment's
  // hit area reaches 44px tall with an invisible `::after`.
  theme: {
    [theme.breakpoint.mobile]: {
      '& [role="radio"]::after': {
        content: '""',
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        height: TAP_TARGET,
        transform: 'translateY(-50%)',
      },
    },
  },
}));

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`);

/** Each section's link and the routes it is active on. */
export const NAV_LINKS: { to: string; label: string; active: (pathname: string) => boolean }[] = [
  {
    to: '/',
    label: 'Components',
    // The overview and every component page but icons, which has its own link.
    active: (p) => p === '/' || (under(p, '/components') && !under(p, '/components/icon')),
  },
  { to: '/components/icon', label: 'Icons', active: (p) => under(p, '/components/icon') },
  { to: '/recipes', label: 'Recipes', active: (p) => under(p, '/recipes') },
  { to: '/guides', label: 'Guides', active: (p) => under(p, '/guides') },
  { to: '/tokens', label: 'Tokens', active: (p) => under(p, '/tokens') },
  { to: '/changelog', label: 'Changelog', active: (p) => under(p, '/changelog') },
];

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
] as const;

/** The site header: name, section links and the theme toggle shared with every example frame. */
export const Header = () => {
  const styles = useStyle();
  const [setting, setSetting] = useThemeSetting();
  const { pathname } = useLocation();

  // Example frames run their own ThemeProvider; tell each one about the change.
  useEffect(() => {
    for (const frame of document.querySelectorAll('iframe'))
      if (frame.contentWindow)
        postToWindow(frame.contentWindow, { type: 'gallery:theme', theme: setting });
  }, [setting]);

  const items: NavItem[] = NAV_LINKS.map(({ to, label, active }) => ({
    to,
    label,
    // `true` (the page) on the section's own route, `'section'` on a page inside it.
    active: active(pathname) ? (pathname === to ? true : 'section') : false,
  }));

  return (
    <NavDesktop
      variant="links"
      mobile="scroll"
      ariaLabel="Site"
      items={items}
      brand={
        <Link to="/" className={styles.brand}>
          <Space gap="sm" align="baseline">
            <Text weight="semibold">@korzun/design</Text>
            <Text size="xs" tone="muted">
              {siteData.version}
            </Text>
          </Space>
        </Link>
      }
      end={
        <div className={styles.theme}>
          <SegmentedControl label="Theme" value={setting} options={THEMES} onChange={setSetting} />
        </div>
      }
    />
  );
};
