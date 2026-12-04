/**
 * Pure site orchestrator.
 *
 * `runSite` does only three things: read settings once, keep the features that
 * are effectively enabled, and run each one inside its own try/catch so a
 * single failure can never take down its siblings. It deliberately touches no
 * browser/event API itself — it neither subscribes to SPA navigation nor knows
 * about Chrome — which keeps it drivable from a jsdom fixture (the agreed
 * integration-test seam). SPA re-runs are the content shell's job.
 *
 * Features run **sequentially** in declared order. That ordering matters: on
 * Bilibili we widen first and only then center the player, so the centering
 * accounts for the post-widescreen layout.
 */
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
      // Swallowed on purpose: one feature breaking must not poison the rest.
      ctx.log(`feature "${feature.id}" failed:`, err);
    }
  }
}
