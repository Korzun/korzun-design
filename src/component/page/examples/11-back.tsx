/** Back
 * `back` puts a back button at the start of the header row on desktop, and the
 * round button in the sticky row at the top on a phone. On desktop it is a
 * `Button` link with a left chevron, labelled "Back" without `backLabel`. It
 * fits the header row, so a page with `back` starts its content at the same
 * height as one without.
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
