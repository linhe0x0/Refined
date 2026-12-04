/** Options page: lists every feature, grouped by site, each independently
 *  toggleable. The data comes straight from the feature registry — adding a
 *  feature makes it show up here automatically. */
import { siteModules } from "@/sites";
import { useSettings } from "@/hooks/useSettings";
import { i18n } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import { SiteGroup } from "@/components/SiteGroup";

export function App() {
  const { ready, isEnabled, toggle } = useSettings();
  const version = browser.runtime.getManifest().version;

  return (
    <div className="min-h-full bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
        <header className="mb-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {i18n.t("options.title")}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {i18n.t("options.subtitle")}
          </p>
        </header>

        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          {i18n.t("options.refreshHint")}
        </div>

        {/* Fade in once the persisted overrides are known, so an overridden-off
            feature never flashes as "on" for a frame. */}
        <div
          className={cx(
            "space-y-5 transition-opacity duration-150",
            ready ? "opacity-100" : "opacity-60",
          )}
        >
          {siteModules.map((module) => (
            <SiteGroup
              key={module.id}
              module={module}
              isEnabled={isEnabled}
              onToggle={toggle}
            />
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Refined · v{version}
        </p>
      </div>
    </div>
  );
}
