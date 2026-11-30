/** Links
 * `variant="links"` is a site header: `brand` on the leading side, text links
 * after it with the current one in brand colour, and `end` on the trailing
 * side. Items need no `Icon`. `active: 'section'` marks a page inside a
 * section (`aria-current="true"`), drawn like the page itself. With
 * `mobile="scroll"` the bar stays on phones as a sticky header whose links
 * scroll sideways.
 */
import { NavDesktop, Text, type NavItem } from '@korzun/design/component';
import { SegmentedControl } from '@korzun/design/control';
import { useThemeSetting } from '@korzun/design/theme';

const items: NavItem[] = [
  { to: '/', label: 'Components', active: false },
  { to: '/guides', label: 'Guides', active: 'section' },
  { to: '/tokens', label: 'Tokens', active: false },
  { to: '/changelog', label: 'Changelog', active: false },
];

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
] as const;

export default function Links() {
  const [setting, setSetting] = useThemeSetting();
  return (
    <NavDesktop
      variant="links"
      mobile="scroll"
      ariaLabel="Site"
      brand={<Text weight="semibold">Handbook</Text>}
      end={
        <SegmentedControl label="Theme" value={setting} options={THEMES} onChange={setSetting} />
      }
      items={items}
    />
  );
}
