// Internal, not exported from any barrel. The icon button inside a field's right
// end, shared by TextInput and Combobox so both draw it the same way.
import { Button } from '../control/button/index.js';
import type { TextInputAction } from '../control/text-input/index.js';
import { useStyle } from './field-style.js';

/** The `action` button of a field; the input needs `isAction` to clear it. */
export const FieldAction = ({
  action,
  disabled,
}: {
  action: TextInputAction;
  disabled: boolean;
}) => {
  const style = useStyle();
  return (
    <div className={style.action}>
      <Button
        type="link"
        danger={action.danger}
        disabled={disabled}
        ariaLabel={action.ariaLabel}
        onClick={action.action}
      >
        <action.icon height={20} width={20} strokeWidth={2} />
      </Button>
    </div>
  );
};
