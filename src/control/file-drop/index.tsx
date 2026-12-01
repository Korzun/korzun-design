import cx from 'classnames';
import {
  type ChangeEvent,
  type ComponentType,
  type DragEvent,
  type ReactNode,
  type Ref,
  useId,
  useEffect,
  useRef,
  useState,
} from 'react';

import { ErrorMessage } from '../../component/error-message/index.js';
import { Space } from '../../component/space/index.js';
import { useDepthClassKey } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import type { IconProps } from '../../icon/index.js';
import { Button, type ButtonTypeValue } from '../button/index.js';
import { useStyle } from './style.js';

/** Why a file was refused: `'type'` (not in `accept`), `'size'` (over `maxSize`) or `'count'` (more files than allowed). */
export type FileRejectReason = 'type' | 'size' | 'count';

export type FileDropProps = {
  /** Receives the files that passed `accept`, `maxSize` and `multiple`, from a drop or the picker. Not called when none passed. With a mixed drop, only the valid files arrive here. */
  onFiles: (files: File[]) => void;
  /** Which files are allowed, as the native `accept` attribute: comma-separated extensions (`.epub`, matched case-insensitively), MIME types (`application/pdf`) and wildcards (`image/*`). The browser only filters the picker with it, so `FileDrop` checks dropped and picked files itself. Unset, any file passes. */
  accept?: string;
  /** Allows several files at once. Without it, a drop or pick of two or more files is rejected whole with reason `'count'`, unless `takeFirst` is set. */
  multiple?: boolean;
  /** Without `multiple`, a drop or pick of several files keeps the first one that passes `accept` and `maxSize` instead of rejecting them all: the invalid files are rejected with their own reason and the other valid ones with `'count'`. Ignored with `multiple`. */
  takeFirst?: boolean;
  /** Fades the zone and blocks the picker and drops. It stays `aria-disabled` and leaves the tab order (`tabIndex` `-1`), so a focused zone keeps focus. */
  disabled?: boolean;
  /** The largest allowed file, in bytes. A larger file is rejected with reason `'size'`. */
  maxSize?: number;
  /** Receives the files that were refused, with why: `'type'` (not in `accept`), `'size'` (over `maxSize`) or `'count'` (several files without `multiple`, or the extra valid ones with `takeFirst`). A mixed drop calls it once per reason, `'type'` before `'size'` before `'count'`. Unset, rejected files are dropped silently. */
  onReject?: (files: File[], reason: FileRejectReason) => void;
  /** Shows the last rejection as an `ErrorMessage` under the zone, linked to it with `aria-describedby`, until the next accepted file. With several reasons in one drop it shows the first. Leave it off when you render your own message from `onReject`. */
  showRejections?: boolean;
  /** The text `showRejections` shows for each reason. A reason left out gets the `defaultRejectionMessage` text; see [Rejection messages](#rejection-messages). */
  rejectionMessages?: Partial<Record<FileRejectReason, string>>;
  /** `'zone'` draws the dashed drop zone; `'button'` draws a `Button` that opens the picker and still accepts drops, ringed while a drag is over it. See [Button variant](#button-variant). */
  variant?: 'zone' | 'button';
  /** The `Button` type of the `'button'` variant. Ignored by the zone. */
  buttonType?: ButtonTypeValue;
  /** Icon component shown before the label in the `'button'` variant (`prefix={UploadIcon}`), not an element. Ignored by the zone. */
  prefix?: ComponentType<IconProps>;
  /** The zone's accessible name and its main line of text, e.g. "Drop books here or click to browse". In the `'button'` variant, the button's label. */
  label: ReactNode;
  /** A secondary line under the label, read as the zone's description: the accepted types or the size limit. Ignored in the `'button'` variant. */
  hint?: ReactNode;
  /** Extra content under the hint, such as a preview of the chosen file. It sits inside the button, so keep it non-interactive. Ignored in the `'button'` variant. */
  children?: ReactNode;
  /** Extra class on the root (the zone, or the element around the `'button'` variant's Button), added last. */
  className?: string;
  /** Ref to the zone's root button. Not attached in the `'button'` variant. */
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

// Up to one decimal, without a trailing `.0`: 20 MB, 1.5 MB, 512 KB.
const formatSize = (bytes: number): string => {
  const one = (n: number) => String(Math.round(n * 10) / 10);
  if (bytes >= 1024 * 1024) return `${one(bytes / (1024 * 1024))} MB`;
  if (bytes >= 1024) return `${one(bytes / 1024)} KB`;
  return `${bytes} bytes`;
};

// "a", "a or b", "a, b or c".
const listOf = (items: string[]): string =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} or ${items.at(-1)}`;

/**
 * The English message for a rejection, built from the same `accept` and
 * `maxSize` the `FileDrop` takes: "Only .epub files can be added.", "Files
 * must be 20 MB or smaller.", "Choose one file at a time.". `showRejections`
 * shows it; call it yourself when you render your own message from `onReject`.
 */
export const defaultRejectionMessage = (
  reason: FileRejectReason,
  { accept, maxSize }: { accept?: string; maxSize?: number }
): string => {
  if (reason === 'count') return 'Choose one file at a time.';
  if (reason === 'size') {
    return maxSize === undefined
      ? 'This file is too large.'
      : `Files must be ${formatSize(maxSize)} or smaller.`;
  }
  // Extensions and MIME types as given; a wildcard by its family (`image/*` is "image").
  const kinds = [
    ...new Set(
      (accept ?? '')
        .split(',')
        .map((token) => token.trim())
        .filter(Boolean)
        .map((token) => (token.endsWith('/*') ? token.slice(0, -2) : token))
    ),
  ];
  return kinds.length === 0
    ? "This file type can't be added."
    : `Only ${listOf(kinds)} files can be added.`;
};

const carriesFiles = (event: DragEvent) => {
  const types = event.dataTransfer?.types;
  return !types || Array.from(types).includes('Files');
};

/**
 * A dashed drop zone that is also a button: drop files on it or press it to
 * open the file picker. Files are checked against `accept`, `maxSize` and
 * `multiple` before `onFiles` hears of them. `variant="button"` draws a
 * `Button` instead, with the same checks.
 */
export const FileDrop = ({
  onFiles,
  accept,
  multiple = false,
  takeFirst = false,
  disabled = false,
  maxSize,
  onReject,
  showRejections = false,
  rejectionMessages,
  variant = 'zone',
  buttonType = 'default',
  prefix,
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
  // The button variant's Button takes no aria-describedby, so it is set on its root here.
  const trigger = useRef<HTMLElement>(null);
  // dragenter and dragleave also fire for every child the pointer crosses, so
  // count them: the drag is over the zone while more entered than left.
  const depth = useRef(0);
  // Whether a drag is being counted: set by its first enter, cleared wherever the count
  // returns to none. A ref, not `over`, which a render has not caught up with mid-batch.
  const counting = useRef(false);
  const [over, setOver] = useState(false);
  const dragging = over && !disabled;
  // The reason `showRejections` shows, until an accepted file clears it.
  const [rejected, setRejected] = useState<FileRejectReason | null>(null);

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
    const reasons: FileRejectReason[] = [];
    const reject = (files: File[], reason: FileRejectReason) => {
      if (files.length === 0) return;
      reasons.push(reason);
      onReject?.(files, reason);
    };
    const several = !multiple && list.length > 1;
    let accepted: File[] = [];
    if (several && !takeFirst) {
      reject(list, 'count');
    } else {
      const typed = list.filter((f) => matches(f, accept));
      const sized = typed.filter((f) => maxSize === undefined || f.size <= maxSize);
      reject(
        list.filter((f) => !typed.includes(f)),
        'type'
      );
      reject(
        typed.filter((f) => !sized.includes(f)),
        'size'
      );
      // takeFirst: the first valid file goes through, the other valid ones are extra.
      accepted = several ? sized.slice(0, 1) : sized;
      reject(sized.slice(accepted.length), 'count');
    }
    if (showRejections) {
      if (reasons.length > 0) setRejected(reasons[0]);
      else if (accepted.length > 0) setRejected(null);
    }
    if (accepted.length > 0) onFiles(accepted);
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
  const openPicker = () => {
    if (!disabled) input.current?.click();
  };

  const isButton = variant === 'button';
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const message =
    showRejections && rejected
      ? (rejectionMessages?.[rejected] ?? defaultRejectionMessage(rejected, { accept, maxSize }))
      : null;
  const describedBy =
    [!isButton && hint ? hintId : null, message ? errorId : null].filter(Boolean).join(' ') ||
    undefined;

  useEffect(() => {
    const el = trigger.current;
    if (!isButton || !el) return;
    if (describedBy) el.setAttribute('aria-describedby', describedBy);
    else el.removeAttribute('aria-describedby');
  }, [describedBy, isButton]);

  const dragHandlers = { onDragEnter, onDragOver, onDragLeave, onDrop };
  const error = (
    <ErrorMessage id={errorId} className={style.message}>
      {message}
    </ErrorMessage>
  );
  return (
    <>
      {isButton ? (
        // The message sits inside, under the Button, so a row of these keeps each under its own.
        <div
          className={cx(style.buttonWrap, dragging && style.buttonDragging, className)}
          data-dragging={dragging || undefined}
          {...dragHandlers}
        >
          <Button
            ref={trigger}
            type={buttonType}
            prefix={prefix}
            disabled={disabled}
            onClick={openPicker}
          >
            {label}
          </Button>
          {error}
        </div>
      ) : (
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
          aria-describedby={describedBy}
          aria-disabled={disabled || undefined}
          tabIndex={disabled ? -1 : undefined}
          data-dragging={dragging || undefined}
          onClick={openPicker}
          {...dragHandlers}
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
      )}
      {!isButton && error}
      <input
        ref={input}
        type="file"
        hidden
        tabIndex={-1}
        aria-hidden="true"
        data-testid="file-drop-input"
        accept={accept}
        multiple={multiple}
        onChange={onPick}
      />
    </>
  );
};
