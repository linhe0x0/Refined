import { findByAccessibleName } from "@/lib/dom";

const WIDESCREEN_BY_CLASS =
  '.bpx-player-ctrl-wide, [class*="bpx-player-ctrl-btn bpx-player-ctrl-wide" i]';

const WIDESCREEN_KEYWORDS = ["宽屏", "widescreen"];

export function findWidescreenButton(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>(WIDESCREEN_BY_CLASS) ??
    findByAccessibleName(WIDESCREEN_KEYWORDS)
  );
}

const PLAYER_SELECTORS =
  '#bilibili-player, #playerWrap, .bpx-player-video-area, [class*="bpx-player-video-area" i]';

export function findPlayerContainer(): HTMLElement | null {
  return document.querySelector<HTMLElement>(PLAYER_SELECTORS);
}

export function isWidescreenActive(btn: HTMLElement): boolean {
  if (btn.getAttribute("aria-pressed") === "true") return true;
  if (btn.getAttribute("aria-checked") === "true") return true;
  if (btn.dataset.state === "active") return true;
  const cls = btn.getAttribute("class") ?? "";
  return /\b(active|selected|on|current|entered)\b/i.test(cls);
}
