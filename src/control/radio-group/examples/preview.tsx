/** Preview */
import { RadioGroup } from '@korzun/design/control';
import { useState } from 'react';

const SORTS = [
  { value: 'title', label: 'Title' },
  { value: 'author', label: 'Author' },
  { value: 'added', label: 'Date added' },
];

export default function Preview() {
  const [sort, setSort] = useState<string | undefined>('author');
  return <RadioGroup label="Sort by" options={SORTS} value={sort} onChange={setSort} />;
}
