import { NAV_DESKTOP_MOBILE_HEIGHT } from '@korzun/design/component';
import { ThemeProvider } from '@korzun/design/theme';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

import { Header, MOBILE_HEADER_HEIGHT } from './header.js';

const mount = () =>
  render(
    <ThemeProvider>
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    </ThemeProvider>
  );

// jsdom does not evaluate media queries, so read the rules out of the mobile
// `@media` blocks instead of the computed style.
const mobileRules = (): string[] =>
  [...document.styleSheets].flatMap((sheet) =>
    [...sheet.cssRules]
      .filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule)
      .filter((rule) => rule.conditionText.includes('max-width: 640px'))
      .flatMap((rule) => [...rule.cssRules].map((inner) => inner.cssText))
  );

describe('Header on a phone', () => {
  it('keeps the library bar as a sticky two-row header, not a hidden one', () => {
    mount();
    const nav = screen.getByRole('navigation', { name: 'Site' });
    expect(nav).toBeInTheDocument();
    expect(within(nav).getAllByRole('link').length).toBeGreaterThan(1);
    const bar = screen.getByTestId('nav-desktop');
    expect(bar.className).toMatch(/scroll/);
    // Not hidden on a phone, and stuck to the top with the links scrolling sideways.
    const rules = mobileRules();
    const scrollClass = bar.className.split(' ').find((c) => /^scroll/.test(c))!;
    const own = rules.find((text) => text.startsWith(`.${scrollClass} `));
    expect(own).toMatch(/position: sticky/);
    expect(own).toMatch(/top: 0/);
    expect(rules.some((text) => /overflow-x: auto/.test(text))).toBe(true);
    const hideClass = bar.className.split(' ').find((c) => /^hide/.test(c));
    expect(hideClass).toBeUndefined();
  });

  it('reports the library constant as the height anchor targets clear', () => {
    expect(MOBILE_HEADER_HEIGHT).toBe(NAV_DESKTOP_MOBILE_HEIGHT);
  });

  it('gives the brand link a 44px tall row under the mobile query', () => {
    mount();
    const brand = screen.getByRole('link', { name: /@korzun\/design/ });
    const rule = mobileRules().find((text) => text.includes(`.${brand.className.split(' ')[0]} `));
    expect(rule).toMatch(/min-height: 44px/);
    expect(rule).toMatch(/align-items: center/);
  });

  it('reaches 44px tall on each theme segment with an invisible hit area under the mobile query', () => {
    mount();
    const rule = mobileRules().find((text) => text.includes('[role="radio"]::after'));
    expect(rule).toMatch(/height: 44px/);
    expect(rule).toMatch(/position: absolute/);
    // The control itself keeps the library's height: only the pseudo-element grows.
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });
});
