import type { Feature, FeatureContext } from "@/lib/types";
import { waitForElement } from "@/lib/dom";
import { findWidescreenButton, isWidescreenActive } from "../selectors";

export const autoWidescreen: Feature = {
  id: "bilibili.autoWidescreen",
  titleKey: "feature.bilibili.autoWidescreen.title",
  descriptionKey: "feature.bilibili.autoWidescreen.description",
  defaultEnabled: true,
  apply(ctx: FeatureContext): Promise<void> {
    return waitForElement(findWidescreenButton, { timeout: 10_000 }).then((el) => {
      if (!(el instanceof HTMLElement)) return;
      if (isWidescreenActive(el)) {
        ctx.log("widescreen already active — skipping");
        return;
      }
      el.click();
      ctx.log("widescreen toggled on");
    });
  },
};
