/** Preview
 * @viewport screen
 */
import { Card, Page, PixelBackground, Text } from '@korzun/design/component';

export default function Preview() {
  return (
    <PixelBackground cellSize={12}>
      <Page type="form">
        <Card>
          <Text>Sign in</Text>
        </Card>
      </Page>
    </PixelBackground>
  );
}
