/** A site's section: its heading plus the list of feature rows beneath it. */
import type { Feature, SiteModule } from "@/lib/types";
import { FeatureRow } from "./FeatureRow";

interface SiteGroupProps {
  module: SiteModule;
  isEnabled: (feature: Feature) => boolean;
  onToggle: (feature: Feature) => void;
}

function siteTitle(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1);
}

export function SiteGroup({ module, isEnabled, onToggle }: SiteGroupProps) {
  const host = module.matches[0]?.match(/^https?:\/\/([^/]+)/)?.[1];
  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <header className="flex items-baseline justify-between gap-3 border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          {siteTitle(module.id)}
        </h3>
        {host ? (
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {host}
          </span>
        ) : null}
      </header>
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {module.features.map((feature) => (
          <FeatureRow
            key={feature.id}
            feature={feature}
            enabled={isEnabled(feature)}
            onToggle={onToggle}
          />
        ))}
      </ul>
    </section>
  );
}
