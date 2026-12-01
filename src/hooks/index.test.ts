import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

describe('hooks barrel', () => {
  it('lists its modules in alphabetical order of their main export', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/hooks/index.ts'), 'utf8');
    // Each `export { … } from` statement's first camel- or Pascal-case name.
    const mains = [...source.matchAll(/^export \{([^}]*)\} from/gm)].map(
      ([, names]) => names!.match(/\b(?:use[A-Z]\w*|[A-Z][a-z]\w*)\b/)![0]
    );
    expect(mains).toEqual([...mains].sort((a, b) => a.localeCompare(b)));
    expect(mains).toContain('useOpenKey');
  });
});
