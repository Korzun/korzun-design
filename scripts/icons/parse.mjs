// Parses the SVG files Tabler ships: one <svg> holding only <path> elements.
// Anything else throws, so a Tabler format change fails the generator loudly
// instead of dropping shapes.

// Tabler's invisible 24x24 bounding box, first in every icon.
const BOUNDING_BOX = 'M0 0h24v24H0z';
const PATH_ATTRIBUTES = new Set(['d', 'fill', 'opacity', 'stroke']);

/** `arrow-up-right` + `Icon` → `ArrowUpRightIcon`. */
export const iconName = (slug, suffix) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error(`unexpected icon file name: ${slug}`);
  const name = slug
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('');
  if (!/^[A-Z]/.test(name)) throw new Error(`${slug} does not start with a letter`);
  return `${name}${suffix}`;
};

/** The icon's paths, each a `d` string, or `[d, attributes]` when the path sets its own. */
export const parseTablerSvg = (text, label) => {
  const body = text.match(/^\s*<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!body) throw new Error(`${label}: not a single <svg>`);
  const paths = [];
  const rest = body[1].replace(/<path\b([^>]*?)\/>/g, (_, attrs) => {
    const attributes = {};
    for (const [, key, value] of attrs.matchAll(/([a-z-]+)="([^"]*)"/g)) {
      if (!PATH_ATTRIBUTES.has(key)) throw new Error(`${label}: unexpected path attribute ${key}`);
      attributes[key] = value;
    }
    const { d, ...own } = attributes;
    if (!d) throw new Error(`${label}: path without d`);
    if (d === BOUNDING_BOX) return '';
    paths.push(Object.keys(own).length ? [d, own] : d);
    return '';
  });
  if (rest.trim()) throw new Error(`${label}: unexpected content ${rest.trim().slice(0, 60)}`);
  if (!paths.length) throw new Error(`${label}: no paths`);
  return paths;
};
