/** Basic
 * A value in a mono box with a Copy button. Copy puts the exact text on the clipboard and the button reads Copied for two seconds; a status region announces it.
 */
import { CopyField } from '@korzun/design/control';

export default function Basic() {
  return (
    <CopyField label="API key" value="bp_live_4eC39HqLyjWDarjtT1zdp7dc" copyLabel="Copy API key" />
  );
}
