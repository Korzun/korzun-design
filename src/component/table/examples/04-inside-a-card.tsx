/** Inside a card
 * A table in a `Card` has no frame of its own: it sits on the card's surface with no border, no background and square corners, so the card is the only box. Pass `framed` to draw the frame again, with corners one step down (`md`).
 */
import { Card, Space, Table } from '@korzun/design/component';

const projects = [
  { id: 1, name: 'Website redesign', owner: 'Ada Lovelace' },
  { id: 2, name: 'Mobile app', owner: 'Grace Hopper' },
];

const columns = [
  { key: 'name', title: 'Project' },
  { key: 'owner', title: 'Owner' },
];

export default function InsideACard() {
  return (
    <Space direction="vertical">
      <Card title="Active projects">
        <Table ariaLabel="Active projects" rowKey="id" rows={projects} columns={columns} />
      </Card>
      <Card title="Framed">
        <Table ariaLabel="Framed projects" rowKey="id" rows={projects} columns={columns} framed />
      </Card>
    </Space>
  );
}
