/** Preview */
import { Combobox } from '@korzun/design/control';
import { SearchIcon } from '@korzun/design/icon/outline';

export default function Preview() {
  return (
    <Combobox
      name="q"
      ariaLabel="Search"
      placeholder="Search documents…"
      prefix={SearchIcon}
      value=""
      options={[]}
      onChange={() => {}}
      onSelect={() => {}}
    />
  );
}
