import { createUseStyles, type Theme } from '../../theme/index.js';
import { gapRules } from './gap.js';
import { pageColumnGap } from './page-column-context.js';

export const useStyle = createUseStyles((theme: Theme) => ({
  root: { display: 'flex', minWidth: 0 },
  horizontal: { flexDirection: 'row' },
  vertical: { flexDirection: 'column' },
  list: { margin: 0, padding: 0, listStyle: 'none' },
  grow: { flex: '1 1 auto' },
  noShrink: { flexShrink: 0 },
  wrap: { flexWrap: 'wrap' },
  'align-start': { alignItems: 'flex-start' },
  'align-center': { alignItems: 'center' },
  'align-end': { alignItems: 'flex-end' },
  'align-baseline': { alignItems: 'baseline' },
  'align-stretch': { alignItems: 'stretch' },
  'justify-start': { justifyContent: 'flex-start' },
  'justify-center': { justifyContent: 'center' },
  'justify-end': { justifyContent: 'flex-end' },
  'justify-between': { justifyContent: 'space-between' },
  ...gapRules(theme),
  // A form Space directly in a Page, with no gap of its own, keeps the Page's column gap.
  'pageGap-default': { gap: pageColumnGap(theme).default },
  'pageGap-form': { gap: pageColumnGap(theme).form },
}));
