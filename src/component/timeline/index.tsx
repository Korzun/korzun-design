import cx from 'classnames';
import type { ComponentType, ReactNode, Ref } from 'react';

import type { IconProps } from '../../icon/props.js';
import type { ChipTone } from '../chip/index.js';
import { Space } from '../space/index.js';
import { Text } from '../text/index.js';
import { useStyle } from './style.js';

export type TimelineItem = {
  /** Identifies the item across renders; unique in the list. */
  key: string;
  /** The item's first line, in semibold weight. May hold a link. */
  title: ReactNode;
  /** A smaller line under the title, such as a time or an author. May hold a link. */
  meta?: ReactNode;
  /** Longer text under the meta. May hold links. */
  description?: ReactNode;
  /** An icon component (not an element) drawn in place of the dot. It is decorative: hidden from screen readers. */
  icon?: ComponentType<IconProps>;
  /** Colour of the dot or icon, from the theme's `color.chip` text colours. Unset is `neutral`. */
  tone?: ChipTone;
};

export type TimelineProps = {
  /** The entries, in the order shown, usually newest first. A line joins each node to the next; the last has none. */
  items: TimelineItem[];
  /** On the list element, added last. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Ref to the `<ol>` element. */
  ref?: Ref<HTMLOListElement>;
};

/**
 * A vertical list of events: a coloured dot or icon per entry, joined by a line,
 * with a title, optional meta line and description beside it. It only displays;
 * content passed in may hold links.
 */
export const Timeline = ({ items, className, ref }: TimelineProps) => {
  const styles = useStyle();
  return (
    <Space
      as="ol"
      // Space types its ref as HTMLElement for every `as`; this root is always an <ol>.
      ref={ref as Ref<HTMLElement>}
      direction="vertical"
      gap="none"
      align="stretch"
      className={cx(styles.root, className)}
    >
      {items.map(({ key, title, meta, description, icon: Icon, tone = 'neutral' }, i) => {
        const last = i === items.length - 1;
        return (
          <Space
            as="li"
            key={key}
            gap="md"
            align="stretch"
            className={cx(styles.item, Icon && styles.iconItem)}
          >
            <span className={styles.rail} aria-hidden="true">
              <Space
                as="span"
                justify="center"
                align="center"
                className={cx(styles.node, styles[`tone-${tone}`])}
                data-testid="timeline-node"
              >
                {Icon ? (
                  <Icon className={styles.icon} aria-hidden="true" />
                ) : (
                  <span className={styles.dot} />
                )}
              </Space>
              {!last && <span className={styles.connector} data-testid="timeline-connector" />}
            </span>
            <Space
              direction="vertical"
              gap="xxs"
              className={cx(styles.content, last && styles.last)}
            >
              <Text as="div" weight="semibold">
                {title}
              </Text>
              {meta !== undefined && (
                <Text as="div" size="sm" tone="secondary">
                  {meta}
                </Text>
              )}
              {description !== undefined && (
                <Text as="div" size="sm" tone="secondary">
                  {description}
                </Text>
              )}
            </Space>
          </Space>
        );
      })}
    </Space>
  );
};
