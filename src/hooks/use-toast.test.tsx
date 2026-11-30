import { describe, expect, it } from 'vitest';

import { useToast as toastUseToast } from '../toast/index.js';
import { useToast as hooksUseToast } from './index.js';

describe('hooks entry', () => {
  it('exports the same useToast as the toast entry', () => {
    expect(hooksUseToast).toBe(toastUseToast);
  });
});
