/** Select all
 * `indeterminate` shows a dash for a parent over a partly chosen list. Clicking it asks for the opposite of `checked`, so the parent is checked when nothing or some are chosen, and clears when all are.
 */
import { Space } from '@korzun/design/component';
import { Checkbox } from '@korzun/design/control';
import { useState } from 'react';

const SHELVES = ['Fiction', 'History', 'Science'];

export default function SelectAll() {
  const [chosen, setChosen] = useState<string[]>(['History']);
  const all = chosen.length === SHELVES.length;
  const some = chosen.length > 0 && !all;
  return (
    <Space direction="vertical" gap="xs" align="start">
      <Checkbox
        label="All shelves"
        checked={all}
        indeterminate={some}
        onChange={(on) => setChosen(on ? SHELVES : [])}
      />
      <Space direction="vertical" gap="xs" align="start">
        {SHELVES.map((shelf) => (
          <Checkbox
            key={shelf}
            label={shelf}
            checked={chosen.includes(shelf)}
            onChange={(on) =>
              setChosen(on ? [...chosen, shelf] : chosen.filter((s) => s !== shelf))
            }
          />
        ))}
      </Space>
    </Space>
  );
}
