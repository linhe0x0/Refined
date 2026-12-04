import { useCallback, useEffect, useState } from "react";
import type { Feature } from "@/lib/types";
import {
  getOverrides,
  setFeatureEnabled,
  watchOverrides,
  type FeatureOverrides,
} from "@/lib/storage";

export function useSettings() {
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
