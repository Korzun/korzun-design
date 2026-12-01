import cx from 'classnames';
import { useId, useState, type ReactNode, type Ref } from 'react';

import { Space } from '../../component/space/index.js';
import { depthClass, useSurfaceDepth } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import { CopyIcon, DownloadIcon, EyeIcon, EyeOffIcon } from '../../icon/index.js';
import { CopyCodeButton } from '../../shared/copy-button.js';
import { Button } from '../button/index.js';
import { useStyle } from './style.js';

export type CopyFieldProps = {
  /** The text shown, copied and downloaded. */
  value: string;
  /** Visible label above the value. It names the field's group for assistive tech; without one there is no group. */
  label?: string;
  /** Shows a fixed row of dots instead of the value until the Show button is pressed. Copy and Download use the real value either way. */
  secret?: boolean;
  /** Adds a Download button that saves `value` as a file named `filename`, of MIME `type` (plain text unless set). */
  download?: { filename: string; type?: string };
  /** Keeps the line breaks of `value` in a `pre`, wrapping lines that are too long. */
  multiline?: boolean;
  /** The Copy button's accessible name while idle; its visible text stays "Copy". */
  copyLabel?: string;
  /** `'stacked'` (default) puts the label above the value and the actions below it; `'inline'` is one row: label, value on one line with an ellipsis, then the actions, which wrap under the value on a phone. `multiline` is ignored inline. */
  layout?: 'stacked' | 'inline';
  /** Inline only: which end of a long value is clipped. `'start'` keeps the end visible (a URL's path) and draws the ellipsis on the left. */
  truncate?: 'end' | 'start';
  /** Called once after Copy has written to the clipboard, not when it fails. It fires even if the field unmounted while the write was pending, so a countdown or toast started from it can still end. */
  onCopy?: () => void;
  /** Draws the shown value, such as digits and symbols in different colours. Copy and Download still use `value`. Not called while a `secret` is hidden. */
  renderValue?: (value: string) => ReactNode;
  /** Extra class on the root, merged after the component's own. */
  className?: string;
  /** Ref to the root `<div>`. */
  ref?: Ref<HTMLDivElement>;
};

const REVOKE_DELAY_MS = 1000;
const MASK = '••••••••••••';

/** Saves `text` as a file through a temporary anchor on a blob URL. */
const saveFile = (text: string, filename: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.hidden = true;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Safari and some Firefox versions cancel the download when the URL is revoked
  // while it is starting; a second is long enough for the browser to take it.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
};

/**
 * A value in a mono box with Copy beside optional Show and Download actions:
 * an API key, a token or a list of recovery codes.
 */
export const CopyField = ({
  value,
  label,
  secret = false,
  download,
  multiline = false,
  copyLabel = 'Copy',
  layout = 'stacked',
  truncate = 'end',
  onCopy,
  renderValue,
  className,
  ref,
}: CopyFieldProps) => {
  const styles = useStyle();
  const depth = useSurfaceDepth() ?? 0;
  const labelId = useId();
  const [revealed, setRevealed] = useState(false);
  const hidden = secret && !revealed;
  const inline = layout === 'inline';
  const multi = multiline && !inline && !hidden;

  const box = cx(
    styles.value,
    styles[`depth${depthClass(depth)}`],
    depth === 0 && styles.pageEdge,
    multi && styles.multiline,
    inline && styles.inlineValue,
    inline && truncate === 'start' && !hidden && styles.truncateStart
  );
  const shown = hidden ? (
    <span role="img" aria-label="Hidden value">
      {MASK}
    </span>
  ) : (
    <>{renderValue ? renderValue(value) : value}</>
  );
  const content = inline && truncate === 'start' && !hidden ? <bdi dir="ltr">{shown}</bdi> : shown;
  const title = inline && !hidden ? value : undefined;

  return (
    <Space
      // Space types its ref as HTMLElement for every `as`; this root is always a <div>.
      ref={ref as Ref<HTMLElement>}
      direction={inline ? 'horizontal' : 'vertical'}
      wrap={inline}
      gap="sm"
      role={label ? 'group' : undefined}
      aria-labelledby={label ? labelId : undefined}
      className={cx(styles.root, className)}
    >
      {label && (
        <Text as="span" id={labelId} weight="semibold">
          {label}
        </Text>
      )}
      {multi ? (
        <pre className={box}>{content}</pre>
      ) : (
        <div className={box} title={title}>
          {content}
        </div>
      )}
      <Space wrap gap="sm">
        {secret && (
          <Button
            type="text"
            prefix={revealed ? EyeOffIcon : EyeIcon}
            className={styles.action}
            onClick={() => setRevealed((on) => !on)}
          >
            {revealed ? 'Hide' : 'Show'}
          </Button>
        )}
        {download && (
          <Button
            type="text"
            prefix={DownloadIcon}
            className={styles.action}
            onClick={() => saveFile(value, download.filename, download.type ?? 'text/plain')}
          >
            Download
          </Button>
        )}
        <CopyCodeButton text={value} label={copyLabel} icon={CopyIcon} onCopy={onCopy} />
      </Space>
    </Space>
  );
};
