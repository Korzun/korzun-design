/** Inline, with a coloured value
 * `layout="inline"` is one row: the label, the value on one line, then the actions. The row never wraps; on a phone the value shrinks first. `renderValue` draws the shown value, here a generated password with digits in the brand colour and symbols in the rating colour; Copy still writes the plain text. `truncate="start"` clips from the left, so the end of a long value stays visible.
 */
import { Space } from '@korzun/design/component';
import { CopyField } from '@korzun/design/control';
import { createUseStyles, type Theme } from '@korzun/design/theme';

// Theme tokens, so both modes get a readable colour: `brand.active` for digits, `chip.rating.text` for symbols.
const useStyles = createUseStyles((theme: Theme) => ({
  digit: { color: theme.color.brand.active },
  symbol: { color: theme.color.chip.rating.text },
}));

const PASSWORD = 'Kd7#mQ2$vXr9!tLp4&Zn';

export default function InlinePassword() {
  const styles = useStyles();
  return (
    <Space direction="vertical" gap="md">
      <CopyField
        layout="inline"
        label="Password"
        value={PASSWORD}
        copyLabel="Copy password"
        renderValue={(value) =>
          [...value].map((char, index) => (
            <span
              key={index}
              className={
                /\d/.test(char) ? styles.digit : /\W/.test(char) ? styles.symbol : undefined
              }
            >
              {char}
            </span>
          ))
        }
      />
      <CopyField
        layout="inline"
        truncate="start"
        label="Webhook"
        value="https://hooks.example.com/services/T0001/B0002/xoxb-9f3a1c7e5d"
        copyLabel="Copy webhook URL"
      />
    </Space>
  );
}
