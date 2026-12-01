/** Preview */
import { PickList } from '@korzun/design/control';

const PEOPLE = [
  { key: 'ada', title: 'Ada Lovelace', description: 'ada@example.com' },
  { key: 'grace', title: 'Grace Hopper', description: 'grace@example.com' },
  { key: 'alan', title: 'Alan Turing', description: 'alan@example.com' },
];

export default function Preview() {
  return <PickList items={PEOPLE} ariaLabel="People" onPick={() => {}} />;
}
