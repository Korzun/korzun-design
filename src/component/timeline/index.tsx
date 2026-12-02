import cx from 'classnames';
import type { ComponentType, ReactNode, Ref } from 'react';

import type { IconProps } from '../../icon/props.js';
import type { ChipTone } from '../chip/index.js';
import { Space } from '../space/index.js';
import { Text } from '../text/index.js';
import { useStyle } from './style.js';

/** An entry that joins the main line from the side, such as a record merged into this one. */
export type TimelineBranch = {
  /** Identifies the branch across renders; unique among its entry's branches. */
  key: string;
  /** The branch's first line, in semibold weight. May hold a link. */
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
  /**
   * Entries that join this one from the side, drawn under its text as a nested list, each joined to the
   * main line by a curve. On the last item the main line runs on to its last branch. See [Branches](#branches).
   */
  branches?: TimelineBranch[];
};

export type TimelineProps = {
  /** The entries, in the order shown, usually newest first. A line joins each node to the next; the last has none. */
  items: TimelineItem[];
  /** On the list element, added last. Override with `'&&'` specificity, never `!important`. */
  className?: string;
  /** Ref to the `<ol>` element. */
  ref?: Ref<HTMLOListElement>;
};

type Styles = ReturnType<typeof useStyle>;

const Node = ({
  styles,
  icon: Icon,
  tone = 'neutral',
}: {
  styles: Styles;
  icon?: ComponentType<IconProps>;
  tone?: ChipTone;
}) => (
  <Space
    as="span"
    justify="center"
    align="center"
    className={cx(styles.node, styles[`tone-${tone}`])}
    data-testid="timeline-node"
  >
    {Icon ? <Icon className={styles.icon} aria-hidden="true" /> : <span className={styles.dot} />}
  </Space>
);

const Body = ({
  title,
  meta,
  description,
  className,
}: Pick<TimelineItem, 'title' | 'meta' | 'description'> & { className?: string }) => (
  <Space direction="vertical" gap="xxs" className={className}>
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
);

/**
 * A vertical list of events: a coloured dot or icon per entry, joined by a line,
 * with a title, optional meta line and description beside it. An entry may carry
 * branches that join the line from the side. It only displays; content passed in
 * may hold links.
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
      {items.map(({ key, title, meta, description, icon, tone, branches = [] }, i) => {
        const last = i === items.length - 1;
        const branched = branches.length > 0;
        return (
          <Space
            as="li"
            key={key}
            direction="vertical"
            gap="none"
            align="stretch"
            className={cx(styles.item, icon && styles.iconItem, last && styles.last)}
          >
            {!last && (
              <span
                className={styles.connector}
                aria-hidden="true"
                data-testid="timeline-connector"
              />
            )}
            <Space gap="md" align="stretch">
              <span className={styles.rail} aria-hidden="true">
                <Node styles={styles} icon={icon} tone={tone} />
                {last && branched && (
                  <span className={styles.stem} data-testid="timeline-connector" />
                )}
              </span>
              <Body
                title={title}
                meta={meta}
                description={description}
                className={styles.content}
              />
            </Space>
            {branched && (
              <Space
                as="ol"
                direction="vertical"
                gap="md"
                align="stretch"
                className={styles.branches}
              >
                {branches.map((branch, b) => (
                  <Space
                    as="li"
                    key={branch.key}
                    gap="md"
                    align="stretch"
                    className={cx(styles.branch, branch.icon && styles.iconItem)}
                  >
                    <span className={styles.rail} aria-hidden="true">
                      <span className={styles.elbow} data-testid="timeline-branch-connector" />
                      {last && b < branches.length - 1 && (
                        <span className={styles.through} data-testid="timeline-connector" />
                      )}
                    </span>
                    <span className={styles.rail} aria-hidden="true">
                      <Node styles={styles} icon={branch.icon} tone={branch.tone} />
                    </span>
                    <Body
                      title={branch.title}
                      meta={branch.meta}
                      description={branch.description}
                      className={styles.content}
                    />
                  </Space>
                ))}
              </Space>
            )}
          </Space>
        );
      })}
    </Space>
  );
};
