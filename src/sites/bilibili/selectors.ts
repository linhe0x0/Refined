/**
 * Bilibili player selectors, centralized so a markup redesign is a one-file
 * change. Nothing here is load-bearing on its own: every lookup is best-effort,
 * and a miss simply makes the calling feature no-op for that run.
 *
 * Widescreen button lookup is multi-strategy by priority:
 *   1. element id (most stable when present)
 *   2. accessible name / title containing "宽屏" or "widescreen"
 *   3. known class fallback (obfuscated class names, best-effort)
 */

import { findByAccessibleName } from "@/lib/dom";

const WIDESCREEN_BY_CLASS =
  '.bpx-player-ctrl-wide, [class*="bpx-player-ctrl-btn bpx-player-ctrl-wide" i]';

const WIDESCREEN_KEYWORDS = ["宽屏", "widescreen"];

/** Resolve the widescreen toggle button via the priority chain above. */
export function findWidescreenButton(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>(WIDESCREEN_BY_CLASS) ??
    findByAccessibleName(WIDESCREEN_KEYWORDS)
  );
}

// Player container candidates, in order of preference.
const PLAYER_SELECTORS =
  '#bilibili-player, #playerWrap, .bpx-player-video-area, [class*="bpx-player-video-area" i]';

/** Resolve the player container element, if present. */
export function findPlayerContainer(): HTMLElement | null {
  return document.querySelector<HTMLElement>(PLAYER_SELECTORS);
}

/**
 * Whether the widescreen toggle currently reports an "on" state.
 *
 * Checks the standard pressed/checked ARIA states first, then a data state, then
 * a conservative class heuristic. Used to make auto-widescreen idempotent: never
 * click an already-active toggle (which would turn it back off).
 */
export function isWidescreenActive(btn: HTMLElement): boolean {
  if (btn.getAttribute("aria-pressed") === "true") return true;
  if (btn.getAttribute("aria-checked") === "true") return true;
  if (btn.dataset.state === "active") return true;
  const cls = btn.getAttribute("class") ?? "";
  return /\b(active|selected|on|current|entered)\b/i.test(cls);
}
