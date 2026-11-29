import cx from 'classnames';
import { useId, useState, type Ref } from 'react';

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
  className,
  ref,
}: CopyFieldProps) => {
  const styles = useStyle();
  const depth = useSurfaceDepth() ?? 0;
  const labelId = useId();
  const [revealed, setRevealed] = useState(false);
  const hidden = secret && !revealed;

  const box = cx(
    styles.value,
    styles[`depth${depthClass(depth)}`],
    depth === 0 && styles.pageEdge,
    multiline && !hidden && styles.multiline
  );
  const shown = hidden ? (
    <span role="img" aria-label="Hidden value">
      {MASK}
    </span>
  ) : (
    value
  );

  return (
    <Space
      // Space types its ref as HTMLElement for every `as`; this root is always a <div>.
      ref={ref as Ref<HTMLElement>}
      direction="vertical"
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
      {multiline && !hidden ? (
        <pre className={box}>{shown}</pre>
      ) : (
        <div className={box}>{shown}</div>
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
        <CopyCodeButton text={value} label={copyLabel} icon={CopyIcon} />
      </Space>
    </Space>
  );
};
