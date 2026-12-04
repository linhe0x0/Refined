import { storage } from "wxt/utils/storage";
import type { Feature } from "./types";

export type FeatureOverrides = Record<string, boolean>;

const settings = storage.defineItem<FeatureOverrides>("sync:refined:settings", {
  version: 1,
  fallback: {},
});

export async function isFeatureEnabled(feature: Feature): Promise<boolean> {
  const overrides = await settings.getValue();
  return overrides[feature.id] ?? feature.defaultEnabled;
}

export function getOverrides(): Promise<FeatureOverrides> {
  return settings.getValue();
}

export async function setFeatureEnabled(id: string, enabled: boolean): Promise<void> {
  const overrides = await settings.getValue();
  await settings.setValue({ ...overrides, [id]: enabled });
}

export function watchOverrides(cb: (overrides: FeatureOverrides) => void): () => void {
  return settings.watch(cb);
}
