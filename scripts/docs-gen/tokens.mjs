import { parseOrThrow } from './parse.mjs';

/** @typedef {import('./types.js').TokenRow} TokenRow */

/** Walk every node of an oxc AST. */
function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const n of node) walk(n, visit);
    return;
  }
  if (typeof node.type === 'string') visit(node);
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    walk(node[key], visit);
  }
}

/** `Theme['radius']` -> `radius`, `Theme['color']['text']` -> `color.text`; otherwise null. */
function themeGroup(type) {
  if (type?.type !== 'TSIndexedAccessType') return null;
  const idx = type.indexType;
  if (idx.type !== 'TSLiteralType' || typeof idx.literal.value !== 'string') return null;
  const obj = type.objectType;
  if (obj.type === 'TSTypeReference' && obj.typeName.type === 'Identifier') {
    return obj.typeName.name === 'Theme' ? idx.literal.value : null;
  }
  const outer = themeGroup(obj);
  return outer && `${outer}.${idx.literal.value}`;
}

/**
 * Unique, sorted `theme.<a>.<b>` member paths (without `theme.`); stops at
 * computed access. A name typed `Theme['<group>']` (a helper's parameter)
 * reads that group, so `radius.lg` on `radius: Theme['radius']` is
 * `radius.lg`, and the group passed to it whole (`pick(theme.radius)`) is not
 * listed on its own. `file` picks the parser language (`index.tsx`).
 */
export function collectTokenPaths(source, file = 'style.ts') {
  const lang = file.endsWith('.tsx') ? 'tsx' : 'ts';
  const { program } = parseOrThrow(file, source, lang);
  const inner = new Set();
  const members = [];
  const groups = new Map();
  walk(program, (node) => {
    if (node.type === 'Identifier' && node.typeAnnotation) {
      const group = themeGroup(node.typeAnnotation.typeAnnotation);
      if (group) groups.set(node.name, group);
    }
    if (node.type !== 'MemberExpression') return;
    members.push(node);
    inner.add(node.object);
  });
  const typed = new Set(groups.values());
  const paths = new Set();
  for (const node of members) {
    if (inner.has(node)) continue;
    let cur = node;
    let parts = [];
    let computed = false;
    while (cur.type === 'MemberExpression') {
      // A literal index (`gray[900]`) names its entry. Any other computed access ends the
      // path with a wildcard: keep only what lies below it.
      const literal = cur.computed && cur.property.type === 'Literal';
      if (cur.computed && !literal) computed = true;
      parts = literal
        ? [String(cur.property.value), ...parts]
        : cur.computed
          ? []
          : [cur.property.name, ...parts];
      cur = cur.object;
    }
    if (cur.type !== 'Identifier') continue;
    if (cur.name === 'theme' && parts.length) {
      const path = parts.join('.');
      // The group handed whole to a helper that reads it through a typed parameter.
      if (!computed && typed.has(path)) continue;
      paths.add(path);
    } else if (groups.has(cur.name)) {
      paths.add([groups.get(cur.name), ...parts].join('.'));
    }
  }
  return [...paths].sort();
}

function lookup(obj, path) {
  let cur = obj;
  for (const key of path.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = cur[key];
  }
  return cur;
}

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A scale keyed by numbers only (`gray`: 50, 100, ...), whose steps are one family. */
const isPalette = (v) =>
  isPlainObject(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => /^\d+$/.test(k));

/** Leaf paths under `path` in either theme, sorted. */
function leafPaths(path, light, dark) {
  const out = new Set();
  const visit = (prefix, l, d) => {
    const keys = new Set([
      ...Object.keys(isPlainObject(l) ? l : {}),
      ...Object.keys(isPlainObject(d) ? d : {}),
    ]);
    for (const key of keys) {
      const lv = isPlainObject(l) ? l[key] : undefined;
      const dv = isPlainObject(d) ? d[key] : undefined;
      if (isPlainObject(lv) || isPlainObject(dv)) visit(`${prefix}.${key}`, lv, dv);
      else out.add(`${prefix}.${key}`);
    }
  };
  visit(path, lookup(light, path), lookup(dark, path));
  return [...out].sort();
}

/**
 * Recipes keep one row each. Any other path that resolves to an object
 * expands into one row per leaf; paths that resolve to nothing are dropped.
 * @param {string[]} paths
 * @param {object} light
 * @param {object} dark
 * @returns {TokenRow[]}
 */
export function resolveTokens(paths, light, dark) {
  const str = (v) =>
    typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : null;
  const row = (path) => {
    const l = str(lookup(light, path));
    const d = str(lookup(dark, path));
    const kind = path.startsWith('recipe.')
      ? 'recipe'
      : l !== null && /^(#|rgb|hsl)/.test(l)
        ? 'color'
        : 'value';
    return { path, kind, light: l, dark: d };
  };
  const seen = new Set();
  const rows = [];
  for (const path of paths) {
    // An indexed palette (numeric keys, `gray[...]`) is one row, not a row per step.
    const node = lookup(light, path) ?? lookup(dark, path);
    if (isPalette(node)) {
      const wild = `${path}.*`;
      if (seen.has(wild)) continue;
      seen.add(wild);
      const steps = (tree) => {
        const group = lookup(tree, path);
        return isPlainObject(group) ? `${Object.keys(group).length} steps` : null;
      };
      rows.push({ path: wild, kind: 'value', light: steps(light), dark: steps(dark) });
      continue;
    }
    const isRecipe = path.startsWith('recipe.');
    const expanded =
      !isRecipe && (isPlainObject(lookup(light, path)) || isPlainObject(lookup(dark, path)))
        ? leafPaths(path, light, dark)
        : [path];
    for (const p of expanded) {
      if (seen.has(p)) continue;
      seen.add(p);
      const r = row(p);
      if (r.kind !== 'recipe' && r.light === null && r.dark === null) continue;
      rows.push(r);
    }
  }
  return rows;
}
