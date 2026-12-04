/**
 * Settings hook for the options page.
 *
 * Loads the override map once on mount, then stays live by subscribing to
 * storage changes (`storage.watch`), so toggles reflect immediately and
 * external changes (another window, another device via `sync`) propagate in.
 *
 * Effective state is always `override ?? feature.defaultEnabled`, mirroring
 * exactly how the content scripts decide what to run.
 */
import { useCallback, useEffect, useState } from "react";
import type { Feature } from "@/lib/types";
import {
  getOverrides,
  setFeatureEnabled,
  watchOverrides,
  type FeatureOverrides,
} from "@/lib/storage";

export function useSettings() {
  // `null` = initial load in flight; lets the UI avoid a one-frame flash where
  // an overridden-off feature would briefly show as on.
  const [overrides, setOverrides] = useState<FeatureOverrides | null>(null);

  useEffect(() => {
    let active = true;
    getOverrides().then((value) => {
      if (active) setOverrides(value);
    });
    const unwatch = watchOverrides((value) => setOverrides(value));
    return () => {
      active = false;
      unwatch();
    };
  }, []);

  const isEnabled = useCallback(
    (feature: Feature) => overrides?.[feature.id] ?? feature.defaultEnabled,
    [overrides],
  );

  const toggle = useCallback(
    (feature: Feature) => {
      const current = overrides?.[feature.id] ?? feature.defaultEnabled;

      setFeatureEnabled(feature.id, !current);
    },
    [overrides],
  );

  return {
    ready: overrides !== null,
    isEnabled,
    toggle,
  };
}
