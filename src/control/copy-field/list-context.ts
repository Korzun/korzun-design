// Internal, not exported from any barrel. `CopyFieldList` provides it so a
// field inside the list joins the list's grid.
import { createContext } from 'react';

export const CopyFieldListContext = createContext<{ inList: boolean }>({
  inList: false,
});
