/**
 * Center player: after the player element is ready, scroll it to the vertical
 * center of the viewport — exactly once, instantly (no smooth-scroll nausea).
 *
 * The ~300ms settle delay tolerates the widescreen toggle (run just before this
 * feature by the orchestrator) still animating its layout, so centering lands
 * on the final position. One-shot by design: once centered we never fight the
 * user for scroll control again until the next navigation.
 */
import type { Feature, FeatureContext } from "@/lib/types";
import { waitForElement } from "@/lib/dom";
import { findPlayerContainer } from "../selectors";

const SETTLE_MS = 300;

export const centerPlayer: Feature = {
  id: "bilibili.centerPlayer",
  titleKey: "feature.bilibili.centerPlayer.title",
  descriptionKey: "feature.bilibili.centerPlayer.description",
  defaultEnabled: true,
  apply(ctx: FeatureContext): Promise<void> {
    return waitForElement(findPlayerContainer, { timeout: 10_000 }).then(
      async (el) => {
        if (!(el instanceof HTMLElement)) return;
        // Let the (possibly concurrent) widescreen layout change settle.
        await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
        // Center within the space below the fixed header, not the full
        // viewport, otherwise `scrollIntoView({ block: "center" })` lands the
        // player partly under the header.
        const header = document.querySelector<HTMLElement>("#biliMainHeader");
        const headerH = header?.offsetHeight ?? 0;
        const viewH = window.innerHeight - headerH;
        const rect = el.getBoundingClientRect();
        const targetTop =
          window.scrollY + rect.top + (el.offsetHeight - viewH) / 2 - headerH;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: "smooth",
        });
      },
    );
  },
};
