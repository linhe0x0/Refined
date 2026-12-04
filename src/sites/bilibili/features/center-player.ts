import type { Feature } from "@/lib/types";
import { waitForElement } from "@/lib/dom";
import { findPlayerContainer } from "../selectors";

const SETTLE_MS = 300;

export const centerPlayer: Feature = {
  id: "bilibili.centerPlayer",
  titleKey: "feature.bilibili.centerPlayer.title",
  descriptionKey: "feature.bilibili.centerPlayer.description",
  defaultEnabled: true,
  apply(): Promise<void> {
    return waitForElement(findPlayerContainer, { timeout: 10_000 }).then(async (el) => {
      if (!(el instanceof HTMLElement)) return;
      await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
      const header = document.querySelector<HTMLElement>("#biliMainHeader");
      const headerH = header?.offsetHeight ?? 0;
      const viewH = window.innerHeight - headerH;
      const rect = el.getBoundingClientRect();
      const targetTop = window.scrollY + rect.top + (el.offsetHeight - viewH) / 2 - headerH;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });
    });
  },
};
