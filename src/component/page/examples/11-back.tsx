/** Back
 * `back` puts a round back button at the start of the header row on desktop,
 * and in the sticky row at the top on a phone. It is sized to the header row,
 * so a page with `back` starts its content at the same height as one without.
 */
import { Card, Page, Text } from '@korzun/design/component';

export default function Back() {
  return (
    <Page back="/library">
      <Card title="Dune">
        <Text>Frank Herbert, 1965.</Text>
      </Card>
    </Page>
  );
}
