import { createUseStyles, type Theme } from '../../theme/index.js';

// Literals, each with its reason:
// - `minmax(0, max-content) minmax(0, 1fr) max-content`: the label, value and
//   actions columns every inline CopyField joins through subgrid. Free space
//   fills the label up to its max-content before the value gets any, so under
//   pressure the value shrinks first, then the label (to an ellipsis); `0` lets
//   both shrink, and the actions column always holds its buttons;
// - `subgrid`: the feature the `@supports not` fallback tests for;
// - `flex`, `column`: the fallback stack, where each field is its own row.
export const useStyle = createUseStyles((theme: Theme) => ({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, max-content) minmax(0, 1fr) max-content',
    columnGap: theme.space.md,
    rowGap: theme.space.md,
    '@supports not (grid-template-columns: subgrid)': {
      display: 'flex',
      flexDirection: 'column',
    },
  },
}));
