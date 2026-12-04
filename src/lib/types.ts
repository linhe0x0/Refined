/**
 * Core domain types for Refined.
 *
 * Two organizational units (see docs/prd/01-refined-mvp.md):
 *  - Injection unit  = {@link SiteModule} (one content script per site, narrow matches)
 *  - Toggle unit     = {@link Feature}    (each independently enable/disable)
 *
 * The feature registry is the single source of truth shared by both the
 * content scripts (what runs) and the options page (what is configurable).
 */

/** Handed to every feature's `apply`. Kept minimal so features stay decoupled
 *  from Chrome/storage and stay easy to drive from a jsdom test fixture. */
export interface FeatureContext {
  /** Structured debug log; safe to no-op in tests. */
  log: (...args: unknown[]) => void;
}

/**
 * A single, independently-toggleable site tweak.
 *
 * `id` is shaped `<site>.<feature>` and doubles as the storage key, so the
 * feature registry and the persisted overrides never drift apart.
 *
 * `apply` must be **safe to re-run** (e.g. auto-widescreen re-checks the
 * current activation state before clicking) because the content shell re-runs
 * the site module on every SPA navigation.
 */
export interface Feature {
  /** `<site>.<feature>` — also the storage key for its override. */
  id: string;
  /** i18n key resolved via `@wxt-dev/i18n`. */
  titleKey: string;
  /** i18n key resolved via `@wxt-dev/i18n`. */
  descriptionKey: string;
  /** Whether the feature is on when the user has not overridden it. */
  defaultEnabled: boolean;
  /** Fire-and-forget; errors are swallowed by the runner so siblings survive. */
  apply(ctx: FeatureContext): void | Promise<void>;
}

/** A site's injection scope: which URLs it runs on and which tweaks it ships. */
export interface SiteModule {
  id: string;
  /** Match patterns (content-script `matches`). Narrow for least privilege. */
  matches: string[];
  features: Feature[];
}
