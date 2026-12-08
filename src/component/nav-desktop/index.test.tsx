import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Book2Icon, SettingsIcon, UploadIcon } from '../../icon/outline/index.js';
import { renderWithProviders } from '../../test-utils.js';
import { lightTheme } from '../../theme/theme.js';
import type { NavItem } from '../nav-types.js';
import { NAV_DESKTOP_MOBILE_HEIGHT, NavDesktop } from './index.js';

const items: NavItem[] = [
  { to: '/library', label: 'Library', Icon: Book2Icon, active: true },
  { to: '/upload', label: 'Upload', Icon: UploadIcon, active: false },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon, active: false },
];

const linkFor = (label: string) => screen.getByText(label).closest('a');

describe('NavDesktop', () => {
  it('renders a link for every item', () => {
    renderWithProviders(<NavDesktop items={items} />);
    expect(linkFor('Library')).toHaveAttribute('href', '/library');
    expect(linkFor('Upload')).toHaveAttribute('href', '/upload');
    expect(linkFor('Settings')).toHaveAttribute('href', '/settings');
  });

  it('marks only the active item with aria-current', () => {
    renderWithProviders(<NavDesktop items={items} />);
    expect(linkFor('Library')).toHaveAttribute('aria-current', 'page');
    expect(linkFor('Upload')).not.toHaveAttribute('aria-current');
    expect(linkFor('Settings')).not.toHaveAttribute('aria-current');
  });

  it('renders no background noise overlay', () => {
    const { container } = renderWithProviders(<NavDesktop items={items} />);
    expect(container.querySelector('#nav-desktop-noise')).toBeNull();
  });
});

function badgeItems(badge: NavItem['badge']): NavItem[] {
  return [{ to: '/upload', label: 'Upload', Icon: UploadIcon, active: false, badge }];
}

describe('NavDesktop badge', () => {
  it('renders the count when badge is a positive number', () => {
    renderWithProviders(<NavDesktop items={badgeItems(3)} />);
    expect(screen.getByText('3')).toBeTruthy();
  });
  it('renders a dot (no number) when badge is "dot"', () => {
    renderWithProviders(<NavDesktop items={badgeItems('dot')} />);
    expect(screen.getByTestId('nav-badge-dot')).toBeTruthy();
  });
  it('renders nothing when badge is undefined', () => {
    renderWithProviders(<NavDesktop items={badgeItems(undefined)} />);
    expect(screen.queryByTestId('nav-badge-dot')).toBeNull();
  });
});

/**
 * An app-style badge sits on the ICON's upper-right corner, which it can only
 * do if it shares a positioned wrapper with the icon. Asserting the shared
 * parent pins the structure the CSS depends on — a badge that drifted back out
 * to the item level would still render, and a text-only assertion would not
 * notice.
 */
describe('NavDesktop badge placement', () => {
  it('puts the count in a wrapper holding the icon and nothing else', () => {
    renderWithProviders(<NavDesktop items={badgeItems(3)} />);

    const wrapper = screen.getByText('3').parentElement;
    expect(wrapper?.querySelector('svg')).toBeTruthy();
    // The LABEL must be outside that wrapper. Without this the assertion above
    // passes against the old layout too, where the badge and the icon were
    // merely both children of the whole nav item — which is not something a
    // corner badge can be positioned against.
    expect(wrapper?.textContent).not.toContain('Add');
  });

  it('puts the dot in a wrapper holding the icon and nothing else', () => {
    renderWithProviders(<NavDesktop items={badgeItems('dot')} />);

    const wrapper = screen.getByTestId('nav-badge-dot').parentElement;
    expect(wrapper?.querySelector('svg')).toBeTruthy();
    expect(wrapper?.textContent).not.toContain('Add');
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

describe('NavDesktop items without an icon', () => {
  it('renders the label and no svg', () => {
    renderWithProviders(<NavDesktop items={[{ to: '/docs', label: 'Docs', active: false }]} />);
    const link = linkFor('Docs');
    expect(link).toHaveTextContent('Docs');
    expect(link?.querySelector('svg')).toBeNull();
  });

  it('puts the badge after the label', () => {
    renderWithProviders(
      <NavDesktop items={[{ to: '/inbox', label: 'Inbox', active: false, badge: 3 }]} />
    );
    const badge = screen.getByText('3');
    expect(badge.previousSibling?.textContent).toContain('Inbox');
  });
});

describe('NavDesktop active', () => {
  const twoItems = (active: NavItem['active']): NavItem[] => [
    { to: '/guides', label: 'Guides', active },
    { to: '/tokens', label: 'Tokens', active: false },
  ];

  it('sets aria-current="page" for true and the active class', () => {
    renderWithProviders(<NavDesktop items={twoItems(true)} />);
    expect(linkFor('Guides')).toHaveAttribute('aria-current', 'page');
    const activeClass = [...(linkFor('Guides')?.classList ?? [])].find(
      (name) => !linkFor('Tokens')?.classList.contains(name)
    );
    expect(activeClass).toMatch(/active/);
  });

  it('sets aria-current="true" for a section and the active class', () => {
    renderWithProviders(<NavDesktop items={twoItems('section')} />);
    expect(linkFor('Guides')).toHaveAttribute('aria-current', 'true');
    const activeClass = [...(linkFor('Guides')?.classList ?? [])].find(
      (name) => !linkFor('Tokens')?.classList.contains(name)
    );
    expect(activeClass).toMatch(/active/);
  });
});

describe('NavDesktop badge cap and label', () => {
  const inbox = (extra: Partial<NavItem>): NavItem[] => [
    { to: '/inbox', label: 'Inbox', Icon: UploadIcon, active: false, badge: 12, ...extra },
  ];

  it('caps a count above badgeMax (default 9) as 9+', () => {
    renderWithProviders(<NavDesktop items={inbox({})} />);
    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.queryByText('12')).toBeNull();
  });

  it('shows the count when it is within badgeMax', () => {
    renderWithProviders(<NavDesktop items={inbox({ badgeMax: 99 })} />);
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('gives the badge accessible text, "n new" by default', () => {
    renderWithProviders(<NavDesktop items={inbox({})} />);
    expect(screen.getByRole('link', { name: 'Inbox 12 new' })).toBeInTheDocument();
  });

  it.each([0, -3, 2.5, Number.NaN])('falls back to 9 for badgeMax %s', (badgeMax) => {
    renderWithProviders(<NavDesktop items={inbox({ badgeMax })} />);
    expect(screen.getByText('9+')).toBeInTheDocument();
    expect(screen.queryByText('12')).toBeNull();
  });

  it('uses a custom badgeLabel', () => {
    renderWithProviders(<NavDesktop items={inbox({ badgeLabel: '12 unread' })} />);
    expect(screen.getByRole('link', { name: 'Inbox 12 unread' })).toBeInTheDocument();
  });

  it('labels a dot "New" by default', () => {
    renderWithProviders(<NavDesktop items={inbox({ badge: 'dot' })} />);
    expect(screen.getByRole('link', { name: 'Inbox New' })).toBeInTheDocument();
  });

  it('keeps the plain label as the name without a badge', () => {
    renderWithProviders(<NavDesktop items={inbox({ badge: undefined })} />);
    expect(screen.getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
  });
});

describe('NavDesktop slots, variant and mobile mode', () => {
  it('renders brand, nav and end inside the header, in that order', () => {
    renderWithProviders(
      <NavDesktop items={items} brand={<span>Logo</span>} end={<button>Theme</button>} />
    );
    const header = screen.getByTestId('nav-desktop');
    expect(header.tagName).toBe('HEADER');
    const logo = screen.getByText('Logo');
    const nav = screen.getByRole('navigation');
    const end = screen.getByRole('button', { name: 'Theme' });
    for (const node of [logo, nav, end]) expect(header).toContainElement(node);
    expect(logo.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(nav.compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('names the nav "Main" by default, or ariaLabel', () => {
    const { unmount } = renderWithProviders(<NavDesktop items={items} />);
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    unmount();
    renderWithProviders(<NavDesktop items={items} ariaLabel="Site" />);
    expect(screen.getByRole('navigation', { name: 'Site' })).toBeInTheDocument();
  });

  it('links: the active link is brand coloured with no underline, on bg.card', () => {
    renderWithProviders(<NavDesktop items={items} variant="links" />);
    const active = getComputedStyle(linkFor('Library') as HTMLElement);
    expect(channels(active.color)).toEqual(channels(lightTheme.color.brand.default));
    expect(active.textDecoration).not.toContain('underline');
    // No underline at all: the links variant draws no bottom border on a link,
    // current or not (its only rule is the header's, on the root).
    expect(active.borderBottomStyle === '' || active.borderBottomStyle === 'none').toBe(true);
    expect(getComputedStyle(screen.getByTestId('nav-desktop')).borderBottomColor).toSatisfy(
      (c: string) => channels(c).join() === channels(lightTheme.color.border.default).join()
    );
    const root = getComputedStyle(screen.getByTestId('nav-desktop'));
    expect(channels(root.backgroundColor)).toEqual(channels(lightTheme.color.bg.card));
  });

  it('tabs (default): the active link is underlined in text.primary', () => {
    renderWithProviders(<NavDesktop items={items} />);
    const active = getComputedStyle(linkFor('Library') as HTMLElement);
    expect(channels(active.borderBottomColor)).toEqual(channels(lightTheme.color.text.primary));
  });

  it('tabs: an inactive link has a transparent underline, so the row does not shift', () => {
    renderWithProviders(<NavDesktop items={items} />);
    const inactive = getComputedStyle(linkFor('Upload') as HTMLElement);
    expect(inactive.borderBottomWidth).toBe('2px');
    expect(['transparent', 'rgba(0, 0, 0, 0)']).toContain(inactive.borderBottomColor);
  });

  it('mobile="scroll" adds the scroll class; hide does not', () => {
    const { unmount } = renderWithProviders(<NavDesktop items={items} />);
    expect(screen.getByTestId('nav-desktop').className).not.toMatch(/scroll/);
    unmount();
    renderWithProviders(<NavDesktop items={items} mobile="scroll" />);
    expect(screen.getByTestId('nav-desktop').className).toMatch(/scroll/);
  });

  it('exports the sticky phone header height', () => {
    expect(NAV_DESKTOP_MOBILE_HEIGHT).toBe('calc(2 * 44px + 1px)');
  });
});

// The JSS rules whose selector ends in one of `el`'s classes with `suffix`, as
// `selector { body }` text. jsdom does not match `:focus-visible` (or media
// queries), so the ring is checked in the sheet rather than computed.
const rulesFor = (el: Element, suffix: string): string[] => {
  const css = Array.from(document.querySelectorAll('style'))
    .map((style) => style.textContent ?? '')
    .join('\n');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) =>
      Array.from(el.classList).some((cls) => selector.trim().endsWith(`.${cls}${suffix}`))
    )
    .map(([, selector, body]) => `${selector.trim()} {${body}}`);
};

describe('NavDesktop keyboard focus', () => {
  it.each(['tabs', 'links'] as const)(
    'a %s link shows a solid border.focus ring on :focus-visible',
    (variant) => {
      renderWithProviders(<NavDesktop items={items} variant={variant} />);
      const link = linkFor('Upload') as HTMLElement;
      const rules = rulesFor(link, ':focus-visible');
      expect(rules).toHaveLength(1);
      expect(rules[0]).toContain(`outline-color: ${lightTheme.color.border.focus}`);
      const base = getComputedStyle(link);
      expect(base.outlineStyle).toBe('solid');
      expect(base.outlineWidth).toBe('2px');
      // Clear of the text rather than tight against it.
      expect(base.outlineOffset).toBe('3px');
    }
  );

  it('insets the ring with mobile="scroll", so the scrolling row cannot clip it', () => {
    renderWithProviders(<NavDesktop items={items} variant="links" mobile="scroll" />);
    const link = linkFor('Upload') as HTMLElement;
    const scrollRules = rulesFor(link, '').filter(
      (rule) => rule.includes('outline-offset') && rule.includes('-2px')
    );
    expect(scrollRules).toHaveLength(1);
    expect(scrollRules[0]).toMatch(/outline-offset: -2px/);
  });
});
