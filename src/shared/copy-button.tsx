// Internal, not exported from any barrel. Shared by CodeBlock and CopyField.
import { useEffect, useRef, useState, type ComponentType } from 'react';

import { Button } from '../control/button/index.js';
import { CheckFilledIcon } from '../icon/filled/index.js';
import { type IconProps } from '../icon/index.js';
import { writeClipboard } from './clipboard.js';
import { useStyle } from './copy-button-style.js';

type State = 'idle' | 'done' | 'failed';

const RESET_MS = 2000;

export type CopyCodeButtonProps = {
  /** The exact text put on the clipboard. */
  text: string;
  /** The idle button's accessible name; it reads "Copy". */
  label: string;
  /** An icon shown before the idle label; Copied shows a check either way. With `type="default"` the idle button shows no icon. */
  icon?: ComponentType<IconProps>;
  /** The Button type: `'text'` is borderless, `'default'` is bordered and shows no icon while idle. */
  type?: 'text' | 'default';
  /** Called once after the clipboard write succeeds, never after a failure. */
  onCopy?: () => void;
};

/** Copies `text`, shows the result for two seconds and announces it. */
export const CopyCodeButton = ({
  text,
  label,
  icon,
  type = 'text',
  onCopy,
}: CopyCodeButtonProps) => {
  const styles = useStyle();
  const [state, setState] = useState<State>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  const show = (next: State) => {
    // A write that settles after unmount must not set state or start a timer.
    if (!mounted.current) return;
    clearTimeout(timer.current);
    setState(next);
    timer.current = setTimeout(() => setState('idle'), RESET_MS);
  };

  const copy = () => {
    // A missing clipboard, a synchronous throw from writeText and a rejection
    // all try the legacy command, and fail only if that fails too.
    writeClipboard(text).then(
      () => {
        show('done');
        onCopy?.();
      },
      () => show('failed')
    );
  };

  const message = state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : '';
  return (
    <>
      <Button
        type={type}
        ariaLabel={state === 'idle' ? label : undefined}
        prefix={
          state === 'done'
            ? CheckFilledIcon
            : state === 'idle' && type === 'text'
              ? icon
              : undefined
        }
        className={styles.copy}
        onClick={copy}
      >
        {state === 'idle' ? 'Copy' : message}
      </Button>
      <span role="status" className={styles.status}>
        {message}
      </span>
    </>
  );
};
