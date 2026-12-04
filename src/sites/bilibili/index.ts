import type { SiteModule } from "@/lib/types";
import { autoWidescreen } from "./features/auto-widescreen";
import { centerPlayer } from "./features/center-player";

export const bilibiliModule: SiteModule = {
  id: "bilibili",
  matches: ["https://www.bilibili.com/video/*"],
  features: [autoWidescreen, centerPlayer],
};
