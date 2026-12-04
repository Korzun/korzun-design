/** Label tones
 * Label tones name a kind of thing, so the same kind of thing is the same colour everywhere. `stage` is for where an item is in a workflow the user moves it through; for health use a status tone. Each tag is labelled with its tone.
 */
import { Chip, Text } from '@korzun/design/component';
import { createUseStyles, type Theme } from '@korzun/design/theme';
import { Fragment } from 'react';

// Two columns, so every caption starts at the same x whatever its tag's width.
const useStyles = createUseStyles((theme: Theme) => ({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'max-content 1fr',
    alignItems: 'center',
    gap: `${theme.space.sm} ${theme.space.lg}`,
  },
}));

const TONES = [
  { tone: 'author', label: 'George Eliot', note: 'a person who wrote something' },
  { tone: 'series', label: 'Discworld', note: 'a series name' },
  { tone: 'subject', label: 'Fiction', note: 'a subject, genre or keyword' },
  {
    tone: 'collection',
    label: '100 Best Novels',
    note: 'a named, ordered list a thing has a place in',
  },
  { tone: 'book', label: 'Annual report', note: 'a document or title' },
  { tone: 'entryType', label: 'Essay', note: 'the kind of an entry or record' },
  { tone: 'user', label: 'simon', note: 'an app user or account' },
  { tone: 'rating', label: '4.5', note: 'a rating value' },
  { tone: 'stage', label: 'In review', note: 'where an item is in a workflow' },
] as const;

export default function LabelTones() {
  const styles = useStyles();
  return (
    <div className={styles.grid}>
      {TONES.map(({ tone, label, note }) => (
        <Fragment key={tone}>
          <Chip tone={tone}>{label}</Chip>
          <Text tone="muted">
            {tone}: {note}
          </Text>
        </Fragment>
      ))}
    </div>
  );
}
