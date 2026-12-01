// The part of a native <button>'s UA chrome that Button and TextLink's action
// mode both drop: its ButtonFace background and its platform appearance. Border,
// padding and font differ per component, so each sets its own. Internal: not
// exported from a barrel.
export const nativeButtonReset = {
  backgroundColor: 'transparent',
  appearance: 'none',
  '-webkit-appearance': 'none',
} as const;
