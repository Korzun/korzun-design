// Test-only helpers for the hover border shared by Card and CardRow.
const sheet = () => [...document.querySelectorAll('style')].map((el) => el.textContent).join('');

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The element's generated class whose name starts with `prefix-`. */
export const classOf = (el: Element, prefix: string) =>
  [...el.classList].find((c) => c.startsWith(`${prefix}-`));

/** Every rule in the document's sheets: selector and body. */
const rules = () =>
  [...sheet().matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));

/** Does the sheet hold `selector { … border-color: color … }`? */
export const hasBorderRule = (selector: string, color: string) =>
  rules().some(
    (r) =>
      r.selector === selector && new RegExp(`border-color:\\s*${escape(color)}`, 'i').test(r.body)
  );

/**
 * The selectors that set `border-color` on this element without `:hover`. Each one
 * must be a single class, so a `.class:hover` rule (two) outranks it at any depth.
 */
export const restingBorderSelectors = (el: Element) =>
  rules()
    .filter((r) => /(^|[;{\s])border-color\s*:/i.test(r.body) && !r.selector.includes(':hover'))
    .filter((r) =>
      [...el.classList].some((c) => new RegExp(`\\.${escape(c)}(?![\\w-])`).test(r.selector))
    )
    .map((r) => r.selector);
