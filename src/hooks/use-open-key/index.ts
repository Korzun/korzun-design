import { useState } from 'react';

/**
 * A counter that starts at 0, or 1 when it mounts open, and goes up by one each time
 * `open` turns true. Use it as
 * the `key` of the component that holds a dialog's state, so every open starts fresh.
 * A hook: call it at the top of a component, not in a condition or callback.
 */
export function useOpenKey(open: boolean): number {
  // Adjusted while rendering, as React documents for state derived from a prop:
  // the key is already new in the render that sees `open` turn true, with no effect
  // and no frame at the old key.
  const [prev, setPrev] = useState(open);
  const [key, setKey] = useState(open ? 1 : 0);
  if (prev !== open) {
    setPrev(open);
    if (open) setKey(key + 1);
  }
  return key;
}
