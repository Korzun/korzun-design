import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');

test('the hooks barrel lists its modules in alphabetical order of their main export', () => {
  const source = readFileSync(join(repo, 'src/hooks/index.ts'), 'utf8');
  // Each `export { … } from` statement's first camel- or Pascal-case name.
  const mains = [...source.matchAll(/^export \{([^}]*)\} from/gm)].map(
    ([, names]) => names.match(/\b(?:use[A-Z]\w*|[A-Z][a-z]\w*)\b/)[0]
  );
  assert.deepEqual(mains, [...mains].sort((a, b) => a.localeCompare(b)));
  assert.ok(mains.includes('useOpenKey'));
});
