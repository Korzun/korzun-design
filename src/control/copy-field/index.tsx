import cx from 'classnames';
import { useContext, useId, useState, type ComponentType, type ReactNode, type Ref } from 'react';

import { Space } from '../../component/space/index.js';
import { depthClass, useSurfaceDepth } from '../../component/surface/index.js';
import { Text } from '../../component/text/index.js';
import { type IconProps } from '../../icon/index.js';
import { CopyIcon, DownloadIcon, EyeIcon, EyeOffIcon } from '../../icon/outline/index.js';
import { CopyCodeButton } from '../../shared/copy-button.js';
import { PREFIX_SIZE } from '../../shared/field-style.js';
import { Button } from '../button/index.js';
import { CopyFieldListContext } from './list-context.js';
import { useStyle } from './style.js';

export type CopyFieldProps = {
  /** The text shown, copied and downloaded. */
  value: string;
  /** Visible label above the value (before it, inline). It names the field's group for assistive tech; without one there is no group. Inline, a label that does not fit ends in an ellipsis once the value has shrunk, with the full text in its `title`. */
  label?: string;
  /** Shows a fixed row of dots instead of the value until the Show button is pressed. Copy and Download use the real value either way. */
  secret?: boolean;
  /**
   * With `secret`: whether the value is shown, set by the app. Set it and the field draws no
   * Show button of its own, so the app shows and hides the value from elsewhere (a Reveal
   * action in a `Card` header). While it is `false` the value is dots, has no hover `title` and
   * is not in the page, and Copy and Download still use the real value. Unset, the Show button
   * toggles it. Ignored without `secret`.
   */
  revealed?: boolean;
  /** Adds a Download button that saves `value` as a file named `filename`, of MIME `type` (plain text unless set). */
  download?: { filename: string; type?: string };
  /** Keeps the line breaks of `value` in a `pre`, wrapping lines that are too long. */
  multiline?: boolean;
  /** The Copy button's accessible name while idle; its visible text stays "Copy". */
  copyLabel?: string;
  /** `'stacked'` (default) puts the label above the value and the actions below it; `'inline'` is one quiet row: a small label, the value on one line with an ellipsis, then the actions. The row never wraps, on a phone too: the value shrinks first, then the label, each with an ellipsis. `multiline` is ignored inline. */
  layout?: 'stacked' | 'inline';
  /** `'box'` draws the value in a filled box; `'plain'` draws it as mono text with no box and no padding. Unset, inline is `'plain'` and stacked is `'box'`. */
  variant?: 'box' | 'plain';
  /** The Button type of Copy, Show and Download: `'default'` is a bordered Button, and Copy then shows no icon while idle; `'text'` is a borderless Button, and Copy keeps its icon. Unset, inline is `'default'` and stacked is `'text'`, because a second outline under a box is noise. */
  copyButtonType?: 'text' | 'default';
  /** A decorative icon before the value (`prefix={KeyIcon}`), an icon component, not an element. It sits left of the value box in the stacked layout, where the box still fills the row, and before the value inline. It is `text.faint`, the size of `TextInput`'s prefix, and hidden from screen readers, so name the field with `label`. */
  prefix?: ComponentType<IconProps>;
  /** Inline only: which end of a long value is clipped. `'start'` keeps the end visible (a URL's path) and draws the ellipsis on the left. */
  truncate?: 'end' | 'start';
  /** Called once after Copy has written to the clipboard, not when it fails. It fires even if the field unmounted while the write was pending, so a countdown or toast started from it can still end. */
  onCopy?: () => void;
  /** Draws the shown value, such as digits and symbols in different colours. Copy and Download still use `value`. Not called while a `secret` is hidden. Not a way to hide a value: inline, the hover `title` is still `value`; use `secret`. */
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
 * A value in mono type with Copy beside optional Show and Download actions:
 * an API key, a token, a list of recovery codes or a settings row's URL.
 */
export const CopyField = ({
  value,
  label,
  secret = false,
  revealed: revealedProp,
  download,
  multiline = false,
  copyLabel = 'Copy',
  layout = 'stacked',
  variant,
  copyButtonType,
  prefix: Prefix,
  truncate = 'end',
  onCopy,
  renderValue,
  className,
  ref,
}: CopyFieldProps) => {
  const styles = useStyle();
  const depth = useSurfaceDepth() ?? 0;
  const labelId = useId();
  const [revealedState, setRevealed] = useState(false);
  // Controlled when the app passes `revealed`; the app then owns the Show control too.
  const controlled = revealedProp !== undefined;
  const revealed = controlled ? revealedProp : revealedState;
  const hidden = secret && !revealed;
  const inline = layout === 'inline';
  const multi = multiline && !inline && !hidden;
  const { inList } = useContext(CopyFieldListContext);
  const boxed = (variant ?? (inline ? 'plain' : 'box')) === 'box';
  const buttonType = copyButtonType ?? (inline ? 'default' : 'text');

  const box = cx(
    styles.value,
    boxed && styles.box,
    boxed && styles[`depth${depthClass(depth)}`],
    boxed && depth === 0 && styles.pageEdge,
    multi && styles.multiline,
    inline && styles.inlineValue,
    inline && inList && !Prefix && styles.listValue,
    inline && truncate === 'start' && !hidden && styles.truncateStart,
    !inline && Prefix && styles.stackedPrefixValue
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
  const field = multi ? (
    <pre className={box}>{content}</pre>
  ) : (
    <div className={box} title={title}>
      {content}
    </div>
  );

  return (
    <Space
      // Space types its ref as HTMLElement for every `as`; this root is always a <div>.
      ref={ref as Ref<HTMLElement>}
      direction={inline ? 'horizontal' : 'vertical'}
      wrap={false}
      gap="sm"
      role={label ? 'group' : undefined}
      aria-labelledby={label ? labelId : undefined}
      className={cx(
        styles.root,
        inline && styles.inlineRoot,
        inList && styles.inList,
        inList && inline && styles.inListInline,
        className
      )}
    >
      {!label && inline && inList && <span aria-hidden="true" className={styles.listLabel} />}
      {label &&
        (inline ? (
          <Text
            as="span"
            id={labelId}
            size="sm"
            tone="secondary"
            weight="medium"
            // A tight row ellipsises the label; the title holds the full text.
            title={label}
            className={cx(styles.inlineLabel, inList && styles.listLabel)}
          >
            {label}
          </Text>
        ) : (
          <Text as="span" id={labelId} weight="semibold">
            {label}
          </Text>
        ))}
      {Prefix ? (
        <div
          className={cx(
            styles.valueRow,
            inline && styles.inlineValueRow,
            inline && inList && styles.listValue
          )}
        >
          <span className={styles.prefix} aria-hidden="true">
            <Prefix height={PREFIX_SIZE} width={PREFIX_SIZE} strokeWidth={2} />
          </span>
          {field}
        </div>
      ) : (
        field
      )}
      <Space
        wrap={!inline}
        shrink={!inline}
        gap="sm"
        className={cx(inline && inList && styles.listActions)}
      >
        {secret && !controlled && (
          <Button
            type={buttonType}
            prefix={revealed ? EyeOffIcon : EyeIcon}
            className={styles.action}
            onClick={() => setRevealed((on) => !on)}
          >
            {revealed ? 'Hide' : 'Show'}
          </Button>
        )}
        {download && (
          <Button
            type={buttonType}
            prefix={DownloadIcon}
            className={styles.action}
            onClick={() => saveFile(value, download.filename, download.type ?? 'text/plain')}
          >
            Download
          </Button>
        )}
        <CopyCodeButton
          text={value}
          label={copyLabel}
          icon={CopyIcon}
          type={buttonType}
          onCopy={onCopy}
        />
      </Space>
    </Space>
  );
};
