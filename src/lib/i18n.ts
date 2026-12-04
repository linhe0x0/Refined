/**
 * Thin re-export of the `@wxt-dev/i18n` instance set up by the WXT module.
 *
 * The module wires `#i18n`, generates `_locales/<lang>/messages.json` from
 * `src/locales/*.json` at build time (nested keys join with `_` for the Chrome
 * message names, e.g. `ext.name` -> `ext_name`), and gives a fully typed
 * `i18n.t`. Prefer `i18n.t('some.key')` for compile-time-checked static keys.
 *
 * `t` is the escape hatch for *runtime* keys (e.g. a feature's `titleKey`,
 * which varies per feature) — the typed `i18n.t` only accepts literal keys.
 */
import { i18n } from "#i18n";

export { i18n };

export function t(key: string): string {
  return i18n.t(key as never);
}
