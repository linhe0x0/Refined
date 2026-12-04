import { MatchPattern } from "wxt/utils/match-patterns";
import { bilibiliModule } from "@/sites/bilibili";
import { runSite } from "@/lib/site";

const patterns = bilibiliModule.matches.map((m) => new MatchPattern(m));

export default defineContentScript({
  matches: bilibiliModule.matches,
  main(ctx) {
    runSite(bilibiliModule);

    ctx.addEventListener(window, "wxt:locationchange", ({ newUrl }) => {
      if (patterns.some((p) => p.includes(newUrl))) {
        runSite(bilibiliModule);
      }
    });
  },
});
