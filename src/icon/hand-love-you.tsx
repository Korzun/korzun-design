import { EmojiIcon } from './emoji.js';
import { IconProps } from './props.js';

// Love-you gesture 🤟 (U+1F91F), ASL "I love you", as a currentColor silhouette; rating 5, Love.
export const HandLoveYouEmojiIcon = (props: IconProps) => (
  <EmojiIcon glyph={'\u{1F91F}'} {...props} />
);
