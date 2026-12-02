/** Link cards
 * `to` (or `href`) turns the `title` into a link whose overlay covers the card, so a click
 * anywhere follows it, and the border turns `border.hover` under the pointer; a link card needs a
 * `title`. A `headerAction` and controls in the body sit
 * above the overlay and keep their own clicks. Tab reaches the link first, then the controls.
 */
import { Card, Space, Text } from '@korzun/design/component';
import { Button } from '@korzun/design/control';
import { useState } from 'react';

const projects = [
  { slug: 'atlas', name: 'Atlas', owner: 'Ada Lovelace', city: 'Lisbon' },
  { slug: 'beacon', name: 'Beacon', owner: 'Grace Hopper', city: 'Oslo' },
  { slug: 'compass', name: 'Compass', owner: 'Alan Turing', city: 'Kyoto' },
];

export default function LinkCards() {
  const [starred, setStarred] = useState<string[]>([]);
  const toggle = (slug: string) =>
    setStarred(starred.includes(slug) ? starred.filter((s) => s !== slug) : [...starred, slug]);
  return (
    <Space direction="vertical">
      {projects.map((project) => (
        <Card
          key={project.slug}
          title={project.name}
          subTitle={project.city}
          to={`/projects/${project.slug}`}
          headerAction={
            <Button
              type="link"
              ariaPressed={starred.includes(project.slug)}
              ariaLabel={`Star ${project.name}`}
              onClick={() => toggle(project.slug)}
            >
              {starred.includes(project.slug) ? 'Starred' : 'Star'}
            </Button>
          }
        >
          <Text tone="muted">Owner: {project.owner}</Text>
        </Card>
      ))}
      <Text tone="muted">Starred: {starred.length === 0 ? 'none' : starred.join(', ')}</Text>
    </Space>
  );
}
