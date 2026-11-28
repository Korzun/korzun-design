import { useEffect, useRef, useState } from 'react';

import { Button } from '../../control/button/index.js';
import { CheckIcon } from '../../icon/index.js';
import { useStyle } from './style.js';

type State = 'idle' | 'done' | 'failed';

const RESET_MS = 2000;

/**
 * The clipboard API needs a secure context, so it is missing on plain HTTP
 * (an app on a LAN address, inside Home Assistant). There, copy through a
 * selected, off-screen textarea and the legacy copy command, then give focus
 * back to whatever had it. Returns whether the command reported success.
 */
const legacyCopy = (text: string): boolean => {
  const previous = document.activeElement as HTMLElement | null;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.setAttribute('aria-hidden', 'true');
  Object.assign(area.style, { position: 'fixed', top: '0', left: '-9999px', opacity: '0' });
  document.body.appendChild(area);
  area.focus();
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    previous?.focus();
  }
};

/** The clipboard API, or the legacy command where that is missing or refuses. */
const writeClipboard = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    if (!legacyCopy(text)) throw error;
  }
};

export type CopyCodeButtonProps = {
  /** The exact text put on the clipboard. */
  text: string;
  /** The idle button's accessible name; it reads "Copy". */
  label: string;
};

/** Copies `text`, shows the result for two seconds and announces it. */
export const CopyCodeButton = ({ text, label }: CopyCodeButtonProps) => {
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
      () => show('done'),
      () => show('failed')
    );
  };

  const message = state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : '';
  return (
    <>
      <Button
        type="text"
        ariaLabel={state === 'idle' ? label : undefined}
        prefix={state === 'done' ? CheckIcon : undefined}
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
