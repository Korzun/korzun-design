/** A cover in the corner
 * A cover is the tallest thing in its row, so it sits against the row's padding on three sides, in
 * the row's corners. It takes `useCornerRadius()`, called inside the row: the row's radius minus
 * its 7px inset, so its curve follows the row's. That is 9px on the page and 1px in a Card.
 */
import { Card, CardRow, Space, Text, useCornerRadius } from '@korzun/design/component';
import { createUseStyles } from '@korzun/design/theme';

const useStyle = createUseStyles({
  cover: {
    display: 'block',
    width: 48,
    height: 72,
    objectFit: 'cover',
    borderRadius: ({ radius }: { radius: string }) => radius,
  },
});

const coverOf = (hue: number) =>
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="144"><rect width="96" height="144" fill="hsl(${hue} 45% 40%)"/><rect x="12" y="24" width="72" height="4" fill="hsl(${hue} 60% 85%)"/><rect x="12" y="34" width="48" height="4" fill="hsl(${hue} 60% 85%)"/></svg>`
  );

/** Rendered inside a CardRow, so the hook reads that row's corner. */
const Cover = ({ hue, title }: { hue: number; title: string }) => {
  const styles = useStyle({ radius: useCornerRadius() });
  return <img className={styles.cover} src={coverOf(hue)} alt={`Cover of ${title}`} />;
};

const Book = ({ hue, title, author }: { hue: number; title: string; author: string }) => (
  <CardRow>
    <Space align="start">
      <Cover hue={hue} title={title} />
      <Space direction="vertical" gap="xxs">
        <Text>{title}</Text>
        <Text size="sm" tone="muted">
          {author}
        </Text>
      </Space>
    </Space>
  </CardRow>
);

export default function CoverInCorner() {
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          On the page: 16px row, 9px cover
        </Text>
        <Book hue={20} title="Middlemarch" author="George Eliot" />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          In a Card: 8px row, 1px cover
        </Text>
        <Card title="Shelf">
          <Book hue={210} title="Villette" author="Charlotte Brontë" />
        </Card>
      </Space>
    </Space>
  );
}
