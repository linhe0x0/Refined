import type { SiteModule } from "@/lib/types";
import { autoWidescreen } from "./features/auto-widescreen";
import { centerPlayer } from "./features/center-player";

/**
 * Bilibili site module.
 *
 * Scope: UGC video pages only (`/video/<BVid>`). Bangumi / courses / watchlater
 * / mobile each use a different player & layout and are intentionally out of
 * scope for the MVP. Feature order matters — `runSite` applies them in order, so
 * widescreen fires before centering and the centering accounts for the
 * post-widen layout.
 */
export const bilibiliModule: SiteModule = {
  id: "bilibili",
  matches: ["https://www.bilibili.com/video/*"],
  features: [autoWidescreen, centerPlayer],
};
