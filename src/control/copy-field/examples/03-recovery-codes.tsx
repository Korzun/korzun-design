/** Recovery codes
 * `multiline` keeps one code per line in a `pre`, and `download` adds a button that saves the text as a file.
 */
import { CopyField } from '@korzun/design/control';

const CODES = ['7f3k-92ma', 'q81d-0xpw', 'b6ty-n4ce', 'zr05-hj2v', '3mlu-8aod'].join('\n');

export default function RecoveryCodes() {
  return (
    <CopyField
      multiline
      label="Recovery codes"
      value={CODES}
      copyLabel="Copy recovery codes"
      download={{ filename: 'recovery-codes.txt' }}
    />
  );
}
