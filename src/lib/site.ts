import type { FeatureContext, SiteModule } from "./types";
import { isFeatureEnabled } from "./storage";

export async function runSite(mod: SiteModule): Promise<void> {
  const ctx: FeatureContext = {
    log: (...args) => console.debug("[refined]", mod.id, ...args),
  };

  for (const feature of mod.features) {
    if (!(await isFeatureEnabled(feature))) continue;
    try {
      await feature.apply(ctx);
    } catch (err) {
      ctx.log(`feature "${feature.id}" failed:`, err);
    }
  }
}
