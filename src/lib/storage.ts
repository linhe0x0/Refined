/**
 * Typed settings storage built on WXT's built-in `wxt/storage`
 * (re-exports `@wxt-dev/storage`, which backs onto `chrome.storage`).
 *
 * Schema is intentionally flat: the only thing persisted is a map of
 * *overrides*. A feature id missing from the map means "use its declared
 * default" — so adding a feature never requires a data migration, and stale
 * overrides for removed features are simply ignored. The `version` field is
 * reserved for future structural migrations.
 */
import { storage } from "wxt/utils/storage";
import type { Feature } from "./types";

export type FeatureOverrides = Record<string, boolean>;

const settings = storage.defineItem<FeatureOverrides>("sync:refined:settings", {
  version: 1,
  fallback: {},
});

/** Resolve a feature's effective enabled state: override ?? declared default. */
export async function isFeatureEnabled(feature: Feature): Promise<boolean> {
  const overrides = await settings.getValue();
  return overrides[feature.id] ?? feature.defaultEnabled;
}

/** Read the full overrides map (used by the options UI). */
export function getOverrides(): Promise<FeatureOverrides> {
  return settings.getValue();
}

/** Write a single override, preserving every other key. */
export async function setFeatureEnabled(
  id: string,
  enabled: boolean,
): Promise<void> {
  const overrides = await settings.getValue();
  await settings.setValue({ ...overrides, [id]: enabled });
}

/** Subscribe to override changes (used by the options UI for live updates). */
export function watchOverrides(
  cb: (overrides: FeatureOverrides) => void,
): () => void {
  return settings.watch(cb);
}
