/**
 * Feature registry — the single source of truth shared by the content scripts
 * (what runs) and the options page (what is configurable). Adding a site is
 * "create its module + append it here"; both sides pick it up automatically.
 */
import type { SiteModule } from "@/lib/types";
import { bilibiliModule } from "./bilibili";

export const siteModules: SiteModule[] = [bilibiliModule];
