import cx from 'classnames';
import {
  type ChangeEvent,
  type DragEvent,
  type ReactNode,
  type Ref,
  useId,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Space } from '../../component/space/index.js';
import { useDepthClassKey } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import { useStyle } from './style.js';

export type FileDropProps = {
  /** Receives the files that passed `accept`, `maxSize` and `multiple`, from a drop or the picker. Not called when none passed. With a mixed drop, only the valid files arrive here. */
  onFiles: (files: File[]) => void;
  /** Which files are allowed, as the native `accept` attribute: comma-separated extensions (`.epub`, matched case-insensitively), MIME types (`application/pdf`) and wildcards (`image/*`). The browser only filters the picker with it, so `FileDrop` checks dropped and picked files itself. Unset, any file passes. */
  accept?: string;
  /** Allows several files at once. Without it, a drop or pick of two or more files is rejected whole with reason `'count'`. */
  multiple?: boolean;
  /** Fades the zone and blocks the picker and drops. It stays `aria-disabled` and leaves the tab order (`tabIndex` `-1`), so a focused zone keeps focus. */
  disabled?: boolean;
  /** The largest allowed file, in bytes. A larger file is rejected with reason `'size'`. */
  maxSize?: number;
  /** Receives the files that were refused, with why: `'type'` (not in `accept`), `'size'` (over `maxSize`) or `'count'` (several files without `multiple`). A mixed drop calls it once per reason, `'type'` before `'size'`. Unset, rejected files are dropped silently. */
  onReject?: (files: File[], reason: 'type' | 'size' | 'count') => void;
  /** The zone's accessible name and its main line of text, e.g. "Drop books here or click to browse". */
  label: ReactNode;
  /** A secondary line under the label, read as the zone's description: the accepted types or the size limit. */
  hint?: ReactNode;
  /** Extra content under the hint, such as a preview of the chosen file. It sits inside the button, so keep it non-interactive. */
  children?: ReactNode;
  /** Extra class on the root, added last. */
  className?: string;
  /** Ref to the root button. */
  ref?: Ref<HTMLButtonElement>;
};

const matches = (file: File, accept: string | undefined): boolean => {
  const tokens = (accept ?? '')
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
};

const carriesFiles = (event: DragEvent) => {
  const types = event.dataTransfer?.types;
  return !types || Array.from(types).includes('Files');
};

/**
 * A dashed drop zone that is also a button: drop files on it or press it to
 * open the file picker. Files are checked against `accept`, `maxSize` and
 * `multiple` before `onFiles` hears of them.
 */
export const FileDrop = ({
  onFiles,
  accept,
  multiple = false,
  disabled = false,
  maxSize,
  onReject,
  label,
  hint,
  children,
  className,
  ref,
}: FileDropProps) => {
  const style = useStyle();
  const depthKey = useDepthClassKey();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  // dragenter and dragleave also fire for every child the pointer crosses, so
  // count them: the drag is over the zone while more entered than left.
  const depth = useRef(0);
  // Whether a drag is being counted: set by its first enter, cleared wherever the count
  // returns to none. A ref, not `over`, which a render has not caught up with mid-batch.
  const counting = useRef(false);
  const [over, setOver] = useState(false);
  const dragging = over && !disabled;

  // Toggling `disabled` mid-drag drops the events the count depends on, so start
  // again from none either way: the highlight is cleared here, while rendering (a
  // prop-change adjustment), and the count in an effect (no state set there).
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (wasDisabled !== disabled) {
    setWasDisabled(disabled);
    setOver(false);
  }
  useEffect(() => {
    depth.current = 0;
    counting.current = false;
  }, [disabled]);

  // A drag that ends elsewhere (dropped outside, cancelled, or a child that
  // unmounted so its leave never fired) must not leave the zone lit.
  useEffect(() => {
    if (!over) return;
    const reset = () => {
      depth.current = 0;
      counting.current = false;
      setOver(false);
    };
    document.addEventListener('drop', reset);
    document.addEventListener('dragend', reset);
    return () => {
      document.removeEventListener('drop', reset);
      document.removeEventListener('dragend', reset);
    };
  }, [over]);

  const receive = (list: File[]) => {
    if (list.length === 0) return;
    if (!multiple && list.length > 1) {
      onReject?.(list, 'count');
      return;
    }
    const typed = list.filter((f) => matches(f, accept));
    const wrongType = list.filter((f) => !typed.includes(f));
    const sized = typed.filter((f) => maxSize === undefined || f.size <= maxSize);
    const tooBig = typed.filter((f) => !sized.includes(f));
    if (wrongType.length > 0) onReject?.(wrongType, 'type');
    if (tooBig.length > 0) onReject?.(tooBig, 'size');
    if (sized.length > 0) onFiles(sized);
  };

  const onDragEnter = (event: DragEvent) => {
    if (disabled || !carriesFiles(event)) return;
    event.preventDefault();
    // The first enter of a drag starts the count afresh.
    if (!counting.current) {
      counting.current = true;
      depth.current = 0;
    }
    depth.current += 1;
    setOver(true);
  };
  const onDragOver = (event: DragEvent) => {
    if (!carriesFiles(event)) return;
    // Without this the browser refuses the drop. Disabled, it is still
    // cancelled (with a "not allowed" cursor) so the drop cannot fall through
    // to the browser's default of opening the file in the tab.
    event.preventDefault();
    if (disabled && event.dataTransfer) event.dataTransfer.dropEffect = 'none';
  };
  const onDragLeave = (event: DragEvent) => {
    if (disabled || !carriesFiles(event)) return;
    // A leave to a known place outside the zone ends the drag whatever the
    // count says. A null target (Safari sends it on every leave) is counted
    // like any other, so crossing onto a child does not flicker.
    const to = event.relatedTarget;
    if (to instanceof Node && !event.currentTarget.contains(to)) depth.current = 0;
    else depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) {
      counting.current = false;
      setOver(false);
    }
  };
  const onDrop = (event: DragEvent) => {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    if (disabled) return;
    depth.current = 0;
    counting.current = false;
    setOver(false);
    receive(Array.from(event.dataTransfer?.files ?? []));
  };
  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    // So choosing the same file again fires change again.
    event.target.value = '';
    receive(picked);
  };

  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  return (
    <>
      <button
        ref={ref}
        type="button"
        className={cx(
          style.root,
          depthKey && style[depthKey],
          dragging && style.dragging,
          disabled && style.disabled,
          className
        )}
        aria-labelledby={labelId}
        aria-describedby={hint ? hintId : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        data-dragging={dragging || undefined}
        onClick={() => {
          if (!disabled) input.current?.click();
        }}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      >
        <Space as="span" direction="vertical" align="center" gap="xs">
          <Text as="span" id={labelId} tone="primary">
            {label}
          </Text>
          {hint && (
            <Text as="span" id={hintId} size="sm" tone="secondary">
              {hint}
            </Text>
          )}
          {children}
        </Space>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        tabIndex={-1}
        aria-hidden="true"
        accept={accept}
        multiple={multiple}
        onChange={onPick}
      />
    </>
  );
};
