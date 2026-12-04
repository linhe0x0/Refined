type ElementFinder = string | (() => Element | null);

export function waitForElement(
  finder: ElementFinder,
  { timeout = 10_000 }: { timeout?: number } = {},
): Promise<Element | undefined> {
  return new Promise((resolve) => {
    const get = typeof finder === "string" ? () => document.querySelector(finder) : finder;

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

export function findByAccessibleName(keywords: string[]): HTMLElement | null {
  const lowered = keywords.map((k) => k.toLowerCase());
  const candidates = document.querySelectorAll<HTMLElement>("[aria-label], [title]");
  for (const el of candidates) {
    const name = (el.getAttribute("aria-label") ?? el.getAttribute("title") ?? "").toLowerCase();
    if (lowered.some((k) => name.includes(k))) return el;
  }
  return null;
}
