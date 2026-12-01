import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `max-content minmax(0, 1fr) auto`: the label, value and actions columns every
//   inline CopyField joins through subgrid; `0` lets the value shrink;
// - `subgrid`: the feature the `@supports not` fallback tests for;
// - `flex`, `column`: the fallback stack, where each field is its own row.
export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    display: 'grid',
    gridTemplateColumns: 'max-content minmax(0, 1fr) auto',
    columnGap: theme.space.md,
    rowGap: theme.space.md,
    '@supports not (grid-template-columns: subgrid)': {
      display: 'flex',
      flexDirection: 'column',
    },
  },
}));
