/** Loading and no results
 * Held here so both can be seen: with `loading` the list shows a spinner and
 * “Loading…” in place of the options; with no options for non-empty text it
 * shows `emptyText`. Both are also announced to screen readers. Type in a
 * field to open its list.
 */
import { Space, Text } from '@korzun/design/component';
import { Combobox } from '@korzun/design/control';
import { useState } from 'react';

export default function LoadingAndEmpty() {
  const [loadingText, setLoadingText] = useState('');
  const [emptyText, setEmptyText] = useState('');
  return (
    <Space direction="vertical" gap="xl">
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          loading
        </Text>
        <Combobox
          name="author"
          label="Author"
          value={loadingText}
          options={['Ursula K. Le Guin']}
          loading
          onChange={setLoadingText}
          // Never called: neither list has an option to pick.
          onSelect={() => {}}
        />
      </Space>
      <Space direction="vertical" gap="xs">
        <Text size="sm" tone="muted">
          emptyText
        </Text>
        <Combobox
          name="series"
          label="Series"
          value={emptyText}
          options={[]}
          emptyText="No series found"
          onChange={setEmptyText}
          // Never called: neither list has an option to pick.
          onSelect={() => {}}
        />
      </Space>
      <Text tone="muted">
        Typed: {[loadingText, emptyText].filter(Boolean).join(', ') || 'nothing'}
      </Text>
    </Space>
  );
}
