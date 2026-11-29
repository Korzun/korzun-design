/** Tones
 * `tone` colours the dot with a chip tone's text colour; each entry here is labelled with its tone. An entry with no `tone` is neutral.
 */
import { Timeline } from '@korzun/design/component';

export default function Tones() {
  return (
    <Timeline
      items={[
        { key: 'success', title: 'success: render finished', tone: 'success' },
        { key: 'warning', title: 'warning: retried twice', tone: 'warning' },
        { key: 'danger', title: 'danger: upload failed', tone: 'danger' },
        { key: 'info', title: 'info: scheduled', tone: 'info' },
        { key: 'subject', title: 'subject: filed under Fiction', tone: 'subject' },
        { key: 'author', title: 'author: matched to George Eliot', tone: 'author' },
        { key: 'neutral', title: 'neutral: no change', tone: 'neutral' },
        { key: 'unset', title: 'no tone: no change' },
      ]}
    />
  );
}
