/** A single feature row: title, description, default badge, and toggle. */
import type { Feature } from "@/lib/types";
import { t } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import { Switch } from "./Switch";

interface FeatureRowProps {
  feature: Feature;
  enabled: boolean;
  onToggle: (feature: Feature) => void;
}

export function FeatureRow({ feature, enabled, onToggle }: FeatureRowProps) {
  return (
    <li className="flex items-start justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {t(feature.titleKey)}
          </h4>
          <span
            className={cx(
              "rounded-full px-2 py-0.5 text-[11px] font-medium",
              feature.defaultEnabled
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
            )}
          >
            {feature.defaultEnabled
              ? t("options.defaultsOn")
              : t("options.defaultsOff")}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
          {t(feature.descriptionKey)}
        </p>
      </div>
      <Switch
        checked={enabled}
        onChange={() => onToggle(feature)}
        label={t(feature.titleKey)}
      />
    </li>
  );
}
