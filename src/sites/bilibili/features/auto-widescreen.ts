/**
 * Auto-widescreen: click Bilibili's widescreen toggle on video pages, but only
 * when it isn't already active — so re-runs (SPA navigation) never turn a
 * user's (or a previous run's) widescreen state back off.
 *
 * Waits up to 10s for the control to render; if it never appears (UI changed,
 * slow load), the feature silently no-ops rather than throwing.
 */
import type { Feature, FeatureContext } from "@/lib/types";
import { waitForElement } from "@/lib/dom";
import { findWidescreenButton, isWidescreenActive } from "../selectors";

export const autoWidescreen: Feature = {
  id: "bilibili.autoWidescreen",
  titleKey: "feature.bilibili.autoWidescreen.title",
  descriptionKey: "feature.bilibili.autoWidescreen.description",
  defaultEnabled: true,
  apply(ctx: FeatureContext): Promise<void> {
    return waitForElement(findWidescreenButton, { timeout: 10_000 }).then(
      (el) => {
        if (!(el instanceof HTMLElement)) return;
        if (isWidescreenActive(el)) {
          ctx.log("widescreen already active — skipping");
          return;
        }
        el.click();
        ctx.log("widescreen toggled on");
      },
    );
  },
};
