/** Fixed
 * `fixed` pins the field to the viewport, so a page longer than the screen
 * scrolls over it while the field stays put.
 * @viewport screen
 */
import { Card, Heading, Page, PixelBackground, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const steps = ['Account', 'Profile', 'Library', 'Devices', 'Done'];

export default function Fixed() {
  const [done, setDone] = useState<string[]>([]);
  return (
    <PixelBackground fixed>
      <Page documentTitle="Fixed" header={<Heading level={1}>Set up</Heading>}>
        {steps.map((step) => (
          <Card
            key={step}
            title={step}
            footer={
              <Button
                onClick={() =>
                  setDone((d) => (d.includes(step) ? d.filter((s) => s !== step) : [...d, step]))
                }
              >
                {done.includes(step) ? 'Undo' : 'Mark done'}
              </Button>
            }
          >
            <Text tone="muted">{done.includes(step) ? 'Done' : 'Not started'}</Text>
          </Card>
        ))}
      </Page>
    </PixelBackground>
  );
}
