/**
 * DOM helpers for resilient, content-script-style element waiting.
 *
 * The single rule here: **never throw**. Bilibili (and sites in general) will
 * change their markup, and a missing element must degrade silently rather than
 * break the page or sibling features. On timeout we resolve `undefined`, which
 * callers treat as "nothing to do".
 */

type ElementFinder = string | (() => Element | null);

/**
 * Resolve the first element matching `finder` once it appears in the DOM.
 *
 * @param finder Either a CSS selector or a predicate returning an element
 *   (use a predicate when several candidate selectors must be tried in order).
 * @returns The element, or `undefined` if it never appears within `timeout`.
 *   Never rejects.
 */
export function waitForElement(
  finder: ElementFinder,
  { timeout = 10_000 }: { timeout?: number } = {},
): Promise<Element | undefined> {
  return new Promise((resolve) => {
    const get =
      typeof finder === "string"
        ? () => document.querySelector(finder)
        : finder;

    const immediate = get();
    if (immediate) {
      resolve(immediate);
      return;
    }

    const observer = new MutationObserver(() => {
      const el = get();
      if (el) {
        cleanup();
        resolve(el);
      }
    });

    const timer = setTimeout(() => {
      cleanup();
      resolve(undefined);
    }, timeout);

    const cleanup = () => {
      clearTimeout(timer);
      observer.disconnect();
    };

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  });
}

/**
 * Find the first element whose accessible name (aria-label) or title attribute
 * contains one of `keywords`, matched case-insensitively.
 *
 * Useful for obfuscated UIs where stable CSS hooks are absent but the visible
 * label survives. Scans `[aria-label]` and `[title]` candidates in document
 * order and returns the first hit.
 *
 * @param keywords Substrings to match; lower-cased internally.
 * @returns The first matching element, or `null` if none match.
 */
export function findByAccessibleName(keywords: string[]): HTMLElement | null {
  const lowered = keywords.map((k) => k.toLowerCase());
  const candidates = document.querySelectorAll<HTMLElement>(
    "[aria-label], [title]",
  );
  for (const el of candidates) {
    const name = (
      el.getAttribute("aria-label") ??
      el.getAttribute("title") ??
      ""
    ).toLowerCase();
    if (lowered.some((k) => name.includes(k))) return el;
  }
  return null;
}
