#!/usr/bin/env bash
# Packs the library, installs the tarball into a scratch project, and checks
# that every subpath export type-checks, imports under Node, and resolves a single
# copy of react/react-jss.
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

cd "$repo"
npm pack --pack-destination "$tmp" --silent >/dev/null
shopt -s nullglob
tarballs=("$tmp"/*.tgz)
shopt -u nullglob
[ "${#tarballs[@]}" = 1 ] || { echo "smoke: expected one tarball from npm pack, found ${#tarballs[@]}"; exit 1; }
if tar -tzf "${tarballs[0]}" | grep -E '\.test\.[cm]?[jt]sx?$'; then
  echo "smoke: tarball contains test files"; exit 1
fi
listing="$(tar -tzf "${tarballs[0]}")"
grep -qx 'package/AGENTS.md' <<<"$listing" || { echo "smoke: tarball is missing AGENTS.md"; exit 1; }
grep -qx 'package/src/icon/TABLER-LICENSE' <<<"$listing" || { echo "smoke: tarball is missing Tabler's MIT licence"; exit 1; }
while IFS= read -r doc; do
  grep -qx "package/$doc" <<<"$listing" || { echo "smoke: tarball is missing $doc"; exit 1; }
done < <(find docs -name '*.md' -not -path 'docs/superpowers/*' | sort)
if grep -q '^package/docs/superpowers/' <<<"$listing"; then echo "smoke: tarball contains docs/superpowers"; exit 1; fi
if grep '/examples/' <<<"$listing"; then echo "smoke: tarball contains examples"; exit 1; fi
if grep -E '/contrast\.[^/]*$' <<<"$listing"; then echo "smoke: tarball contains the contrast test helper"; exit 1; fi
if grep -q '^package/recipes/' <<<"$listing"; then echo "smoke: tarball contains recipes"; exit 1; fi
grep -q '^package/docs/recipes/' <<<"$listing" || { echo "smoke: tarball is missing docs/recipes"; exit 1; }
mkdir "$tmp/pkg"
tar -xzf "${tarballs[0]}" -C "$tmp/pkg"
node -e '
  const fs = require("node:fs");
  const path = require("node:path");
  const empty = /<!-- generated:([a-z]+) -->\s*<!-- \/generated:\1 -->/;
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith(".md") ? [path.join(d, e.name)] : []);
  const bad = walk(process.argv[1]).filter((f) => empty.test(fs.readFileSync(f, "utf8")));
  if (bad.length) { console.log("smoke: empty generated region in " + bad.join(", ")); process.exit(1); }
' "$tmp/pkg/package/docs"
tarball="$(basename "${tarballs[0]}")"

peer() { node -p "require('$repo/package.json').peerDependencies['$1']"; }
dev() { node -p "require('$repo/package.json').devDependencies['$1']"; }

mkdir "$tmp/app"
cat >"$tmp/app/package.json" <<JSON
{
  "name": "smoke-app",
  "private": true,
  "type": "module",
  "dependencies": {
    "@korzun/design": "file:../$tarball",
    "classnames": "$(peer classnames)",
    "react": "$(peer react)",
    "react-dom": "$(peer react-dom)",
    "react-jss": "$(peer react-jss)",
    "react-router": "$(peer react-router)"
  },
  "devDependencies": {
    "@types/react": "$(dev @types/react)",
    "typescript": "$(dev typescript)"
  }
}
JSON

cat >"$tmp/app/index.ts" <<'TS'
import { applyTransparency } from '@korzun/design';
import { Space, DocumentTitleProvider, Alert, Code, Page, Surface, Table, CodeBlock, MetaLine, Timeline, StickyBar, Lightbox, ProgressBar, PixelBackground, pixelPalette, PullToRefreshIndicator, useSurfaceRadius, type ProgressBarProps, type PixelBackgroundProps, type PixelPaletteOptions, type PixelNoise, type PullToRefreshIndicatorProps, type LightboxProps, type AlertProps, type AlertTone, type CardProps, type CodeBlockProps, type CodeProps, type ErrorMessageProps, type HeadingProps, type Gap, type SpaceProps, type MetaLineItem, type MetaLinePair, type TimelineItem, type StickyBarProps, type TimelineProps, type SpinnerProps, type TableColumn, type TableProps, type ChipProps, type ChipTone, type TextProps, type DocumentTitleProviderProps, type PageProps, NavDesktop, NAV_DESKTOP_MOBILE_HEIGHT, type NavDesktopProps, type NavIconItem, type NavItem } from '@korzun/design/component';
import { Anchor, Button, Checkbox, CheckboxGroup, Combobox, CopyField, CopyFieldList, FileDrop, defaultRejectionMessage, Menu, Modal, PickList, RadioGroup, Slider, Tabs, TextLink, useModal, type AnchorItem, type AnchorProps, type ButtonProps, type CheckboxGroupProps, type CheckboxProps, type ChoiceOption, type ComboboxOption, type ComboboxProps, type CopyFieldListProps, type CopyFieldProps, type FileDropProps, type FileRejectReason, type ModalProps, type MenuItem, type MenuProps, type PickListItem, type PickListProps, type PopoverSide, type RadioGroupProps, type SliderDetent, type SliderProps, type TabItem, type TabsProps, type TextLinkProps } from '@korzun/design/control';
import { PullToRefreshIndicator as PullToRefreshIndicatorFromHooks, useIsStandalone, useOpenKey, useToast as useToastFromHooks } from '@korzun/design/hooks';
import { HandOkEmojiIcon, SpinnerIcon, type IconProps } from '@korzun/design/icon';
import { CheckFilledIcon, HomeFilledIcon } from '@korzun/design/icon/filled';
import { ArrowUpRightIcon, CopyIcon, DownloadIcon, EyeIcon, EyeOffIcon, HomeIcon } from '@korzun/design/icon/outline';
import { ThemeProvider, type SpaceValue, type Theme, type ThemeExtension } from '@korzun/design/theme';
import { useToast } from '@korzun/design/toast';

export const typeProbe: [ButtonProps['radius'], CardProps['size']] = ['card', 'small'];
export const toneProbe: [ChipTone, ChipTone, PopoverSide] = ['warning', 'collection', 'top'];
export const codeProbe: [CodeProps['className']] = ['x'];
export const tableProbe: [TableColumn<{ a: string }>['align'], TableProps<{ a: string }>['minWidth']] = ['end', '40rem'];
export const metaLineProbe: [MetaLineItem, MetaLinePair['label'], typeof MetaLine] = [{ label: 'format', value: 'PDF' }, 'format', MetaLine];
export const timelineProbe: [TimelineItem['tone'], TimelineProps['className'], typeof Timeline] = ['success', 'x', Timeline];
export const stickyBarProbe: [StickyBarProps['ariaLabel'], StickyBarProps['open'], typeof StickyBar] = ['Unsaved changes', true, StickyBar];
export const lightboxProbe: [LightboxProps['alt'], LightboxProps['open'], typeof Lightbox] = ['Cover', false, Lightbox];
export const codeBlockProbe: [CodeBlockProps['copyLabel']] = ['Copy import'];
export const spaceProbe: [SpaceProps['direction'], Gap, typeof Space] = ['vertical', 'none', Space];
export const layoutProbe: [SpaceProps['gap'], SpaceProps['justify'], TextProps['tone'], HeadingProps['level']] = ['none', 'between', 'muted', 2];
export const feedbackProbe: [ModalProps['canDismiss'], ErrorMessageProps['as'], SpinnerProps['size']] = [false, 'div', 'xl'];
export const sliderProbe: [SliderProps['step'], SliderDetent] = [null, { value: 50, label: 'Half' }];
export const choiceProbe: [ChoiceOption['value'], CheckboxGroupProps['direction'], RadioGroupProps['value'], CheckboxProps['indeterminate']] = ['a', 'horizontal', undefined, true];
export const copyFieldProbe: [CopyFieldProps['multiline'], CopyFieldProps['download'], typeof CopyField] = [true, { filename: 'a.txt' }, CopyField];
export const copyFieldListProbe: [CopyFieldListProps['className'], typeof CopyFieldList] = ['x', CopyFieldList];
export const tabsProbe: [TabItem['key'], TabsProps['ariaLabel'], typeof Tabs] = ['a', 'Sections', Tabs];
export const fileDropProbe: [FileDropProps['accept'], FileDropProps['maxSize'], FileRejectReason, string, typeof FileDrop] = ['.pdf', 1024, 'count', defaultRejectionMessage('size', { maxSize: 1024 }), FileDrop];
export const comboboxProbe: [ComboboxProps['emptyText'], ComboboxProps['loading'], typeof Combobox] = ['No results', true, Combobox];
export const unionProbe: [ChipProps['to'], TableProps<unknown>['variant'], Exclude<ComboboxOption<{ id: number }>, string>['data'], ComboboxProps<{ id: number }>['size'], CopyFieldProps['variant'], CopyFieldProps['copyButtonType'], TextLinkProps['onClick']] = ['/x', 'tiles', { id: 1 }, 'sm', 'plain', 'default', () => {}];
export const menuProbe: [MenuItem, MenuProps['surface']] = [{ label: 'Open', to: '/x' }, 'glass'];
export const anchorProbe: [AnchorProps['variant'], AnchorItem['level'], typeof Anchor] = ['minimap', 2, Anchor];
export const pickListProbe: [PickListItem['key'], PickListProps['maxHeight'], typeof PickList] = ['a', '12rem', PickList];
export const textLinkProbe: [TextLinkProps['tone'], typeof TextLink] = ['inherit', TextLink];
export const progressBarProbe: [ProgressBarProps['tone'], ProgressBarProps['label'], typeof ProgressBar] = ['success', 'none', ProgressBar];
export const pixelBackgroundProbe: [PixelBackgroundProps['colors'], PixelBackgroundProps['cellSize'], PixelPaletteOptions['tint'], PixelNoise, typeof PixelBackground] = [pixelPalette({ page: '#F6F6F9', surface: '#FCFCFC' }), 24, '#6D5BD0', (x, y) => Math.sin(x + y), PixelBackground];
export const pullIndicatorProbe: [PullToRefreshIndicatorProps['phase'], PullToRefreshIndicatorProps['label'], typeof PullToRefreshIndicator, typeof PullToRefreshIndicatorFromHooks] = ['armed', 'Syncing', PullToRefreshIndicator, PullToRefreshIndicatorFromHooks];
export const surfaceProbe: [AlertTone, AlertProps['title'], SpaceValue, Theme['space']['sm']] = ['warning', 'Overdue', '1rem', '0.5rem'];
export const tablerProbe: import('react').ComponentType<IconProps>[] = [HomeIcon, ArrowUpRightIcon, HomeFilledIcon, HandOkEmojiIcon, SpinnerIcon];
export const extendProbe: ThemeExtension = { color: { brand: { default: '#000' } } };
export const pageProbe: [PageProps['width'], DocumentTitleProviderProps['appName']] = ['wide', 'Acme'];
export const navProbe: [NavDesktopProps['variant'], NavDesktopProps['mobile'], NavItem['active'], NavIconItem['Icon'], string, typeof NavDesktop] = ['links', 'scroll', 'section', CheckFilledIcon, NAV_DESKTOP_MOBILE_HEIGHT, NavDesktop];
export const probe = [Alert, Code, CodeBlock, Surface, Table, Timeline, StickyBar, Lightbox, ProgressBar, PixelBackground, pixelPalette, PullToRefreshIndicator, useSurfaceRadius, ThemeProvider, Anchor, Button, Checkbox, CheckboxGroup, Combobox, CopyField, CopyFieldList, FileDrop, Menu, Modal, PickList, RadioGroup, Slider, Tabs, TextLink, useModal, Page, DocumentTitleProvider, CheckFilledIcon, CopyIcon, DownloadIcon, EyeIcon, EyeOffIcon, useToast, useToastFromHooks, useIsStandalone, useOpenKey, applyTransparency];
TS

# An app adds a label tone of its own: augment ChipTones, pass labelTone's colours
# through extend, and Chip takes the new tone.
cat >"$tmp/app/augment.ts" <<'TS'
import { Chip, type ChipTone } from '@korzun/design/component';
import { labelTone, type ChipColourway, type ThemeExtension } from '@korzun/design/theme';

declare module '@korzun/design/theme' {
  interface ChipTones {
    podcast: ChipColourway;
  }
}

const podcast = labelTone(190);
export const extend: { light: ThemeExtension; dark: ThemeExtension } = {
  light: { color: { chip: { podcast: podcast.light } } },
  dark: { color: { chip: { podcast: podcast.dark } } },
};
export const augmentProbe: [ChipTone, typeof Chip] = ['podcast', Chip];
// @ts-expect-error a tone nobody added is still rejected
export const unknownTone: ChipTone = 'nope';
TS

cd "$tmp/app"
npm install --silent --no-audit --no-fund
npx --no-install tsc --noEmit --moduleResolution bundler --module esnext --target es2022 --jsx react-jsx --strict --skipLibCheck index.ts augment.ts

for p in "" /theme /control /component /icon /icon/outline /icon/filled /toast /hooks; do
  node --input-type=module -e "await import('@korzun/design$p')" ||
    { echo "smoke: Node could not import @korzun/design$p"; exit 1; }
done

for p in react react-jss; do
  n=$(npm ls "$p" --all --json | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{const seen=new Set();const walk=o=>{for(const [k,v] of Object.entries(o.dependencies??{})){if(k===process.argv[1]&&v.version)seen.add(v.version);walk(v);}};walk(JSON.parse(d));console.log(seen.size);})' "$p")
  [ "$n" = 1 ] || { echo "smoke: expected one version of $p, found $n"; exit 1; }
done

echo "smoke: ok"
