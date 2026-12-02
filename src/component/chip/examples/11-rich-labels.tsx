/** Rich labels
 * A chip takes any children and stays one line, with the × beside the label. A "Key value" filter is a `<Space as="span" gap="xs">` of a bold `Text` and the value. An icon in the label is 14px (12px in an `xs` tag), lowered by `space.xxs` with `-space.xxs` block margins, so it sits on the text without making the chip taller. Icons take a `className`, not a `style`.
 */
import { Chip, Space, Text } from '@korzun/design/component';
import { BookIcon, UserIcon } from '@korzun/design/icon';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { useState } from 'react';

const useStyles = createUseStyles((theme: Theme) => ({
  icon: {
    verticalAlign: `-${theme.space.xxs}`,
    marginBlock: `-${theme.space.xxs}`,
  },
}));

const initial = [
  { key: 'Subject', value: 'Adventure' },
  { key: 'Author', value: 'Ursula K. Le Guin' },
  { key: 'Series', value: 'Earthsea' },
];

export default function RichLabels() {
  const classes = useStyles();
  const [filters, setFilters] = useState(initial);
  const [last, setLast] = useState('none');
  return (
    <Space direction="vertical" gap="sm" align="start">
      <Space wrap>
        {filters.map(({ key, value }) => (
          <Chip
            key={key}
            removeLabel={`Remove ${key.toLowerCase()} filter`}
            onRemove={() => setFilters(filters.filter((f) => f.key !== key))}
          >
            <Space as="span" gap="xs">
              <Text weight="bold">{key}</Text>
              {value}
            </Space>
          </Chip>
        ))}
      </Space>
      <Space wrap>
        <Chip tone="book" onClick={() => setLast('opened the book')}>
          <BookIcon aria-hidden width={14} height={14} className={classes.icon} /> A Wizard of
          Earthsea
        </Chip>
        <Chip
          size="sm"
          tone="author"
          onClick={() => setLast('opened the author')}
          removeLabel="Remove author"
          onRemove={() => setLast('removed the author')}
        >
          <UserIcon aria-hidden width={14} height={14} className={classes.icon} /> Ursula K. Le Guin
        </Chip>
        <Chip size="xs" tone="entryType">
          <BookIcon aria-hidden width={12} height={12} className={classes.icon} /> Novel
        </Chip>
      </Space>
      <Text tone="muted">
        {filters.length} filters · Last action: {last}
      </Text>
    </Space>
  );
}
