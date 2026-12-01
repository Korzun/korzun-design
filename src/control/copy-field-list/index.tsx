import cx from 'classnames';
import type { ReactNode, Ref } from 'react';

import { CopyFieldListContext } from '../copy-field/list-context.js';
import { useStyle } from './style.js';

const IN_LIST = { inList: true };

export type CopyFieldListProps = {
  /** The `CopyField`s to align. Inline fields share three columns (label, value, actions); a stacked field spans all of them. */
  children: ReactNode;
  /** Extra class on the root, merged after the component's own. */
  className?: string;
  /** Ref to the root `<div>`. */
  ref?: Ref<HTMLDivElement>;
};

/**
 * A list of `CopyField`s whose inline rows share columns, so the labels, values
 * and Copy buttons line up down the list. A field with no label keeps an empty
 * label cell. Without subgrid support the fields stack as ordinary rows.
 */
export const CopyFieldList = ({ children, className, ref }: CopyFieldListProps) => {
  const styles = useStyle();
  return (
    <CopyFieldListContext value={IN_LIST}>
      <div ref={ref} className={cx(styles.root, className)}>
        {children}
      </div>
    </CopyFieldListContext>
  );
};
